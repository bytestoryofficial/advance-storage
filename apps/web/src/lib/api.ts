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

interface IApiErrorOptions {
  /** HTTP status. `0` when the request never reached the server. */
  status: number;
  /** Machine-readable code from the API's error body. */
  code: TErrorCode | 'NETWORK_ERROR' | 'UNKNOWN';
  /** Human-readable message. */
  message: string;
  /** The API's request id, to find this request in the server logs. */
  requestId?: string;
  /** Per-field validation problems, for form errors. */
  details?: IValidationIssue[];
  /** From the `Retry-After` header on 429/503. */
  retryAfterSeconds?: number;
}

/** An error response from the API, with its machine-readable code. */
export class ApiError extends Error {
  public readonly status: number;
  public readonly code: IApiErrorOptions['code'];
  public readonly requestId?: string;
  public readonly details?: IValidationIssue[];
  public readonly retryAfterSeconds?: number;

  public constructor({
    status,
    code,
    message,
    requestId,
    details,
    retryAfterSeconds,
  }: IApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

// ============================================ HELPERS ============================================

/** True for a cancelled fetch, whatever error class the runtime uses for it. */
const isAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'AbortError';

export const isUnauthorizedError = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 401;

/**
 * Reads a `Retry-After` header. It has two legal forms:
 * – anumber of seconds (`"120"`)
 * – HTTP date (`"Wed, 16 Dec 2026 12:00:00 GMT"`).
 *
 * @returns Whole seconds from now, or `undefined` when the header is missing or unreadable.
 */
const parseRetryAfter = (header: string | null): number | undefined => {
  if (!header) return undefined;

  const seconds: number = Number(header);

  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));

  const date: number = Date.parse(header);

  return Number.isNaN(date) ? undefined : Math.max(0, Math.ceil((date - Date.now()) / 1000));
};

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

  throw new ApiError({
    status: response.status,
    code: code ?? 'UNKNOWN',
    message: body?.error.message ?? `Request failed with status ${response.status}`,
    requestId: body?.error.requestId,
    details: body?.error.details,
    retryAfterSeconds: parseRetryAfter(response.headers.get('Retry-After')),
  });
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

    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your connection.',
    });
  }

  return unwrap(response);
};
