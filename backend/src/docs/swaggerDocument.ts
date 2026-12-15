import type { JsonObject } from 'swagger-ui-express';
import { env } from '../config/env.js';

const reviewIdParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Review id (24 hexadecimal characters)',
  schema: { type: 'string', example: '6650f1c2a1b2c3d4e5f60718' },
};

const pageParameter = {
  name: 'page',
  in: 'query',
  required: false,
  schema: { type: 'integer', minimum: 1, default: 1 },
};

const limitParameter = {
  name: 'limit',
  in: 'query',
  required: false,
  schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
};

const statusParameter = {
  name: 'status',
  in: 'query',
  required: false,
  description: 'Optional status filter',
  schema: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
};

const jsonContent = (schemaName: string) => ({
  'application/json': { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const reviewResponse = { description: 'The review', content: jsonContent('ReviewResponse') };
const validationErrorResponse = { description: 'Validation failed', content: jsonContent('ErrorResponse') };
const notFoundResponse = { description: 'Review not found', content: jsonContent('ErrorResponse') };

export const swaggerDocument: JsonObject = {
  openapi: '3.0.3',
  info: {
    title: 'Moderation Dashboard API',
    version: '1.0.0',
    description:
      'Create, view and moderate product reviews. Every review gets an automatic risk score (0-100) and flags that explain the score.',
  },
  servers: [{ url: `http://localhost:${env.port}/api`, description: 'Local server' }],
  tags: [{ name: 'Reviews' }, { name: 'Health' }],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Check that the API and database are running',
        responses: { 200: { description: 'API is running' } },
      },
    },
    '/reviews': {
      post: {
        tags: ['Reviews'],
        summary: 'Create a review (risk score and flags are calculated, status is pending)',
        requestBody: { required: true, content: jsonContent('CreateReviewRequest') },
        responses: { 201: { description: 'Review created', content: jsonContent('ReviewResponse') }, 400: validationErrorResponse },
      },
      get: {
        tags: ['Reviews'],
        summary: 'List reviews with server-side pagination (newest first)',
        parameters: [pageParameter, limitParameter, statusParameter],
        responses: { 200: { description: 'Page of reviews', content: jsonContent('PaginatedReviews') }, 400: validationErrorResponse },
      },
    },
    '/reviews/flagged': {
      get: {
        tags: ['Reviews'],
        summary: 'List reviews whose riskScore is greater than score_gt (highest risk first)',
        parameters: [
          {
            name: 'score_gt',
            in: 'query',
            required: false,
            description: 'Return reviews with riskScore greater than this value',
            schema: { type: 'number', minimum: 0, maximum: 100, default: 60 },
          },
          pageParameter,
          limitParameter,
          statusParameter,
        ],
        responses: { 200: { description: 'Page of flagged reviews', content: jsonContent('PaginatedReviews') }, 400: validationErrorResponse },
      },
    },
    '/reviews/{id}': {
      get: {
        tags: ['Reviews'],
        summary: 'Get one review',
        parameters: [reviewIdParameter],
        responses: { 200: reviewResponse, 400: validationErrorResponse, 404: notFoundResponse },
      },
      put: {
        tags: ['Reviews'],
        summary: 'Edit text and/or rating (risk score is re-calculated)',
        parameters: [reviewIdParameter],
        requestBody: { required: true, content: jsonContent('UpdateReviewRequest') },
        responses: { 200: reviewResponse, 400: validationErrorResponse, 404: notFoundResponse },
      },
    },
    '/reviews/{id}/approve': {
      post: {
        tags: ['Reviews'],
        summary: 'Approve a review',
        parameters: [reviewIdParameter],
        responses: { 200: reviewResponse, 400: validationErrorResponse, 404: notFoundResponse },
      },
    },
    '/reviews/{id}/reject': {
      post: {
        tags: ['Reviews'],
        summary: 'Reject a review with a reason',
        parameters: [reviewIdParameter],
        requestBody: { required: true, content: jsonContent('RejectReviewRequest') },
        responses: { 200: reviewResponse, 400: validationErrorResponse, 404: notFoundResponse },
      },
    },
  },
  components: {
    schemas: {
      Review: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '6650f1c2a1b2c3d4e5f60718' },
          productId: { type: 'string', example: 'sku1' },
          author: { type: 'string', example: 'abc@example.com' },
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 2 },
          text: { type: 'string', example: 'THIS PRODUCT IS TERRIBLE!!! buy followers cheap' },
          status: { type: 'string', enum: ['pending', 'approved', 'rejected'], example: 'pending' },
          riskScore: { type: 'number', minimum: 0, maximum: 100, example: 65 },
          flags: {
            type: 'array',
            items: { type: 'string' },
            example: [
              'Contains spam or banned words: buy followers',
              'Excessive uppercase characters (55% of letters)',
              'Too many exclamation marks (3)',
            ],
          },
          moderatorReason: { type: 'string', example: 'contains spam content' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ReviewResponse: {
        type: 'object',
        properties: { data: { $ref: '#/components/schemas/Review' } },
      },
      PaginatedReviews: {
        type: 'object',
        properties: {
          data: { type: 'array', items: { $ref: '#/components/schemas/Review' } },
          total: { type: 'integer', example: 50 },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
        },
      },
      CreateReviewRequest: {
        type: 'object',
        required: ['productId', 'author', 'rating', 'text'],
        properties: {
          productId: { type: 'string', example: 'sku1' },
          author: { type: 'string', example: 'abc@example.com' },
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 2 },
          text: { type: 'string', example: 'THIS PRODUCT IS TERRIBLE!!! buy followers cheap' },
        },
      },
      UpdateReviewRequest: {
        type: 'object',
        description: 'Send text, rating or both',
        properties: {
          text: { type: 'string', example: 'Decent product, works as described.' },
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 4 },
        },
      },
      RejectReviewRequest: {
        type: 'object',
        required: ['reason'],
        properties: { reason: { type: 'string', example: 'contains spam content' } },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          statusCode: { type: 'integer', example: 400 },
          message: { type: 'string', example: 'Validation failed' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'rating' },
                message: { type: 'string', example: 'rating must be between 1 and 5' },
              },
            },
          },
        },
      },
    },
  },
};
