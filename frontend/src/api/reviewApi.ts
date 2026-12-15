import type {
  CreateReviewPayload,
  PaginatedResponse,
  Review,
  ReviewStatus,
  SingleItemResponse,
  UpdateReviewPayload,
} from '../types/reviewTypes';
import { axiosClient } from './axiosClient';

interface ListParams {
  page: number;
  limit: number;
  status?: ReviewStatus;
}

interface FlaggedListParams extends ListParams {
  scoreGt: number;
}

export const reviewApi = {
  async getReviews({ page, limit, status }: ListParams): Promise<PaginatedResponse<Review>> {
    const response = await axiosClient.get<PaginatedResponse<Review>>('/reviews', {
      params: { page, limit, status },
    });
    return response.data;
  },

  async getFlaggedReviews({
    page,
    limit,
    status,
    scoreGt,
  }: FlaggedListParams): Promise<PaginatedResponse<Review>> {
    const response = await axiosClient.get<PaginatedResponse<Review>>('/reviews/flagged', {
      // The API expects the query parameter name "score_gt"
      params: { page, limit, status, score_gt: scoreGt },
    });
    return response.data;
  },

  async getReviewById(id: string): Promise<Review> {
    const response = await axiosClient.get<SingleItemResponse<Review>>(`/reviews/${id}`);
    return response.data.data;
  },

  async createReview(payload: CreateReviewPayload): Promise<Review> {
    const response = await axiosClient.post<SingleItemResponse<Review>>('/reviews', payload);
    return response.data.data;
  },

  async updateReview(id: string, changes: UpdateReviewPayload): Promise<Review> {
    const response = await axiosClient.put<SingleItemResponse<Review>>(`/reviews/${id}`, changes);
    return response.data.data;
  },

  async approveReview(id: string): Promise<Review> {
    const response = await axiosClient.post<SingleItemResponse<Review>>(`/reviews/${id}/approve`);
    return response.data.data;
  },

  async rejectReview(id: string, reason: string): Promise<Review> {
    const response = await axiosClient.post<SingleItemResponse<Review>>(`/reviews/${id}/reject`, {
      reason,
    });
    return response.data.data;
  },
};
