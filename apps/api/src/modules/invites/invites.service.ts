import { Prisma, prisma } from '@advance-storage/db';

import type { ICreatedInvite, IInvite, TInviteStatus, TRevokeResult } from './invites.types.js';
import type { ICreateInviteBody } from './invites.schemas.js';

import { generateToken, hashToken } from '../auth/helpers/token.js';

// ============================================ CONSTANTS ============================================

const DAY_MS: number = 24 * 60 * 60 * 1000;

const INVITE_SELECT = {
  id: true,
  note: true,
  expiresAt: true,
  usedAt: true,
  createdAt: true,
  usedBy: { select: { username: true } },
} as const;

// ============================================ HELPERS ============================================

type TInviteRow = Prisma.InviteGetPayload<{ select: typeof INVITE_SELECT }>;

const statusOf = (row: TInviteRow, now: number): TInviteStatus => {
  if (row.usedAt) return 'used';

  return row.expiresAt.getTime() <= now ? 'expired' : 'active';
};

const toInvite = (row: TInviteRow, now: number = Date.now()): IInvite => ({
  id: row.id,
  note: row.note,
  status: statusOf(row, now),
  usedByUsername: row.usedBy?.username ?? null,
  expiresAt: row.expiresAt,
  usedAt: row.usedAt,
  createdAt: row.createdAt,
});

// ============================================ PUBLIC API ============================================

/** Creates an invite and returns its code once. Only the SHA-256 hash is stored. */
export const createInvite = async (
  createdById: string,
  input: ICreateInviteBody,
): Promise<ICreatedInvite> => {
  const code: string = generateToken();

  const row: TInviteRow = await prisma.invite.create({
    data: {
      codeHash: hashToken(code),
      note: input.note ?? null,
      createdById,
      expiresAt: new Date(Date.now() + input.expiresInDays * DAY_MS),
    },
    select: INVITE_SELECT,
  });

  return { invite: toInvite(row), code };
};

/** Every invite, newest first. No pagination. */
export const listInvites = async (): Promise<IInvite[]> => {
  const rows: TInviteRow[] = await prisma.invite.findMany({
    orderBy: { createdAt: 'desc' },
    select: INVITE_SELECT,
  });

  const now: number = Date.now();

  return rows.map((row: TInviteRow): IInvite => toInvite(row, now));
};

/** Deletes an unused invite. A used one stays, since it's the record of who invited whom. */
export const revokeInvite = async (id: string): Promise<TRevokeResult> => {
  const { count } = await prisma.invite.deleteMany({ where: { id, usedAt: null } });

  if (count === 1) return 'revoked';

  const exists = await prisma.invite.findUnique({ where: { id }, select: { id: true } });
  return exists ? 'already_used' : 'not_found';
};
