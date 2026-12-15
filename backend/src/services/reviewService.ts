import { riskThresholds } from '../constants/riskRules.js';
import type { ReviewDocument } from '../models/reviewModel.js';
import { reviewRepository } from '../repositories/reviewRepository.js';
import type {
  CreateReviewInput,
  FlaggedReviewsQuery,
  ListReviewsQuery,
  PaginatedResult,
  RiskAssessment,
  UpdateReviewInput,
} from '../types/reviewTypes.js';
import { AppError } from '../utils/appError.js';
import { calculateRiskScore } from './riskScoringService.js';

const millisecondsPerHour = 60 * 60 * 1000;
const duplicateWindowMs = riskThresholds.duplicateReviewWindowHours * millisecondsPerHour;

interface RiskContext {
  author: string;
  productId: string;
  text: string;
  rating: number;
  referenceDate: Date; // the time the review was written
  excludeReviewId?: string; // when re-scoring an existing review, don't count it as a duplicate of itself
}

// Collects data from the database (duplicate reviews) and runs the scoring algorithm
const assessRisk = async ({
  author,
  productId,
  text,
  rating,
  referenceDate,
  excludeReviewId,
}: RiskContext): Promise<RiskAssessment> => {
  const recentReviewsByAuthorCount = await reviewRepository.countRecentAuthorReviews({
    author,
    productId,
    from: new Date(referenceDate.getTime() - duplicateWindowMs),
    to: new Date(referenceDate.getTime() + duplicateWindowMs),
    excludeReviewId,
  });

  return calculateRiskScore({ text, rating, recentReviewsByAuthorCount });
};

const reviewNotFound = (reviewId: string): AppError =>
  AppError.notFound(`Review with id ${reviewId} not found`);

const createReview = async (input: CreateReviewInput): Promise<ReviewDocument> => {
  const riskAssessment = await assessRisk({ ...input, referenceDate: new Date() });

  // status is "pending" by default (see the model)
  return reviewRepository.createReview({ ...input, ...riskAssessment });
};

const listReviews = async ({
  page,
  limit,
  status,
}: ListReviewsQuery): Promise<PaginatedResult<ReviewDocument>> => {
  const { reviews, total } = await reviewRepository.findReviews({
    page,
    limit,
    status,
    sortOrder: 'newest',
  });

  return { data: reviews, total, page, limit };
};

const listFlaggedReviews = async ({
  page,
  limit,
  status,
  scoreGt,
}: FlaggedReviewsQuery): Promise<PaginatedResult<ReviewDocument>> => {
  const { reviews, total } = await reviewRepository.findReviews({
    page,
    limit,
    status,
    riskScoreGreaterThan: scoreGt,
    sortOrder: 'highestRisk',
  });

  return { data: reviews, total, page, limit };
};

const getReviewById = async (reviewId: string): Promise<ReviewDocument> => {
  const review = await reviewRepository.findReviewById(reviewId);
  if (!review) {
    throw reviewNotFound(reviewId);
  }
  return review;
};

const updateReview = async (
  reviewId: string,
  changes: UpdateReviewInput,
): Promise<ReviewDocument> => {
  const existingReview = await getReviewById(reviewId);

  const text = changes.text ?? existingReview.text;
  const rating = changes.rating ?? existingReview.rating;

  // Re-calculate the risk score with the new content
  const riskAssessment = await assessRisk({
    author: existingReview.author,
    productId: existingReview.productId,
    text,
    rating,
    referenceDate: existingReview.createdAt,
    excludeReviewId: reviewId,
  });

  const updatedReview = await reviewRepository.updateReviewContent(reviewId, {
    text,
    rating,
    ...riskAssessment,
  });

  if (!updatedReview) {
    throw reviewNotFound(reviewId);
  }
  return updatedReview;
};

const approveReview = async (reviewId: string): Promise<ReviewDocument> => {
  // Approving clears any earlier rejection reason
  const review = await reviewRepository.updateReviewStatus(reviewId, 'approved');
  if (!review) {
    throw reviewNotFound(reviewId);
  }
  return review;
};

const rejectReview = async (reviewId: string, reason: string): Promise<ReviewDocument> => {
  const review = await reviewRepository.updateReviewStatus(reviewId, 'rejected', reason);
  if (!review) {
    throw reviewNotFound(reviewId);
  }
  return review;
};

export const reviewService = {
  createReview,
  listReviews,
  listFlaggedReviews,
  getReviewById,
  updateReview,
  approveReview,
  rejectReview,
};
