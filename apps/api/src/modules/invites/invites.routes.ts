import { HTTPException } from 'hono/http-exception';
import { Hono } from 'hono';

import { requireAdmin } from '../../middleware/session.js';

import { createInvite, listInvites, revokeInvite } from './invites.service.js';

import { validate } from '../../lib/validate.js';

import { createInviteBodySchema, inviteIdParamsSchema } from './invites.schemas.js';

import type { ICreatedInvite, IInvite, TRevokeResult } from './invites.types.js';
import { type IAppEnv } from '../../types.js';

/**
 * Invite management, admins only. `requireAdmin` is on every route on purpose:
 * a new route added later can't be exposed by forgetting a shared guard.
 */
export const inviteRoutes = new Hono<IAppEnv>()
  .get('/', requireAdmin, async (context) => {
    const invites: IInvite[] = await listInvites();
    return context.json({ invites });
  })
  .post('/', requireAdmin, validate('json', createInviteBodySchema), async (context) => {
    const userId: string = context.get('user').id;
    const payload = context.req.valid('json');
    const created: ICreatedInvite = await createInvite(userId, payload);

    return context.json(created, 201);
  })
  .delete('/:id', requireAdmin, validate('param', inviteIdParamsSchema), async (context) => {
    const { id } = context.req.valid('param');
    const result: TRevokeResult = await revokeInvite(id);

    if (result === 'not_found') throw new HTTPException(404, { message: `Invite ${id} not found` });
    if (result == 'already_used')
      throw new HTTPException(409, {
        message: 'This invite was already used and cannot be revoked',
      });

    return context.body(null, 204);
  });
