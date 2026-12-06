import { FieldValues, UseFormSetError, Path } from 'react-hook-form';

import type { ApiError } from './api';

/**
 * Puts the API's per-field validation errors (`details`) onto the matching form fields.
 * Errors for paths that aren't form fields are ignored.
 *
 * @returns `true` if at least one field got an error; otherwise show a general message.
 */
export const applyFieldErrors = <T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) => {
  let applied: boolean = false;

  for (const issue of error.details ?? []) {
    const field: Path<T> | undefined = fields.find((name: Path<T>) => name === issue.path);

    if (field) {
      setError(field, { message: issue.message });
      applied = true;
    }
  }

  return applied;
};
