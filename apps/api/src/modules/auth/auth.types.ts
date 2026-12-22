import type { UserRole } from '@advance-storage/db';

export interface IAuthUser {
  id: string;
  username: string;
  role: UserRole;
}

export interface INewSession {
  token: string;
  expiresAt: Date;
  persistent: boolean;
}

export interface IValidSession {
  sessionId: string;
  user: IAuthUser;
  expiresAt: Date;
  /** From the session row: decides the lifetime and whether the cookie survives a browser restart. */
  persistent: boolean;
  renewed: boolean;
}

export type TRegisterResult =
  { ok: true; user: IAuthUser } | { ok: false; reason: 'invalid_invite' | 'username_taken' };

export interface ISessionPolicy {
  /** How long a new or renewed session lives. */
  ttlMs: number;
  /** Renew only when less than this is left: at most one database write per half-life. */
  renewWhenLeftMs: number;
}
