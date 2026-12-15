import type { TUserSettings } from '@advance-storage/shared/schemas/settings';
import type { Prisma } from '@advance-storage/db';

// ============================================ SELECTS ============================================

export const SETTINGS_SELECT = {
  theme: true,
  locale: true,
} as const satisfies Prisma.UserSettingsSelect;

// ============================================ DEFAULTS ============================================

export const EMPTY_SETTINGS: TUserSettings = { theme: null, locale: null };
