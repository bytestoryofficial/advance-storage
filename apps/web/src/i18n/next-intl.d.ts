import type { TLocale } from '@advance-storage/shared/schemas/settings';

import type messages from '../../messages/en.json';

/**
 * Registers app's types with next-intl
 *
 * - `Locale`: `useLocale()` returns `'en' | 'ru' | 'uk'`, not `string`.
 * - `Messages`: every `t('key')` is checked against `en.json`. A misspelled
 *   or missing key is a type error, not a blank string on screen.
 */
declare module 'next-intl' {
  interface AppConfig {
    Locale: TLocale;
    Messages: typeof messages;
  }
}
