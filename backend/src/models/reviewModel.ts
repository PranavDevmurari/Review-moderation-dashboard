import { Schema, model, type HydratedDocument } from 'mongoose';
import { reviewLimits, reviewStatuses, type ReviewStatus } from '../constants/reviewConstants.js';
import { riskScoreBounds } from '../constants/riskRules.js';

export interface Review {
  productId: string;
  author: string;
  rating: number;
  text: string;
  status: ReviewStatus;
  riskScore: number;
  flags: string[];
  moderatorReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ReviewDocument = HydratedDocument<Review>;

const reviewSchema = new Schema<Review>(
  {
    productId: {
      type: String,
      required: true,
      trim: true,
      maxlength: reviewLimits.maxProductIdLength,
    },
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: reviewLimits.maxAuthorLength,
    },
    rating: {
      type: Number,
      required: true,
      min: reviewLimits.minRating,
      max: reviewLimits.maxRating,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: reviewLimits.maxTextLength,
    },
    status: {
      type: String,
      enum: [...reviewStatuses],
      default: 'pending',
    },
    riskScore: {
      type: Number,
      required: true,
      min: riskScoreBounds.min,
      max: riskScoreBounds.max,
      default: 0,
    },
    flags: {
      type: [String],
      default: [],
    },
    moderatorReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      virtuals: true, // adds "id" (string version of _id)
      versionKey: false, // removes "__v"
      transform: (_document, returnedObject) => {
        // Send "id" to the client instead of "_id"
        const { _id, ...reviewWithoutMongoId } = returnedObject;
        return reviewWithoutMongoId;
      },
    },
  },
);

// Indexes for the queries the API runs
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ riskScore: -1, createdAt: -1 });
reviewSchema.index({ author: 1, productId: 1, createdAt: -1 });

export const ReviewModel = model<Review>('Review', reviewSchema);
