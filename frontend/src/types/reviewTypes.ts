export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export type StatusFilter = ReviewStatus | 'all';

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  text: string;
  status: ReviewStatus;
  riskScore: number;
  flags: string[];
  moderatorReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface SingleItemResponse<T> {
  data: T;
}

export interface CreateReviewPayload {
  productId: string;
  author: string;
  rating: number;
  text: string;
}

export interface UpdateReviewPayload {
  text?: string;
  rating?: number;
}

// Everything that decides which page of reviews is shown
export interface ReviewQuery {
  page: number; // 1-based, same as the API
  limit: number;
  status: StatusFilter;
  flaggedOnly: boolean;
  scoreGt: number;
}
