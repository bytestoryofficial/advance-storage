import * as Sentry from '@sentry/nextjs';

// ============================================ SENTRY ============================================

// Read at runtime from compose;
const dsn: string | undefined = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT ?? 'development',
    release: process.env.SENTRY_RELEASE,
    tracesSampleRate: 0,
  });
}
