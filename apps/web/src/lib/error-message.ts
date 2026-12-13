import { ApiError } from '@/lib/api';

// ============================================ CONSTANTS ============================================

const FALLBACK_MESSAGE: string = 'Something went wrong. Please try again.';

/** Messages that are the same on every page. A form can override any of them. */
const DEFAULT_MESSAGES: Readonly<Record<number, string>> = {
  429: 'Too many attempts. Try again in a few minutes.',
  503: 'The service is temporarily unavailable. Try again later.',
};

// ============================================ PUBLIC API ============================================

/**
 * A message for a person, from any error a query or mutation can throw.
 *
 * Order: the form's own message for this status -> a shared default ->
 * the API's own message for 4xx (written for people) -> a generic fallback.
 * 5xx never shows the API's text: those are bugs, not something the user can fix.
 *
 * @example errorMessage(error, { 503: 'Login is temporarily unavailable. Try again later.' })
 */
export const errorMessage = (
  error: unknown,
  byStatus: Readonly<Record<number, string>> = {},
): string => {
  if (!(error instanceof ApiError)) return FALLBACK_MESSAGE;
  if (error.code === 'NETWORK_ERROR') return error.message;

  const specific: string | undefined = byStatus[error.status] ?? DEFAULT_MESSAGES[error.status];
  if (specific) return specific;

  const isClientError: boolean = error.status >= 400 && error.status < 500;
  return isClientError ? error.message : FALLBACK_MESSAGE;
};
