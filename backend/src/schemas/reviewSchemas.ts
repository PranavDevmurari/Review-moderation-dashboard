import Joi from 'joi';
import {
  defaultFlaggedScoreThreshold,
  paginationDefaults,
  reviewLimits,
  reviewStatuses,
} from '../constants/reviewConstants.js';
import { riskScoreBounds } from '../constants/riskRules.js';

const objectIdPattern = /^[a-f\d]{24}$/i;

// ---------- Reusable field rules ----------

const ratingRule = Joi.number()
  .integer()
  .min(reviewLimits.minRating)
  .max(reviewLimits.maxRating)
  .messages({
    'number.base': 'rating must be a number',
    'number.integer': 'rating must be a whole number',
    'number.min': `rating must be between ${reviewLimits.minRating} and ${reviewLimits.maxRating}`,
    'number.max': `rating must be between ${reviewLimits.minRating} and ${reviewLimits.maxRating}`,
  });

const textRule = Joi.string()
  .trim()
  .min(1)
  .max(reviewLimits.maxTextLength)
  .messages({
    'string.base': 'text must be a string',
    'string.empty': 'text is required',
    'string.max': `text must be at most ${reviewLimits.maxTextLength} characters`,
  });

const statusRule = Joi.string()
  .valid(...reviewStatuses)
  .messages({ 'any.only': `status must be one of: ${reviewStatuses.join(', ')}` });

const paginationRules = {
  page: Joi.number().integer().min(1).default(paginationDefaults.page),
  limit: Joi.number().integer().min(1).max(paginationDefaults.maxLimit).default(paginationDefaults.limit),
};

// ---------- Params ----------

export const reviewIdParamsSchema = Joi.object({
  id: Joi.string().pattern(objectIdPattern).required().messages({
    'string.pattern.base': 'id must be a valid review id (24 hexadecimal characters)',
  }),
});

// ---------- Body ----------

export const createReviewSchema = Joi.object({
  productId: Joi.string().trim().min(1).max(reviewLimits.maxProductIdLength).required().messages({
    'string.empty': 'productId is required',
  }),
  author: Joi.string().trim().min(1).max(reviewLimits.maxAuthorLength).required().messages({
    'string.empty': 'author is required',
  }),
  rating: ratingRule.required(),
  text: textRule.required(),
})
  // Also accept "productID" (spelling used in the assignment example) and store it as productId
  .rename('productID', 'productId', { ignoreUndefined: true });

export const updateReviewSchema = Joi.object({
  text: textRule,
  rating: ratingRule,
})
  .or('text', 'rating')
  .messages({ 'object.missing': 'Provide at least one of these fields: text, rating' });

export const rejectReviewSchema = Joi.object({
  reason: Joi.string()
    .trim()
    .min(reviewLimits.minReasonLength)
    .max(reviewLimits.maxReasonLength)
    .required()
    .messages({
      'string.empty': 'reason is required',
      'string.min': `reason must be at least ${reviewLimits.minReasonLength} characters`,
    }),
});

// ---------- Query ----------

export const listReviewsQuerySchema = Joi.object({
  ...paginationRules,
  status: statusRule,
}).options({ stripUnknown: true });

export const flaggedReviewsQuerySchema = Joi.object({
  ...paginationRules,
  status: statusRule,
  scoreGt: Joi.number()
    .min(riskScoreBounds.min)
    .max(riskScoreBounds.max)
    .default(defaultFlaggedScoreThreshold)
    .label('score_gt'),
})
  // The URL uses ?score_gt=60; inside the code we use camelCase "scoreGt"
  .rename('score_gt', 'scoreGt', { ignoreUndefined: true })
  .options({ stripUnknown: true });
