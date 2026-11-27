import type { UserRole } from '@advance-storage/db';

export interface IAuthUser {
  id: string;
  username: string;
  role: UserRole;
}

export interface INewSession {
  token: string;
  expiresAt: Date;
}

export interface IValidSession {
  sessionId: string;
  user: IAuthUser;
  expiresAt: Date;
  renewed: boolean;
}

export type TRegisterResult =
  { ok: true; user: IAuthUser } | { ok: false; reason: 'invalid_invite' | 'username_taken' };
