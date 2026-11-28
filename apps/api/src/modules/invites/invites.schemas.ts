import { z } from 'zod';

export const createInviteBodySchema = z.object({
  note: z.string().trim().max(100).optional(),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export const inviteIdParamsSchema = z.object({ id: z.uuid() });

export type ICreateInviteBody = z.infer<typeof createInviteBodySchema>;
