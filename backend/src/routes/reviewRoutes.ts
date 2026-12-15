import { Router } from 'express';
import { reviewController } from '../controllers/reviewController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createReviewSchema,
  flaggedReviewsQuerySchema,
  listReviewsQuerySchema,
  rejectReviewSchema,
  reviewIdParamsSchema,
  updateReviewSchema,
} from '../schemas/reviewSchemas.js';

export const reviewRouter = Router();

// POST /api/reviews
reviewRouter.post('/', validateRequest({ body: createReviewSchema }), reviewController.createReview);

// GET /api/reviews?page=1&limit=10&status=pending
reviewRouter.get('/', validateRequest({ query: listReviewsQuerySchema }), reviewController.listReviews);

// GET /api/reviews/flagged?score_gt=60&page=1&limit=10
// (must be registered before "/:id" so "flagged" is not treated as an id)
reviewRouter.get(
  '/flagged',
  validateRequest({ query: flaggedReviewsQuerySchema }),
  reviewController.listFlaggedReviews,
);

// GET /api/reviews/:id
reviewRouter.get(
  '/:id',
  validateRequest({ params: reviewIdParamsSchema }),
  reviewController.getReviewById,
);

// PUT /api/reviews/:id
reviewRouter.put(
  '/:id',
  validateRequest({ params: reviewIdParamsSchema, body: updateReviewSchema }),
  reviewController.updateReview,
);

// POST /api/reviews/:id/approve
reviewRouter.post(
  '/:id/approve',
  validateRequest({ params: reviewIdParamsSchema }),
  reviewController.approveReview,
);

// POST /api/reviews/:id/reject
reviewRouter.post(
  '/:id/reject',
  validateRequest({ params: reviewIdParamsSchema, body: rejectReviewSchema }),
  reviewController.rejectReview,
);
