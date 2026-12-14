import { z } from 'zod';

// ============================================ TYPES ============================================

interface IWeightedLanguage {
  // primary subtag only in lowercase: `uk-Ua` -> `uk`
  language: string;

  // the `q=` value, 0-1, higher -> more preferred, 1 - missing
  weight: number;
}

export type TAcceptLanguage = string | null | undefined;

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
 * @param value – untrusted value from outside like cookie, request, db
 * @returns true only for locale of @type {TLocale}
 * @example isLocale(cookie.get('locale')?.value)
 */
export const isLocale = (value: unknown): value is TLocale => {
  return localeSchema.safeParse(value).success;
};

// ============================================ NEGOTIATION  ============================================

/**
 * Parses one `Accept-Language` entry, like `uk-UA` or `ru;q=0.8`
 *
 * @param entry - One comma-separated part of the header
 * @returns {language, weight}
 */
const parseEntry = (entry: string): IWeightedLanguage => {
  const [tag = '', ...params] = entry.trim().split(';');

  const qParam: string | undefined = params
    .map((param: string) => param.trim())
    .find((param: string) => param.startsWith('q='));

  const weightParam: number = qParam === undefined ? 1 : Number(qParam.slice(2));

  const language = tag.split('-')[0] ?? '';
  const weight = Number.isFinite(weightParam) ? weightParam : 0;

  return { language: language.toLowerCase(), weight };
};

/**
 * Picks the best supported locale from an `Accept-Language` header.
 *
 * Browser list languages with optional weights: `uk-UA,uk;q=0.9,ru;q=0.8,en;q=0.7`.
 * Entries are:
 * - sorted by weights
 * - compared by primary subtag
 * - the first supported -> wins
 *
 * @param acceptLanguage - The raw header, on nothing when request has none.
 * @returns A supported locale or @constant {DEFAULT_LOCALE} -> when nothing matches.
 * @example matchLocale('de-DE, de;q=0.9, en;q=0.5')
 */
export const matchLocale = (acceptLanguage: TAcceptLanguage): TLocale => {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const match: TLocale | undefined = acceptLanguage
    .split(',')
    .map((entry: string) => parseEntry(entry))
    .filter((entry: IWeightedLanguage) => entry.weight > 0)
    .sort((a: IWeightedLanguage, b: IWeightedLanguage) => b.weight - a.weight)
    .map((entry: IWeightedLanguage) => entry.language)
    .find(isLocale);

  return match ?? DEFAULT_LOCALE;
};
