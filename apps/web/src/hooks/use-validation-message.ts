'use client';

import { useTranslations } from 'next-intl';

import { PASSWORD_MIN_LENGTH } from '@advance-storage/shared/schemas/auth';
import { isValidationCode } from '@advance-storage/shared/schemas/validation';

// ============================================ CONSTANTS ============================================

/** Values for the `{…}` placeholders in `validation.*` messages. Taken from the rules themselves, never copied. */
const VALIDATION_VALUES = { min: PASSWORD_MIN_LENGTH } as const;

// ============================================ HOOK ============================================

/**
 * Turns a field error from Zod or the API into text in the user's language.
 *
 * Known codes (`'usernameFormat'`) are translated. Anything else, like a Zod default
 * message for a case without a code, or a message already translated by a form, is
 * returned unchanged: a missing code shows as English text, never as an empty error.
 *
 * @example
 * const translateError = useValidationMessage();
 * helperText={translateError(errors.username?.message)}
 */
export const useValidationMessage = () => {
  const t = useTranslations('validation');

  return (message: string | undefined): string | undefined => {
    if (!message) return undefined;

    return isValidationCode(message) ? t(message, VALIDATION_VALUES) : message;
  };
};
