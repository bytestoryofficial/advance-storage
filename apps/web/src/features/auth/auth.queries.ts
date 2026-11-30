import { queryOptions } from '@tanstack/react-query';

import { api, isUnauthorizedError, request } from '@/lib/api';

// ============================================ CONSTANTS ============================================

const STALE_TIME_MS: number = 5 * 60_000;

export const AUTH_KEY = ['auth'] as const;

// ============================================ QUERIES ============================================

/**
 * The logged-in user, or `null`. A 401 is an answer ("nobody"), not an error.
 * Any 401 elsewhere in the app also sets this to `null` (see `createQueryClient`).
 */
const meQuery = () =>
  queryOptions({
    queryKey: [...AUTH_KEY, 'me'] as const,
    queryFn: async ({ signal }) => {
      try {
        const { user } = await request(() =>
          api.api.v1.auth.me.$get(undefined, { init: { signal } }),
        );

        return user;
      } catch (error: unknown) {
        if (isUnauthorizedError(error)) return null;

        throw error;
      }
    },
    staleTime: STALE_TIME_MS,
  });

// ============================================ PUBLIC API ============================================

export const authQueries = {
  me: meQuery,
};
