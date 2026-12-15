import type { NextFunction, Request, Response } from 'express';
import type { ObjectSchema, ValidationError, ValidationOptions } from 'joi';
import { AppError, type ErrorDetail } from '../utils/appError.js';

interface RequestSchemas {
  params?: ObjectSchema;
  query?: ObjectSchema;
  body?: ObjectSchema;
}

const validationOptions: ValidationOptions = {
  abortEarly: false, // report every invalid field, not only the first one
  convert: true, // "2" -> 2 for numbers, trims strings that use .trim()
  errors: { wrap: { label: false } }, // messages like: rating is required (no extra quotes)
};

type RequestPart = keyof RequestSchemas;

// Errors about the whole object (e.g. "provide at least one field") have an empty path,
// so they are reported under the request part name: "params", "query" or "body"
const toErrorDetails = (error: ValidationError, requestPart: RequestPart): ErrorDetail[] =>
  error.details.map((detail) => ({
    field:
      detail.path.length > 0 ? String(detail.context?.label ?? detail.path.join('.')) : requestPart,
    message: detail.message,
  }));

// Validates req.params, req.query and req.body with Joi schemas.
// Valid values (with defaults and type conversion applied) are stored as:
//   req.params / req.body              -> replaced with the validated values
//   res.locals.validatedQuery          -> validated query (req.query is read-only in Express 5)
export const validateRequest =
  (schemas: RequestSchemas) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const errorDetails: ErrorDetail[] = [];

    if (schemas.params) {
      const { error, value } = schemas.params.validate(req.params, validationOptions);
      if (error) {
        errorDetails.push(...toErrorDetails(error, 'params'));
      } else {
        Object.assign(req.params, value);
      }
    }

    if (schemas.query) {
      const { error, value } = schemas.query.validate(req.query, validationOptions);
      if (error) {
        errorDetails.push(...toErrorDetails(error, 'query'));
      } else {
        res.locals.validatedQuery = value;
      }
    }

    if (schemas.body) {
      const { error, value } = schemas.body.validate(req.body ?? {}, validationOptions);
      if (error) {
        errorDetails.push(...toErrorDetails(error, 'body'));
      } else {
        req.body = value;
      }
    }

    if (errorDetails.length > 0) {
      next(AppError.badRequest('Validation failed', errorDetails));
      return;
    }

    next();
  };
