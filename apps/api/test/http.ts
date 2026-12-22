import { createApp } from '../src/create-app.js';

// ============================================ TYPES ============================================

export interface IJsonResponse<T> {
  status: number;
  body: T;
}

// ============================================ HELPERS ============================================

/** One app for all tests: `app.request()` runs it in memory, no port or real server. */
const app = createApp();

/** GET a path and parse the JSON body as `T`. */
export const getJson = async <T>(path: string): Promise<IJsonResponse<T>> => {
  const res: Response = await app.request(path);
  return { status: res.status, body: (await res.json()) as T };
};

/**
 * Sends a JSON request to an app instance, optionally as a logged-in user.
 *
 * Takes the app as an argument (unlike `getJson`) because auth tests need their own
 * app with an in-memory rate-limit store, so repeated logins never hit the shared Redis limit.
 *
 * @param app - The app under test, usually from `createApp({ rateLimitStore: createMemoryRateLimitStore() })`.
 * @param method - HTTP method: `'GET'`, `'PATCH'`…
 * @param path - Full path, e.g. `'/api/v1/settings'`.
 * @param cookie - The `session=…` cookie from `loginAs`. Omit for an anonymous request.
 * @param body - Serialized as JSON. Omit for requests without a body.
 */
export const sendJson = async (
  app: ReturnType<typeof createApp>,
  method: string,
  path: string,
  cookie?: string,
  body?: unknown,
): Promise<Response> =>
  await app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
