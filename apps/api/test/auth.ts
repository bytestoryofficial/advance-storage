import { prisma, type UserRole } from '@advance-storage/db';

import { generateToken, hashToken } from '../src/modules/auth/helpers/token.js';
import { hashPassword } from '../src/modules/auth/helpers/password.js';

import type { createApp } from '../src/create-app.js';

export const TEST_PASSWORD: string = 'correct horse battery staple';
export const HOUR_MS: number = 60 * 60 * 1000;
export const DAY_MS: number = 24 * HOUR_MS;

/** Creates a user directly in the database; returns its id. */
export const createUser = async (
  username: string = 'Maks_Pro',
  role: UserRole = 'member',
): Promise<string> => {
  const user = await prisma.user.create({
    data: {
      username,
      usernameKey: username.toLowerCase(),
      passwordHash: await hashPassword(TEST_PASSWORD),
      role,
    },
  });

  return user.id;
};

/** Logs in through the real endpoint; returns the `session=…` cookie. */
export const loginAs = async (
  app: ReturnType<typeof createApp>,
  username: string,
): Promise<string> => {
  const res: Response = await app.request('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: TEST_PASSWORD, remember: false }),
  });

  return (res.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
};

/** Inserts an invite directly; returns its plain code. */
export const createInviteCode = async (
  createdById: string,
  expiresInMs: number = 7 * DAY_MS,
): Promise<string> => {
  const code: string = generateToken();

  await prisma.invite.create({
    data: { codeHash: hashToken(code), createdById, expiresAt: new Date(Date.now() + expiresInMs) },
  });

  return code;
};
