import { HTTPException } from 'hono/http-exception';
import { Hono } from 'hono';

import { requireUser } from '../../middleware/session.js';

import { checkCredentials, registerWithInvite } from './auth.service.js';
import { loginBodySchema, registerBodySchema } from './auth.schemas.js';

import { createSession, revokeSession } from './session.service.js';

import { clearSessionCookie, readSessionCookie, setSessionCookie } from './helpers/cookie.js';

import { validate } from '../../lib/validate.js';

import type { IAuthUser, INewSession, TRegisterResult } from './auth.types.js';
import { type IAppEnv } from '../../types.js';

/**
 * Login and logout. Login has its own strict rate limit (see `createApp`).
 *
 * CSRF, two layers:
 * 1. The session cookie is `SameSite=Lax`: browsers don't send it on cross-site POSTs.
 * 2. The `json` validator rejects any Content-Type except `application/json`. A cross-site
 *    form can only send form/text types; a cross-site `fetch` with JSON needs a CORS
 *    preflight, which only our frontend's origin passes.
 */
export const authRoutes = new Hono<IAppEnv>()
  .post('/login', validate('json', loginBodySchema), async (context) => {
    const { username, password, remember } = context.req.valid('json');
    const user: IAuthUser | null = await checkCredentials(username, password);

    if (!user) throw new HTTPException(401, { message: 'Invalid username or password' });

    const previousToken: string | undefined = readSessionCookie(context);
    if (previousToken) await revokeSession(previousToken);

    const session: INewSession = await createSession(user.id, remember);
    setSessionCookie(context, session.token, session.expiresAt, session.persistent);

    return context.json({ user });
  })
  .post('/register', validate('json', registerBodySchema), async (context) => {
    const validJson = context.req.valid('json');
    const result: TRegisterResult = await registerWithInvite(validJson);

    if (!result.ok) {
      if (result.reason === 'username_taken')
        throw new HTTPException(409, { message: 'This username is already taken' });

      throw new HTTPException(400, { message: 'Invite code is invalid, used or expired' });
    }

    const session: INewSession = await createSession(result.user.id, false);
    setSessionCookie(context, session.token, session.expiresAt, false);

    return context.json({ user: result.user }, 201);
  })
  .post('/logout', async (context) => {
    const token: string | undefined = readSessionCookie(context);
    clearSessionCookie(context);

    if (token) {
      try {
        await revokeSession(token);
      } catch (error: unknown) {
        context.get('logger').error({ err: error }, 'failed to revoke session on logout');
      }
    }

    return context.body(null, 204);
  })
  .get('/me', requireUser, (context) => context.json({ user: context.get('user') }));
