import { Hono } from 'hono';

import {
  updateUserSettingsBodySchema,
  type TUserSettings,
} from '@advance-storage/shared/schemas/settings';

import { requireUser } from '../../middleware/session';
import { validate } from '../../lib/validate';

import { getUserSettings, updateUserSettings } from './settings.service';

import type { IAppEnv } from '../../types';

/**
 * The logged-in user's own preferences (theme, language).
 *
 * User comes from the session
 */
export const settingsRoutes = new Hono<IAppEnv>()
  .get('/', requireUser, async (context) => {
    const userId: string = context.get('user').id;
    const settings: TUserSettings = await getUserSettings(userId);

    return context.json({ settings }, 200);
  })
  .patch('/', requireUser, validate('json', updateUserSettingsBodySchema), async (context) => {
    const userId: string = context.get('user').id;
    const patch = context.req.valid('json');

    const settings: TUserSettings = await updateUserSettings(userId, patch);

    return context.json({ settings }, 200);
  });
