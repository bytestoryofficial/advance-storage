'use client';

import {
  isServer,
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { LazyMotion, MotionConfig } from 'motion/react';
import { type ReactNode } from 'react';

import { authQueries } from '@/features/auth/auth.queries';

import { PageTransitionProvider } from './page-transition-provider';

import { ApiError, isUnauthorizedError } from '@/lib/api';

import { DEFAULT_MODE, MODE_STORAGE_KEY } from '@/theme/theme.constants';
import { EASE_OUT } from '@/theme/theme.motion';
import { theme } from '@/theme/theme';

// ============================================ CONSTANTS ============================================

const STALE_TIME_MS: number = 60_000;
const MAX_RETRIES: number = 2;
const DEFAULT_TRANSITION = { duration: 0.5, ease: EASE_OUT } as const;

// ============================================ HELPERS ============================================

/** 4xx: the request itself is wrong (bad id, not logged in). Retrying won't change the answer. */
const isClientError = (error: unknown): boolean =>
  error instanceof ApiError && error.status >= 400 && error.status < 500;

const isRateLimited = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 429;

/** Retries only failures that can pass: network errors and 5xx. */
const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (isRateLimited(error)) return failureCount < 1;

  if (isClientError(error)) return false;

  return failureCount < MAX_RETRIES;
};

/** A 429 waits as long as `Retry-After` says (capped) */
const retryDelay = (failureCount: number, error: unknown): number => {
  if (error instanceof ApiError && error.retryAfterSeconds) {
    return Math.min(error.retryAfterSeconds, 30) * 1000;
  }

  return Math.min(1000 * 2 ** failureCount, 10_000);
};

/** Animations + gestures + layout (`layoutId`), loaded after the first render. */
const loadMotionFeatures = () =>
  import('@/lib/motion/motion-features').then((module) => module.default);

const createQueryClient = (): QueryClient => {
  /**
   * Any 401, from any query or mutation, means the session is gone (expired, revoked,
   * logged out on another device): mark the user as logged out everywhere at once.
   */
  const onError = (error: unknown): void => {
    if (isUnauthorizedError(error)) client.setQueryData(authQueries.me().queryKey, null);
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        retry: shouldRetry,
        retryDelay,
      },
    },
  });

  return client;
};

// ============================================ QUERY CLIENT ============================================

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a new client per request, so cached data is never shared between users.
 * Browser: one client for the app's lifetime. Not `useState`: if a child suspends on the
 * first render without a Suspense boundary, React discards that state and the cache with it.
 */
const getQueryClient = (): QueryClient => {
  if (isServer) return createQueryClient();

  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
};

// ============================================ COMPONENT ============================================

interface IProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: IProvidersProps) => {
  const queryClient: QueryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user" transition={DEFAULT_TRANSITION}>
          <ThemeProvider
            theme={theme}
            defaultMode={DEFAULT_MODE}
            modeStorageKey={MODE_STORAGE_KEY}
            disableTransitionOnChange
          >
            <CssBaseline />
            <PageTransitionProvider>{children}</PageTransitionProvider>
          </ThemeProvider>
        </MotionConfig>
      </LazyMotion>

      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
    </QueryClientProvider>
  );
};
