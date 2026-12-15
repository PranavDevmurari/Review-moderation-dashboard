import type { SortOrder } from 'mongoose';
import type { ReviewStatus } from '../constants/reviewConstants.js';
import { ReviewModel, type ReviewDocument } from '../models/reviewModel.js';

// The repository is the only layer that talks to MongoDB

export interface NewReviewData {
  productId: string;
  author: string;
  rating: number;
  text: string;
  riskScore: number;
  flags: string[];
}

export interface ReviewContentChanges {
  text: string;
  rating: number;
  riskScore: number;
  flags: string[];
}

export type ReviewSortOrder = 'newest' | 'highestRisk';

export interface FindReviewsOptions {
  page: number;
  limit: number;
  status?: ReviewStatus;
  riskScoreGreaterThan?: number;
  sortOrder: ReviewSortOrder;
}

export interface FindReviewsResult {
  reviews: ReviewDocument[];
  total: number;
}

export interface CountRecentAuthorReviewsOptions {
  author: string;
  productId: string;
  from: Date;
  to: Date;
  excludeReviewId?: string;
}

const sortOptions: Record<ReviewSortOrder, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: -1 },
  highestRisk: { riskScore: -1, createdAt: -1, _id: -1 },
};

const updateOptions = { returnDocument: 'after', runValidators: true } as const;

const createReview = (data: NewReviewData): Promise<ReviewDocument> => ReviewModel.create(data);

const findReviewById = (reviewId: string): Promise<ReviewDocument | null> =>
  ReviewModel.findById(reviewId).exec();

const findReviews = async ({
  page,
  limit,
  status,
  riskScoreGreaterThan,
  sortOrder,
}: FindReviewsOptions): Promise<FindReviewsResult> => {
  const filter = {
    ...(status ? { status } : {}),
    ...(riskScoreGreaterThan !== undefined ? { riskScore: { $gt: riskScoreGreaterThan } } : {}),
  };
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    ReviewModel.find(filter).sort(sortOptions[sortOrder]).skip(skip).limit(limit).exec(),
    ReviewModel.countDocuments(filter).exec(),
  ]);

  return { reviews, total };
};

const updateReviewContent = (
  reviewId: string,
  changes: ReviewContentChanges,
): Promise<ReviewDocument | null> =>
  ReviewModel.findByIdAndUpdate(reviewId, { $set: changes }, updateOptions).exec();

const updateReviewStatus = (
  reviewId: string,
  status: ReviewStatus,
  moderatorReason?: string,
): Promise<ReviewDocument | null> => {
  const update = moderatorReason
    ? { $set: { status, moderatorReason } }
    : { $set: { status }, $unset: { moderatorReason: 1 as const } };

  return ReviewModel.findByIdAndUpdate(reviewId, update, updateOptions).exec();
};

const countRecentAuthorReviews = ({
  author,
  productId,
  from,
  to,
  excludeReviewId,
}: CountRecentAuthorReviewsOptions): Promise<number> =>
  ReviewModel.countDocuments({
    author,
    productId,
    createdAt: { $gte: from, $lte: to },
    ...(excludeReviewId ? { _id: { $ne: excludeReviewId } } : {}),
  }).exec();

export const reviewRepository = {
  createReview,
  findReviewById,
  findReviews,
  updateReviewContent,
  updateReviewStatus,
  countRecentAuthorReviews,
};
