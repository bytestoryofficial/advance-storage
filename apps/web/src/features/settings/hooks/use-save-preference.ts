import { useQueryClient } from '@tanstack/react-query';

import { TUpdateUserSettingsBody } from '@advance-storage/shared/schemas/settings';

import { authQueries } from '@/features/auth/auth.queries';

import { useUpdateSettings } from '../use-update-settings';

// ============================================ HOOK ============================================

/**
 * Records a preference on the server only for signed-in users.
 *
 * Called after applying changes locally (theme, language).
 * For signed out: choice lives only on device.
 *
 * @example
 * const savePreference = useSavePreference();
 * savePreference({theme: toggle()});
 */
export const useSavePreference = () => {
  const queryClient = useQueryClient();
  const updateSettings = useUpdateSettings();

  return (patch: TUpdateUserSettingsBody): void => {
    const isSignedIn: boolean = Boolean(queryClient.getQueryData(authQueries.me().queryKey));

    if (isSignedIn) updateSettings.mutate(patch);
  };
};
