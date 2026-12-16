import { z } from 'zod';

// ============================================ RULES ============================================

/** Minecraft nickname: 3–16 letters, digits or _. Same rule as the `user_username_format_chk` constraint. */
export const USERNAME_PATTERN: RegExp = /^[A-Za-z0-9_]{3,16}$/;

export const PASSWORD_MIN_LENGTH: number = 12;

/** Capped so nobody can make the server hash megabytes. */
export const PASSWORD_MAX_LENGTH: number = 256;

// ============================================ SCHEMAS ============================================

/**
 * Login is deliberately loose on the username: a stricter format would tell
 * an attacker which names can't exist.
 */
export const loginBodySchema = z.object({
  username: z.string().trim().min(1, 'Enter your username').max(64),
  // Never trimmed: spaces are part of the password
  password: z.string().min(1, 'Enter your password').max(PASSWORD_MAX_LENGTH),
  remember: z.boolean(),
});

export const registerBodySchema = z.object({
  code: z.string().trim().min(1, 'Enter your invite code').max(64),
  username: z
    .string()
    .trim()
    .regex(USERNAME_PATTERN, 'Use your Minecraft nickname: 3–16 letters, digits or _'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(PASSWORD_MAX_LENGTH),
});

// ============================================ TYPES ============================================

export type ILoginBody = z.infer<typeof loginBodySchema>;
export type IRegisterBody = z.infer<typeof registerBodySchema>;
