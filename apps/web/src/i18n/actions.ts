'use server';

import { cookies } from 'next/headers';

import { localeSchema, type TLocale } from '@advance-storage/shared/schemas/settings';

import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_SECONDS } from './config';

// ============================================ ACTIONS ============================================

/**
 * Saves the UI language in the `locale` cookie.
 *
 * Setting a cookie in a server action makes Next.js re-render the current page
 * on the server and with that `i18n/request.ts` doesn't need manual refresh.
 *
 * @param input – The requested locale.
 * @throws {ZodError} – When the value isn't a supported locale.
 */
export const setLocale = async (input: unknown): Promise<void> => {
  const locale: TLocale = localeSchema.parse(input);

  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS,
    sameSite: true,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  });
};
