import type {
  TUpdateUserSettingsBody,
  TUserSettings,
} from '@advance-storage/shared/schemas/settings';
import { prisma } from '@advance-storage/db';

import { EMPTY_SETTINGS, SETTINGS_SELECT } from './settings.types';

// ============================================ QUERIES ============================================

/**
 * The user's saved preferences.
 *
 * For user who never saved anything returns {@link EMPTY_SETTINGS}
 *
 * @param userId = The session's user.
 */
export const getUserSettings = async (userId: string): Promise<TUserSettings> => {
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: SETTINGS_SELECT,
  });

  return settings ?? EMPTY_SETTINGS;
};

// ============================================ MUTATIONS ============================================

/**
 * Saves a partial update and returns the full settings after it.
 *
 * @param userId – the session's user
 * @param patch – validated body: at least one of user settings data
 */
export const updateUserSettings = async (
  userId: string,
  patch: TUpdateUserSettingsBody,
): Promise<TUserSettings> => {
  return prisma.userSettings.upsert({
    where: { userId },
    create: { userId, ...patch },
    update: patch,
    select: SETTINGS_SELECT,
  });
};
