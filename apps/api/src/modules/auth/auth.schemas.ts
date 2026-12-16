import { z } from 'zod';

const USERNAME_PATTERN: RegExp = /^[A-Za-z0-9_]{3,16}$/;

export const loginBodySchema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(128),
  remember: z.boolean().default(false),
});

export const registerBodySchema = z.object({
  code: z.string().trim().min(1).max(64),
  username: z
    .string()
    .trim()
    .regex(USERNAME_PATTERN, 'Use your Minecraft nickname: 3–16 letters, digits or _'),
  password: z.string().min(12, 'Use at least 12 characters').max(64),
});

export type ILoginBody = z.infer<typeof loginBodySchema>;
export type IRegisterBody = z.infer<typeof registerBodySchema>;
