import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { httpStatus } from '../constants/httpStatus.js';
import { AppError, type ErrorDetail } from '../utils/appError.js';

interface ErrorResponseBody {
  success: false;
  statusCode: number;
  message: string;
  details?: ErrorDetail[];
  stack?: string;
}

// Errors created by express.json() (body-parser) have a "type" and a "status"
interface HttpParserError {
  type?: string;
  status?: number;
  message?: string;
}

const isHttpParserError = (error: unknown): error is HttpParserError =>
  typeof error === 'object' && error !== null && 'type' in error && 'status' in error;

// Converts any thrown value into an AppError with the right status code and message
const toAppError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof mongoose.Error.CastError) {
    return AppError.badRequest(`Invalid value for ${error.path}`);
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const details: ErrorDetail[] = Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));
    return AppError.badRequest('Validation failed', details);
  }

  if (isHttpParserError(error)) {
    if (error.type === 'entity.parse.failed') {
      return AppError.badRequest('Malformed JSON in request body');
    }
    if (error.type === 'entity.too.large') {
      return new AppError(httpStatus.payloadTooLarge, 'Request body is too large');
    }
    if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
      return new AppError(error.status, error.message ?? 'Bad request');
    }
  }

  return AppError.internal();
};

// Central error handler: every error in the app ends up here.
// Express recognises it as an error handler because it has 4 parameters.
export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = toAppError(error);

  if (appError.statusCode >= httpStatus.internalServerError) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  const responseBody: ErrorResponseBody = {
    success: false,
    statusCode: appError.statusCode,
    message: appError.message,
  };

  if (appError.details && appError.details.length > 0) {
    responseBody.details = appError.details;
  }

  if (
    env.nodeEnv === 'development' &&
    appError.statusCode >= httpStatus.internalServerError &&
    error instanceof Error
  ) {
    responseBody.stack = error.stack;
  }

  res.status(appError.statusCode).json(responseBody);
};
