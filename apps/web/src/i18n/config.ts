import { TLocale } from '@advance-storage/shared/schemas/settings';

// ============================================ COOKIE ============================================

/** Read on every request by `request.ts` */
export const LOCALE_COOKIE: string = 'locale';

/** Long-lived language choice: one-year */
export const LOCALE_COOKIE_MAX_AGE_SECONDS: number = 60 * 60 * 24 * 365;

// ============================================ LOCALE META ============================================

interface ILocaleMeta {
  // label for button like `UA`, `EN`, e.t.c
  short: string;
  // the language's own name
  native: string;
}

/** Display data for each locale. */
export const LOCALE_META: Record<TLocale, ILocaleMeta> = {
  en: { short: 'EN', native: 'English' },
  ru: { short: 'RU', native: 'Русский' },
  uk: { short: 'UA', native: 'Українська' },
};
