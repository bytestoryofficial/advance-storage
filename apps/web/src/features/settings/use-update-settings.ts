import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  TUpdateUserSettingsBody,
  TUserSettings,
} from '@advance-storage/shared/schemas/settings';

import { apiRouter, request } from '@/lib/api';

import { settingsQueries } from './settings.queries';

// ============================================ CONSTANTS ============================================

/**
 * Every settings save shares this scope, so TanStack Query runs them strictly one after another.
 * For fixing fast clicks
 */
const SETTINGS_MUTATION_SCOPE = { id: 'settings' } as const;

// ============================================ HOOK ============================================

/**
 * Saves a partial settings change on the server.
 *
 * The UI change (theme, language) is applied locally before this
 * runs, so nothing on screen waits for it. The server's answer then replaces the cache, so
 * the cache always holds what was actually saved.
 *
 * A failed save is not undone locally: the user's choice still holds on this device.
 *
 * @example
 * const updateSettings = useUpdateSettings();
 * updateSettings.mutate({ locale: 'uk' });
 */
export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: SETTINGS_MUTATION_SCOPE,
    mutationFn: async (patch: TUpdateUserSettingsBody): Promise<TUserSettings> => {
      const { settings } = await request(() => apiRouter.settings.$patch({ json: patch }));

      return settings;
    },
    onSuccess: (settings: TUserSettings): void => {
      queryClient.setQueryData(settingsQueries.mine().queryKey, settings);
    },
  });
};
