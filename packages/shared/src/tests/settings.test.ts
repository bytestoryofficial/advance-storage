import { describe, expect, it } from 'vitest';

import {
  DEFAULT_LOCALE,
  isLocale,
  matchLocale,
  updateUserSettingsBodySchema,
} from '../schemas/settings';

describe('isLocale', () => {
  it('accepts only supported codes', () => {
    expect(isLocale('uk')).toBe(true);
    expect(isLocale('ua')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('matchLocale', () => {
  it('falls back to the default w/o a header', () => {
    expect(matchLocale(null)).toBe(DEFAULT_LOCALE);
    expect(matchLocale('')).toBe(DEFAULT_LOCALE);
  });

  it('matches by primary subtag', () => {
    expect(matchLocale('uk-UA,uk;q=0.9,ru;q=0.8')).toBe('uk');
  });

  it('skips unsupported languages', () => {
    expect(matchLocale('de-DE,de;q=0.9,ru;q=0.5')).toBe('ru');
  });

  it('ranks by weight, not by position', () => {
    expect(matchLocale('en;q=0.2,ru')).toBe('ru');
  });

  it('treats q=0 and broken weights as not wanted', () => {
    expect(matchLocale('ru;q=0,en;q=0.5')).toBe('en');
    expect(matchLocale('ru;q=abc')).toBe(DEFAULT_LOCALE);
  });

  it('ignores the wildcard', () => {
    expect(matchLocale('*')).toBe(DEFAULT_LOCALE);
  });
});

describe('updateUserSettingsBodySchema', () => {
  it('accept a partial update and an explicit reset', () => {
    expect(updateUserSettingsBodySchema.safeParse({ locale: 'uk' }).success).toBe(true);
    expect(updateUserSettingsBodySchema.safeParse({ theme: null }).success).toBe(true);
  });

  it('rejects an empty body, unknown keys and bad values', () => {
    expect(updateUserSettingsBodySchema.safeParse({}).success).toBe(false);
    expect(updateUserSettingsBodySchema.safeParse({ role: 'admin' }).success).toBe(false);
    expect(updateUserSettingsBodySchema.safeParse({ locale: 'ua' }).success).toBe(false);
  });
});
