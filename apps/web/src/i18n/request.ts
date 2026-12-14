import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';

import { isLocale, matchLocale, type TLocale } from '@advance-storage/shared/schemas/settings';

import { LOCALE_COOKIE } from './config';

// ============================================ HELPERS ============================================

/**
 * The language for the current request: the user's saved choice (cookie) first,
 * then the browser's preference (`Accept-Language`), then the default.
 *
 * @returns The current supported locale.
 */
const resolveLocale = async (): Promise<TLocale> => {
  const saved: string | undefined = (await cookies()).get(LOCALE_COOKIE)?.value;

  if (isLocale(saved)) return saved;

  return matchLocale((await headers()).get('accept-language'));
};

// ============================================ CONFIG ============================================

/**
 * Called by next-intl once per request.
 * Each locale's JSON is a separate chunk, loaded on the server. Only the current
 * locale's messages are sent to the browser
 */
export default getRequestConfig(async () => {
  const locale: TLocale = await resolveLocale();

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
