import * as Sentry from '@sentry/node';

// ============================================ SENTRY ============================================

// Loaded with --import before the app, so Sentry wraps Hono, http and pg before they load.
// Reads process.env directly: env.ts belongs to the app and loads after this.
const dsn: string | undefined = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT ?? 'development',
    release: process.env.SENTRY_RELEASE,
    integrations: [Sentry.honoIntegration()],
    tracesSampleRate: 0,
  });
}
