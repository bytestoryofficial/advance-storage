import { prisma } from '@advance-storage/db';

import type { INewSession, ISessionPolicy, IValidSession } from './auth.types.js';

import { generateToken, hashToken } from './helpers/token.js';

// ============================================ CONSTANTS ============================================

const HOUR_MS: number = 60 * 60 * 1000;
const DAY_MS: number = 24 * HOUR_MS;

/**
 * - `persistent`: "Keep me signed in". Active users stay in indefinitely.
 * - `browser`: not remembered. The cookie ends with the browser; this server-side limit also
 *   ends it after 12 idle hours, even in browsers that restore old sessions on restart.
 */
const SESSION_POLICY = {
  persistent: { ttlMs: 30 * DAY_MS, renewWhenLeftMs: 15 * DAY_MS },
  browser: { ttlMs: 12 * HOUR_MS, renewWhenLeftMs: 6 * HOUR_MS },
} as const satisfies Record<string, ISessionPolicy>;

const policyFor = (persistent: boolean): ISessionPolicy =>
  persistent ? SESSION_POLICY.persistent : SESSION_POLICY.browser;

// ============================================ PUBLIC API ============================================

/** Creates a session and returns the token for the cookie. Only its hash is stored. */
export const createSession = async (userId: string, persistent: boolean): Promise<INewSession> => {
  const token: string = generateToken();
  const expiresAt: Date = new Date(Date.now() + policyFor(persistent).ttlMs);

  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt, persistent },
  });

  return { token, expiresAt, persistent };
};

/**
 * Looks up the session behind a cookie token.
 *
 * - Unknown token: `null`.
 * - Expired: deleted, then `null`.
 * - Less than half its lifetime left: extended to a full lifetime (`renewed: true`).
 *   The lifetime depends on the session kind (see `SESSION_POLICY`).
 */
export const validateSession = async (token: string): Promise<IValidSession | null> => {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      id: true,
      expiresAt: true,
      persistent: true,
      user: { select: { id: true, username: true, role: true } },
    },
  });

  if (!session) return null;

  const now: number = Date.now();
  const policy: ISessionPolicy = policyFor(session.persistent);

  if (session.expiresAt.getTime() <= now) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  if (session.expiresAt.getTime() - now > policy.renewWhenLeftMs) {
    return {
      sessionId: session.id,
      user: session.user,
      expiresAt: session.expiresAt,
      persistent: session.persistent,
      renewed: false,
    };
  }

  const expiresAt: Date = new Date(now + policy.ttlMs);
  const { count } = await prisma.session.updateMany({
    where: { id: session.id },
    data: { expiresAt },
  });

  if (count == 0) return null;

  return {
    sessionId: session.id,
    user: session.user,
    expiresAt,
    persistent: session.persistent,
    renewed: true,
  };
};

/** Deletes the session behind a token. Unknown tokens are ignored: logout must always succeed. */
export const revokeSession = async (token: string): Promise<void> => {
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
};
