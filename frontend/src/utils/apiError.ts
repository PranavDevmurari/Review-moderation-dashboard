import type { ApiError } from '../types/apiTypes';

export const isApiError = (value: unknown): value is ApiError =>
  typeof value === 'object' &&
  value !== null &&
  'message' in value &&
  typeof (value as { message: unknown }).message === 'string';

// Makes sure anything caught in a try/catch becomes an ApiError
export const toApiError = (error: unknown): ApiError => {
  if (isApiError(error)) {
    return { message: error.message, statusCode: error.statusCode, details: error.details };
  }
  return { message: 'Something went wrong. Please try again.' };
};
