import { z } from 'zod';

// ============================================ LOCALES ============================================

/** ISO 639-1 codes for languages supports */
export const LOCALES = ['en', 'ru', 'uk'] as const;

/** Fallback when the cookie is missing or invalid */
export const DEFAULT_LOCALE: TLocale = LOCALES[0];

// ============================================ SCHEMAS ============================================

/** Validates for: cookie, requests, database */
export const localeSchema = z.enum(LOCALES);

/** 'en' | 'ru' | 'uk' ...e.t.c */
export type TLocale = z.infer<typeof localeSchema>;

// ============================================ GUARDS ============================================

/**
 * Narrows any value to `TLocale`.
 *
 * @param value: untrusted value from outside like cookie, request, db
 * @returns true only for @type {TLocale}
 * @example isLocale(cookie.get('locale')?.value)
 */
export const isLocale = (value: unknown): value is TLocale => {
  return localeSchema.safeParse(value).success;
};
