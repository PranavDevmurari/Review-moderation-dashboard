import type { Request, Response } from 'express';
import { httpStatus } from '../constants/httpStatus.js';
import { reviewService } from '../services/reviewService.js';
import type {
  CreateReviewInput,
  FlaggedReviewsQuery,
  ListReviewsQuery,
  RejectReviewInput,
  ReviewIdParams,
  UpdateReviewInput,
} from '../types/reviewTypes.js';

// Controllers only read the (already validated) request, call the service and send the response.
// Express 5 forwards errors from async handlers to the central error handler automatically.

const createReview = async (req: Request, res: Response): Promise<void> => {
  const review = await reviewService.createReview(req.body as CreateReviewInput);
  res.status(httpStatus.created).json({ data: review });
};

const listReviews = async (_req: Request, res: Response): Promise<void> => {
  const query = res.locals.validatedQuery as ListReviewsQuery;
  const result = await reviewService.listReviews(query);
  res.status(httpStatus.ok).json(result);
};

const listFlaggedReviews = async (_req: Request, res: Response): Promise<void> => {
  const query = res.locals.validatedQuery as FlaggedReviewsQuery;
  const result = await reviewService.listFlaggedReviews(query);
  res.status(httpStatus.ok).json(result);
};

const getReviewById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as unknown as ReviewIdParams;
  const review = await reviewService.getReviewById(id);
  res.status(httpStatus.ok).json({ data: review });
};

const updateReview = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as unknown as ReviewIdParams;
  const review = await reviewService.updateReview(id, req.body as UpdateReviewInput);
  res.status(httpStatus.ok).json({ data: review });
};

const approveReview = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as unknown as ReviewIdParams;
  const review = await reviewService.approveReview(id);
  res.status(httpStatus.ok).json({ data: review });
};

const rejectReview = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as unknown as ReviewIdParams;
  const { reason } = req.body as RejectReviewInput;
  const review = await reviewService.rejectReview(id, reason);
  res.status(httpStatus.ok).json({ data: review });
};

export const reviewController = {
  createReview,
  listReviews,
  listFlaggedReviews,
  getReviewById,
  updateReview,
  approveReview,
  rejectReview,
};
