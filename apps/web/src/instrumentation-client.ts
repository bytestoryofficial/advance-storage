import * as Sentry from '@sentry/nextjs';

// ============================================ SENTRY ============================================

const dsn: string | undefined = process.env.NEXT_PUBLIC_SENTRY_DSN;

const environment: string = window.location.hostname === 'advance-storage.live' ? 'prod' : 'dev';

if (dsn) {
  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: 0,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
