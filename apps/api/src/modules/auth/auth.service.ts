import { Prisma, prisma } from '@advance-storage/db';

import type { IAuthUser, TRegisterResult } from './auth.types.js';
import type { IRegisterBody } from './auth.schemas.js';

import { hashPassword, verifyAgainstDummy, verifyPassword } from './helpers/password.js';
import { hashToken, isWellFormedToken } from './helpers/token.js';
import { toUsernameKey } from './helpers/username.js';

// ============================================ CONSTANTS ============================================

const CREDENTIALS_SELECT = {
  id: true,
  username: true,
  role: true,
  passwordHash: true,
} as const;

// ============================================ HELPERS ============================================

const isUniqueViolation = (error: unknown): boolean => {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
};

// ============================================ PUBLIC API ============================================

/**
 * Checks a username and password.
 *
 * - The username is case-insensitive (looked up by `usernameKey`).
 * - Unknown user and wrong password take the same time and give the same `null`,
 *   so the response never reveals which clan members have an account.
 */
export const checkCredentials = async (
  username: string,
  password: string,
): Promise<IAuthUser | null> => {
  const user = await prisma.user.findUnique({
    where: { usernameKey: toUsernameKey(username) },
    select: { ...CREDENTIALS_SELECT },
  });

  if (!user) {
    await verifyAgainstDummy(password);
    return null;
  }

  const isValid: boolean = await verifyPassword(user.passwordHash, password);

  if (!isValid) return null;

  return { id: user.id, username: user.username, role: user.role };
};

/**
 * Creates an account from an invite code, in one transaction:
 * 1. Claim the invite atomically, so only one of two concurrent registrations can win.
 * 2. Create the user; a taken username rolls the claim back, and the invite stays usable.
 * 3. Link the invite to the new user.
 *
 * The password is hashed before the transaction: Argon2 takes ~50 ms,
 * and a transaction should never hold row locks while it waits on the CPU.
 */
export const registerWithInvite = async (input: IRegisterBody): Promise<TRegisterResult> => {
  if (!isWellFormedToken(input.code)) return { ok: false, reason: 'invalid_invite' };

  const codeHash: string = hashToken(input.code);
  const passwordHash: string = await hashPassword(input.password);

  try {
    return await prisma.$transaction(async (tx): Promise<TRegisterResult> => {
      const now: Date = new Date();

      const claimed = await tx.invite.updateMany({
        where: { codeHash, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });

      if (claimed.count === 0) return { ok: false, reason: 'invalid_invite' };

      const user: IAuthUser = await tx.user.create({
        data: {
          username: input.username,
          usernameKey: toUsernameKey(input.username),
          passwordHash,
        },
        select: { id: true, username: true, role: true },
      });

      await tx.invite.update({ where: { codeHash }, data: { usedById: user.id } });

      return { ok: true, user };
    });
  } catch (error: unknown) {
    if (isUniqueViolation(error)) return { ok: false, reason: 'username_taken' };
    throw error;
  }
};
