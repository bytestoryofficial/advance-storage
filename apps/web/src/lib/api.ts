import type { SuccessStatusCode } from 'hono/utils/http-status';
import { ClientResponse, hc } from 'hono/client';

import type { IErrorBody, IValidationIssue, TErrorCode } from '@advance-storage/api/public-types';
import type { TAppType } from '@advance-storage/api/app-type';

// ============================================ CLIENT ============================================

/**
 * Type-safe API client. The base URL is relative: every call goes to the frontend's own origin,
 * which forwards `/api` to the API (Next.js rewrites in dev, Nginx in production).
 *
 * @example const res = await api.api.v1.collections.$get({ query: {} });
 */
export const api = hc<TAppType>('/');

export const apiRouter = api.api.v1;

// ============================================ TYPES ============================================

/** The body type of the 2xx members of an `hc` response union. */
type TSuccessBody<R> =
  R extends ClientResponse<infer Body, infer Status>
    ? Status extends SuccessStatusCode
      ? Body
      : never
    : never;

// ============================================ ERRORS ============================================

/** An error response from the API, with its machine-readable code. */
export class ApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly code: TErrorCode | 'NETWORK_ERROR' | 'UNKNOWN',
    message: string,
    public readonly requestId?: string,
    public readonly details?: IValidationIssue[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ============================================ HELPERS ============================================

/** True for a cancelled fetch, whatever error class the runtime uses for it. */
const isAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'AbortError';

export const isUnauthorizedError = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 401;

/**
 * Returns the body of a successful response, or throws an `ApiError`.
 * `hc` never throws on 4xx/5xx, so every query and mutation must go through this.
 */
export const unwrap = async <R extends ClientResponse<unknown>>(
  response: R,
): Promise<TSuccessBody<R>> => {
  if (response.ok) {
    if (response.status === 204) return undefined as TSuccessBody<R>;

    return (await response.json()) as TSuccessBody<R>;
  }

  const body = (await response.json().catch((): null => null)) as IErrorBody | null;
  const code = body?.error.code as TErrorCode | undefined;

  throw new ApiError(
    response.status,
    code ?? 'UNKNOWN',
    body?.error.message ?? `Request failed with status ${response.status}`,
    body?.error.requestId,
    body?.error.details,
  );
};

/**
 * Calls the API and unwraps the result. Network failures become `ApiError('NETWORK_ERROR')`;
 * aborts (TanStack Query cancelling a query) are rethrown untouched.
 *
 * @example
 * queryFn: ({ signal }) =>
 *   request(() => api.api.v1.collections.$get({ query: {} }, { init: { signal } }))
 */
export const request = async <R extends ClientResponse<unknown>>(
  call: () => Promise<R>,
): Promise<TSuccessBody<R>> => {
  let response: R;

  try {
    response = await call();
  } catch (error: unknown) {
    if (isAbortError(error)) throw error;

    throw new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server. Check your connection.');
  }

  return unwrap(response);
};
