import { secureHeaders } from 'hono/secure-headers';
import { requestId } from 'hono/request-id';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { Hono } from 'hono';

import { notFound, onError } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';
import { loadSession } from './middleware/session.js';

import { errorBody } from './lib/http-error.js';
import {
  RATE_LIMIT_HEADER,
  RATE_REMAINING_HEADER,
  RATE_RESET_HEADER,
  rateLimit,
  redisRateLimitStore,
  RETRY_AFTER_HEADER,
  type IRateLimitStore,
} from './lib/rate-limit.js';

import { inventoryRoutes, marketRoutes } from './modules/inventory/inventory.routes.js';
import { collectionRoutes } from './modules/collections/collections.routes.js';
import { settingsRoutes } from './modules/settings/settings.routes.js';
import { createAssetRoutes } from './modules/assets/assets.routes.js';
import { inviteRoutes } from './modules/invites/invites.routes.js';
import { itemRoutes } from './modules/items/items.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { healthRoutes } from './routes/health.js';

import type { IAppEnv } from './types.js';
import { env } from './env.js';
import { resolve } from 'node:path';

// ============================================ TYPES ============================================

export interface ICreateAppOptions {
  rateLimitStore?: IRateLimitStore;
  rateLimitMax?: number;
  loginRateLimitMax?: number;
  writeRateLimitMax?: number;
  assetsDir?: string;
}

// ============================================ CONSTANTS ============================================
/** JSON bodies only, no uploads: 100 kb is plenty. */
const MAX_BODY_BYTES: number = 100 * 1024;
const RATE_LIMIT_WINDOW_SECONDS: number = 60;
const REQUEST_ID_HEADER = 'X-Request-Id';
const API_V1 = '/api/v1';
const API_BASE_ALL = '/api/*';

const READ_METHODS: readonly string[] = ['GET', 'HEAD'];
const WRITE_METHODS: readonly string[] = ['POST', 'PUT', 'PATCH', 'DELETE'];

// ============================================ APP ============================================

/**
 * Builds the app. Middleware order matters:
 *
 * 1. `requestId`, `requestLogger`: every response, errors included, is traceable.
 * 2. `secureHeaders`, `cors`: run before anything can reject a request, so a 413 or 429
 *    still carries CORS headers. Otherwise the browser reports a CORS error instead.
 * 3. `bodyLimit`: rejects oversized bodies before anything reads them.
 * 4. `rateLimit`: only on `/api/*`; health checks must never be throttled.
 */
export const createApp = (options: ICreateAppOptions = {}) => {
  const app: Hono<IAppEnv> = new Hono<IAppEnv>();

  app.use(requestId());
  app.use(requestLogger);

  app.use(secureHeaders());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowHeaders: ['Content-Type'],
      exposeHeaders: [
        REQUEST_ID_HEADER,
        RATE_LIMIT_HEADER,
        RATE_REMAINING_HEADER,
        RATE_RESET_HEADER,
        RETRY_AFTER_HEADER,
      ],
      credentials: true,
      maxAge: 600,
    }),
  );

  app.use(
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (context) => {
        const requestId: string = context.get('requestId');

        return context.json(
          errorBody('PAYLOAD_TOO_LARGE', 'Request body is too large', requestId),
          413,
        );
      },
    }),
  );

  const rateLimitStore: IRateLimitStore = options.rateLimitStore ?? redisRateLimitStore;
  const assetsDir: string = resolve(options.assetsDir ?? env.ASSETS_DIR);

  app.use(
    API_BASE_ALL,
    rateLimit({
      name: 'api-read',
      limit: options.rateLimitMax ?? env.RATE_LIMIT_MAX,
      windowSeconds: RATE_LIMIT_WINDOW_SECONDS,
      store: rateLimitStore,
      methods: READ_METHODS,
    }),
  );

  app.use(
    API_BASE_ALL,
    rateLimit({
      name: 'api-write',
      limit: options.writeRateLimitMax ?? env.RATE_LIMIT_WRITE_MAX,
      windowSeconds: RATE_LIMIT_WINDOW_SECONDS,
      store: rateLimitStore,
      methods: WRITE_METHODS,
    }),
  );

  app.use(
    `${API_V1}/auth/login`,
    rateLimit({
      name: 'login',
      limit: options.loginRateLimitMax ?? 10,
      windowSeconds: 15 * RATE_LIMIT_WINDOW_SECONDS,
      store: rateLimitStore,
      failClosed: true,
    }),
  );

  app.use(
    `${API_V1}/auth/register`,
    rateLimit({
      name: 'register',
      limit: options.loginRateLimitMax ?? 10,
      windowSeconds: 15 * 60,
      store: rateLimitStore,
      failClosed: true,
    }),
  );
  app.use(API_BASE_ALL, loadSession);

  const routes = app
    .route(`${API_V1}/invites`, inviteRoutes)
    .route(`${API_V1}/auth`, authRoutes)
    .route(`${API_V1}/settings`, settingsRoutes)
    .route(`${API_V1}/items`, itemRoutes)
    .route(`${API_V1}/collections`, collectionRoutes)
    .route(`${API_V1}/inventory`, inventoryRoutes)
    .route(`${API_V1}/market`, marketRoutes)
    .route('/assets', createAssetRoutes(assetsDir))
    .route('/health', healthRoutes);

  app.notFound(notFound);
  app.onError(onError);

  return routes;
};

export type TAppType = ReturnType<typeof createApp>;
