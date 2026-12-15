import { httpStatus } from '../constants/httpStatus.js';

export interface ErrorDetail {
  field: string;
  message: string;
}

// Common error type used everywhere in the app.
// Throw it from any layer; the central error handler turns it into a JSON response.
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: ErrorDetail[];

  constructor(statusCode: number, message: string, details?: ErrorDetail[]) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message: string, details?: ErrorDetail[]): AppError {
    return new AppError(httpStatus.badRequest, message, details);
  }

  static notFound(message: string): AppError {
    return new AppError(httpStatus.notFound, message);
  }

  static internal(message = 'Internal server error'): AppError {
    return new AppError(httpStatus.internalServerError, message);
  }
}
