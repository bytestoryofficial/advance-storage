import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '@advance-storage/db';

import type { TUserSettings } from '@advance-storage/shared/schemas/settings';

import { createMemoryRateLimitStore } from '../../lib/rate-limit.js';

import { createUser, loginAs } from '../../../test/auth.js';
import { sendJson } from '../../../test/http.js';
import { resetDb } from '../../../test/reset-db.js';
import { createApp } from '../../create-app.js';

import { EMPTY_SETTINGS } from './settings.types.js';

// ============================================ SETUP ============================================

const PATH: string = '/api/v1/settings';

interface ISettingsBody {
  settings: TUserSettings;
}

/** A fresh app per test, with an in-memory rate limiter so logins never hit the shared limit. */
const newApp = () => createApp({ rateLimitStore: createMemoryRateLimitStore() });

/** Reads `{ settings }` from a response and fails the test with the body if the status is wrong. */
const readSettings = async (res: Response, status: number = 200): Promise<TUserSettings> => {
  expect(res.status, await res.clone().text()).toBe(status);
  return ((await res.json()) as ISettingsBody).settings;
};

let userId: string;

beforeEach(async (): Promise<void> => {
  await resetDb();
  userId = await createUser('Maks');
  await createUser('Other');
});

afterAll(async (): Promise<void> => {
  await prisma.$disconnect();
});

// ============================================ TESTS ============================================

describe('access', () => {
  it('answers 401 without a session', async () => {
    const app = newApp();

    expect((await sendJson(app, 'GET', PATH)).status).toBe(401);
    expect((await sendJson(app, 'PATCH', PATH, undefined, { locale: 'uk' })).status).toBe(401);
  });
});

describe('GET /settings', () => {
  it('returns nothing chosen for a user who never saved, without creating a row', async () => {
    const app = newApp();
    const settings: TUserSettings = await readSettings(
      await sendJson(app, 'GET', PATH, await loginAs(app, 'Maks')),
    );

    expect(settings).toEqual(EMPTY_SETTINGS);
    expect(await prisma.userSettings.count()).toBe(0);
  });
});

describe('PATCH /settings', () => {
  it('creates the row on the first save and returns the full settings', async () => {
    const app = newApp();
    const settings: TUserSettings = await readSettings(
      await sendJson(app, 'PATCH', PATH, await loginAs(app, 'Maks'), { locale: 'uk' }),
    );

    expect(settings).toEqual({ theme: null, locale: 'uk' });
    expect(await prisma.userSettings.findUnique({ where: { userId } })).toMatchObject({
      locale: 'uk',
    });
  });

  it('leaves missing fields untouched and resets a field sent as null', async () => {
    const app = newApp();
    const cookie: string = await loginAs(app, 'Maks');

    await sendJson(app, 'PATCH', PATH, cookie, { theme: 'dark', locale: 'ru' });

    // `locale` missing: only the theme changes
    expect(
      await readSettings(await sendJson(app, 'PATCH', PATH, cookie, { theme: 'light' })),
    ).toEqual({
      theme: 'light',
      locale: 'ru',
    });

    // `theme: null`: back to automatic, the language stays
    expect(await readSettings(await sendJson(app, 'PATCH', PATH, cookie, { theme: null }))).toEqual(
      {
        theme: null,
        locale: 'ru',
      },
    );
  });

  it.each([
    ['an empty body', {}],
    ['an unknown key', { role: 'admin' }],
    ['a country code instead of a language', { locale: 'ua' }],
    ['an unsupported theme', { theme: 'sepia' }],
  ])('rejects %s with 400', async (_case: string, body: unknown) => {
    const app = newApp();
    const res: Response = await sendJson(app, 'PATCH', PATH, await loginAs(app, 'Maks'), body);

    expect(res.status).toBe(400);
    expect(await prisma.userSettings.count()).toBe(0);
  });

  it("never touches another user's settings", async () => {
    const app = newApp();

    await sendJson(app, 'PATCH', PATH, await loginAs(app, 'Maks'), { theme: 'dark' });

    const other: TUserSettings = await readSettings(
      await sendJson(app, 'GET', PATH, await loginAs(app, 'Other')),
    );
    expect(other).toEqual(EMPTY_SETTINGS);
  });
});

describe('database', () => {
  it("deletes a user's settings together with the user", async () => {
    await prisma.userSettings.create({ data: { userId, theme: 'dark' } });
    await prisma.user.delete({ where: { id: userId } });

    expect(await prisma.userSettings.count()).toBe(0);
  });
});
