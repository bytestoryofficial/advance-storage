import { queryOptions } from '@tanstack/react-query';

import type { TUserSettings } from '@advance-storage/shared/schemas/settings';

import { apiRouter, request } from '../../lib/api';

// ============================================ CONSTANTS ============================================

const STALE_TIME_MS: number = 5 * 60_000;

export const SETTINGS_KEY = ['settings'] as const;

// ============================================ QUERIES ============================================

/**
 * The logged-in user's saved preferences. `null` fields = never chosen.
 *
 * Only fetched inside the protected app (behind `RequireAuth`), so a 401 here means the
 * session just expired: the global handler in `createQueryClient` already logs the user out.
 */
const mineQuery = () =>
  queryOptions({
    queryKey: [...SETTINGS_KEY, 'mine'] as const,
    queryFn: async ({ signal }): Promise<TUserSettings> => {
      const { settings } = await request(() =>
        apiRouter.settings.$get(undefined, { init: { signal } }),
      );

      return settings;
    },
    staleTime: STALE_TIME_MS,
  });

// ============================================ PUBLIC API ============================================

export const settingsQueries = {
  mine: mineQuery,
};
