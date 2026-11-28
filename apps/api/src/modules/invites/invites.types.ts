export type TInviteStatus = 'active' | 'used' | 'expired';

export interface IInvite {
  id: string;
  note: string | null;
  status: TInviteStatus;
  usedByUsername: string | null;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface ICreatedInvite {
  invite: IInvite;
  code: string;
}

export type TRevokeResult = 'revoked' | 'not_found' | 'already_used';
