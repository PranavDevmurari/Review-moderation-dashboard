import type { ReviewStatus } from '../constants/reviewConstants.js';

export interface CreateReviewInput {
  productId: string;
  author: string;
  rating: number;
  text: string;
}

export interface UpdateReviewInput {
  text?: string;
  rating?: number;
}

export interface RejectReviewInput {
  reason: string;
}

export interface ReviewIdParams {
  id: string;
}

export interface PaginationQuery {
  page: number;
  limit: number;
}

export interface ListReviewsQuery extends PaginationQuery {
  status?: ReviewStatus;
}

export interface FlaggedReviewsQuery extends ListReviewsQuery {
  scoreGt: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface RiskAssessment {
  riskScore: number;
  flags: string[];
}
