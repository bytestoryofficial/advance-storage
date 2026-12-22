import { z } from 'zod';

import { VALIDATION } from './validation';

// ============================================ RULES ============================================

/** Minecraft nickname: 3–16 letters, digits or _. Same rule as the `user_username_format_chk` constraint. */
export const USERNAME_PATTERN: RegExp = /^[A-Za-z0-9_]{3,16}$/;

export const PASSWORD_MIN_LENGTH: number = 8;

/** Capped so nobody can make the server hash megabytes. */
export const PASSWORD_MAX_LENGTH: number = 256;

// ============================================ SCHEMAS ============================================

/**
 * Login is deliberately loose on the username: a stricter format would tell
 * an attacker which names can't exist.
 */
export const loginBodySchema = z.object({
  username: z.string().trim().min(1, VALIDATION.required).max(64, VALIDATION.tooLong),
  // Never trimmed: spaces are part of the password
  password: z.string().min(1, VALIDATION.required).max(PASSWORD_MAX_LENGTH, VALIDATION.tooLong),
  /** "Keep me signed in": a 30-day cookie instead of one that ends with the browser. */
  remember: z.boolean(),
});

export const registerBodySchema = z.object({
  code: z.string().trim().min(1, VALIDATION.required).max(64, VALIDATION.tooLong),
  username: z.string().trim().regex(USERNAME_PATTERN, VALIDATION.usernameFormat),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, VALIDATION.passwordTooShort)
    .max(PASSWORD_MAX_LENGTH, VALIDATION.tooLong),
});

// ============================================ TYPES ============================================

export type ILoginBody = z.infer<typeof loginBodySchema>;
export type IRegisterBody = z.infer<typeof registerBodySchema>;
