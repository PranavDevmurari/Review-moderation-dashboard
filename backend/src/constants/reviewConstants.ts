export const reviewStatuses = ['pending', 'approved', 'rejected'] as const;

export type ReviewStatus = (typeof reviewStatuses)[number];

export const reviewLimits = {
  minRating: 1,
  maxRating: 5,
  maxProductIdLength: 100,
  maxAuthorLength: 100,
  maxTextLength: 2000,
  minReasonLength: 3,
  maxReasonLength: 500,
} as const;

export const paginationDefaults = {
  page: 1,
  limit: 10,
  maxLimit: 100,
} as const;

// Used by GET /api/reviews/flagged when score_gt is not sent
export const defaultFlaggedScoreThreshold = 60;
