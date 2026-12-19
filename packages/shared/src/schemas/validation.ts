// ============================================ CODES ============================================

/**
 * Every custom validation message, as a stable code. Schemas use these instead of text,
 * and each client translates them (the web app via `messages/*.json` -> `validation.*`).
 *
 * A code never changes once released: clients and old API logs may still refer to it.
 * Rename the TEXT in the message files, never the code.
 */
export const VALIDATION = {
  required: 'required',
  usernameFormat: 'usernameFormat',
  passwordTooShort: 'passwordTooShort',
  tooLong: 'tooLong',
  passwordsMismatch: 'passwordsMismatch',
} as const;

/** `'required' | 'usernameFormat' | …` */
export type TValidationCode = (typeof VALIDATION)[keyof typeof VALIDATION];

const CODES: ReadonlySet<string> = new Set<string>(Object.values(VALIDATION));

// ============================================ GUARDS ============================================

/**
 * Narrows a Zod or API error message to a known code. Anything else (Zod's built-in
 * English texts for cases without a custom message) is shown as is.
 *
 * @param value - An error message from a form or an API response.
 * @returns `true` only for one of the codes in {@link VALIDATION}.
 * @example isValidationCode(errors.username?.message)
 */
export const isValidationCode = (value: unknown): value is TValidationCode =>
  typeof value === 'string' && CODES.has(value);
