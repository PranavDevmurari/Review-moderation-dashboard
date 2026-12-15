import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ApiError } from '../types/apiTypes';

export const reviewFieldLimits = {
  maxProductIdLength: 100,
  maxAuthorLength: 100,
  maxTextLength: 2000,
  minReasonLength: 3,
  maxReasonLength: 500,
} as const;

const requiredText = (fieldLabel: string) => (value: string) =>
  value.trim().length > 0 || `${fieldLabel} is required`;

// Same rules as the backend Joi schemas, so most mistakes are caught before sending
export const reviewValidationRules = {
  productId: {
    validate: requiredText('Product ID'),
    maxLength: {
      value: reviewFieldLimits.maxProductIdLength,
      message: `Product ID must be at most ${reviewFieldLimits.maxProductIdLength} characters`,
    },
  },
  author: {
    validate: requiredText('Author'),
    maxLength: {
      value: reviewFieldLimits.maxAuthorLength,
      message: `Author must be at most ${reviewFieldLimits.maxAuthorLength} characters`,
    },
  },
  text: {
    validate: requiredText('Review text'),
    maxLength: {
      value: reviewFieldLimits.maxTextLength,
      message: `Review text must be at most ${reviewFieldLimits.maxTextLength} characters`,
    },
  },
  rating: {
    validate: (value: number | null) =>
      (value !== null && Number.isInteger(value) && value >= 1 && value <= 5) ||
      'Rating must be between 1 and 5',
  },
  reason: {
    validate: (value: string) => {
      const trimmedLength = value.trim().length;
      if (trimmedLength === 0) return 'Rejection reason is required';
      if (trimmedLength < reviewFieldLimits.minReasonLength) {
        return `Reason must be at least ${reviewFieldLimits.minReasonLength} characters`;
      }
      return true;
    },
    maxLength: {
      value: reviewFieldLimits.maxReasonLength,
      message: `Reason must be at most ${reviewFieldLimits.maxReasonLength} characters`,
    },
  },
};

// Shows backend validation errors (400 + details) under the matching form fields.
// Returns a general message to show above the form, or null if every error was matched to a field.
export const applyServerErrors = <TFormValues extends FieldValues>(
  error: ApiError | undefined,
  setError: UseFormSetError<TFormValues>,
  formFields: readonly Path<TFormValues>[],
): string | null => {
  if (!error) {
    return 'Request failed. Please try again.';
  }

  const details = error.details ?? [];
  let hasUnmatchedError = details.length === 0;

  for (const detail of details) {
    const matchingField = formFields.find((field) => field === detail.field);
    if (matchingField) {
      setError(matchingField, { type: 'server', message: detail.message });
    } else {
      hasUnmatchedError = true;
    }
  }

  return hasUnmatchedError ? error.message : null;
};
