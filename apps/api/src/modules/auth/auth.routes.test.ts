import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '@advance-storage/db';

import { createMemoryRateLimitStore, type IRateLimitStore } from '../../lib/rate-limit.js';
import type { IErrorBody } from '../../lib/http-error.js';

import { generateToken, hashToken } from './helpers/token.js';
import { hashPassword } from './helpers/password.js';
import { createApp } from '../../create-app.js';

import { createInviteCode, DAY_MS, HOUR_MS } from '../../../test/auth.js';
import type { IAuthUser } from './auth.types.js';

import { resetDb } from '../../../test/reset-db.js';

// ============================================ HELPERS ============================================

const BASE: string = '/api/v1/auth';
const PASSWORD: string = 'correct horse battery staple';

const downStore: IRateLimitStore = { hit: (): Promise<null> => Promise.resolve(null) };

const register = (app: ReturnType<typeof createApp>, body: unknown) => post(app, '/register', body);

const createUser = async (username: string = 'Maks_Pro'): Promise<string> => {
  const user = await prisma.user.create({
    data: {
      username,
      usernameKey: username.toLowerCase(),
      passwordHash: await hashPassword(PASSWORD),
    },
  });

  return user.id;
};

const getMe = (app: ReturnType<typeof createApp>, cookie?: string) =>
  app.request(`${BASE}/me`, { headers: cookie ? { Cookie: cookie } : {} });

/**
 * Inserts a session directly, with any expiry; returns the cookie for it.
 * Persistent by default ("Keep me signed in"); pass `false` for a browser-only session.
 */
const sessionCookieExpiringIn = async (
  userId: string,
  ms: number,
  persistent: boolean = true,
): Promise<string> => {
  const token: string = generateToken();
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + ms), persistent },
  });

  return `session=${token}`;
};

/** A fresh app per test, so rate-limit counters never leak between tests. */
const newApp = (options: Parameters<typeof createApp>[0] = {}) =>
  createApp({ rateLimitStore: createMemoryRateLimitStore(), ...options });

const post = (app: ReturnType<typeof createApp>, path: string, body?: unknown, cookie?: string) =>
  app.request(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

/** `session=abc; Path=/; HttpOnly…` -> `session=abc` */
const cookieFrom = (res: Response): string =>
  (res.headers.get('set-cookie') ?? '').split(';')[0] ?? '';

// ============================================ TESTS ============================================

beforeEach(resetDb);

afterAll(async (): Promise<void> => {
  await prisma.$disconnect();
});

describe('POST /auth/login', () => {
  it('logs in, returns the user without the hash, and sets a safe session cookie', async () => {
    await createUser();
    const res: Response = await post(newApp(), '/login', {
      username: 'Maks_Pro',
      password: PASSWORD,
      remember: false,
    });

    expect(res.status).toBe(200);

    const body = (await res.json()) as { user: IAuthUser };
    expect(body.user).toMatchObject({ username: 'Maks_Pro', role: 'member' });
    expect(body.user).not.toHaveProperty('passwordHash');

    const setCookie: string = res.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/^session=/);
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Path=/');

    expect(await prisma.session.count()).toBe(1);
  });

  it('treats the username as case-insensitive', async () => {
    await createUser();
    const res: Response = await post(newApp(), '/login', {
      username: 'maks_pro',
      password: PASSWORD,
      remember: false,
    });

    expect(res.status).toBe(200);
  });

  it('rejects a wrong password with 401 and creates no session', async () => {
    await createUser();
    const res: Response = await post(newApp(), '/login', {
      username: 'Maks_Pro',
      password: 'nope',
      remember: false,
    });

    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(await prisma.session.count()).toBe(0);
  });

  it('gives an unknown user exactly the same answer as a wrong password', async () => {
    await createUser();
    const app = newApp();

    const wrongPassword = (await (
      await post(app, '/login', { username: 'Maks_Pro', password: 'nope', remember: false })
    ).json()) as IErrorBody;
    const unknownUser = (await (
      await post(app, '/login', { username: 'Nobody', password: 'nope', remember: false })
    ).json()) as IErrorBody;

    expect(unknownUser.error.code).toBe(wrongPassword.error.code);
    expect(unknownUser.error.message).toBe(wrongPassword.error.message);
  });

  it('blocks after too many attempts with 429', async () => {
    await createUser();
    const app = newApp({ loginRateLimitMax: 2 });

    await post(app, '/login', { username: 'Maks_Pro', password: 'nope', remember: false });
    await post(app, '/login', { username: 'Maks_Pro', password: 'nope', remember: false });
    const third: Response = await post(app, '/login', {
      username: 'Maks_Pro',
      password: PASSWORD,
      remember: false,
    });

    expect(third.status).toBe(429);
  });

  it('fails closed: login is unavailable when the limiter store is down, the catalog is not', async () => {
    await createUser();
    const app = createApp({ rateLimitStore: downStore });

    const login: Response = await post(app, '/login', {
      username: 'Maks_Pro',
      password: PASSWORD,
      remember: false,
    });
    expect(login.status).toBe(503);

    const catalog: Response = await app.request('/api/v1/collections');
    expect(catalog.status).toBe(200);
  });
});

describe('POST /auth/logout', () => {
  it('deletes the session and clears the cookie', async () => {
    await createUser();
    const app = newApp();

    const login: Response = await post(app, '/login', {
      username: 'Maks_Pro',
      password: PASSWORD,
      remember: false,
    });
    const logout: Response = await post(app, '/logout', undefined, cookieFrom(login));

    expect(logout.status).toBe(204);
    expect(await prisma.session.count()).toBe(0);
    expect(logout.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('succeeds without a cookie, so logging out twice is never an error', async () => {
    const res: Response = await post(newApp(), '/logout');
    expect(res.status).toBe(204);
  });
});

describe('GET /auth/me', () => {
  it('answers 401 without a session cookie', async () => {
    const res: Response = await getMe(newApp());
    expect(res.status).toBe(401);
  });

  it('returns the logged-in user, and does not touch the cookie of a fresh session', async () => {
    await createUser();
    const app = newApp();

    const login: Response = await post(app, '/login', {
      username: 'Maks_Pro',
      password: PASSWORD,
      remember: false,
    });
    const me: Response = await getMe(app, cookieFrom(login));

    expect(me.status).toBe(200);
    expect(((await me.json()) as { user: IAuthUser }).user.username).toBe('Maks_Pro');
    expect(me.headers.get('set-cookie')).toBeNull();
  });

  it('answers 401 after logout, even with the old cookie', async () => {
    await createUser();
    const app = newApp();

    const cookie: string = cookieFrom(
      await post(app, '/login', { username: 'Maks_Pro', password: PASSWORD, remember: false }),
    );
    await post(app, '/logout', undefined, cookie);

    const me: Response = await getMe(app, cookie);
    expect(me.status).toBe(401);
  });

  it('rejects an expired session, deletes it and clears the cookie', async () => {
    const userId: string = await createUser();
    const cookie: string = await sessionCookieExpiringIn(userId, -DAY_MS);

    const me: Response = await getMe(newApp(), cookie);

    expect(me.status).toBe(401);
    expect(await prisma.session.count()).toBe(0);
    expect(me.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('extends a session with less than 15 days left and re-sends the cookie', async () => {
    const userId: string = await createUser();
    const cookie: string = await sessionCookieExpiringIn(userId, 5 * DAY_MS);

    const me: Response = await getMe(newApp(), cookie);

    expect(me.status).toBe(200);
    expect(me.headers.get('set-cookie')).toMatch(/^session=.+Expires=/);

    const session = await prisma.session.findFirstOrThrow();
    expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now() + 29 * DAY_MS);
  });

  it('renews a browser-only session for 12 hours, without turning it into a persistent cookie', async () => {
    const userId: string = await createUser();
    const cookie: string = await sessionCookieExpiringIn(userId, 3 * HOUR_MS, false);

    const me: Response = await getMe(newApp(), cookie);

    expect(me.status).toBe(200);

    const setCookie: string = me.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/^session=/);
    expect(setCookie).not.toMatch(/Max-Age|Expires/i);

    const session = await prisma.session.findFirstOrThrow();
    expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now() + 11 * HOUR_MS);
    expect(session.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 12 * HOUR_MS);
  });

  it('ignores a cookie with an unknown token and clears it', async () => {
    const me: Response = await getMe(newApp(), `session=${generateToken()}`);

    expect(me.status).toBe(401);
    expect(me.headers.get('set-cookie')).toContain('Max-Age=0');
  });
});

describe('POST /auth/register', () => {
  const valid = (code: string) => ({
    code,
    username: 'New_Member',
    password: 'long enough passphrase',
  });

  it('creates a member, logs them in and marks the invite as used', async () => {
    const adminId: string = await createUser('Admin');
    const code: string = await createInviteCode(adminId);
    const app = newApp();

    const res: Response = await register(app, valid(code));

    expect(res.status).toBe(201);
    expect(((await res.json()) as { user: IAuthUser }).user).toMatchObject({
      username: 'New_Member',
      role: 'member',
    });

    const me: Response = await getMe(app, cookieFrom(res));
    expect(me.status).toBe(200);

    const invite = await prisma.invite.findFirstOrThrow({ include: { usedBy: true } });
    expect(invite.usedBy?.username).toBe('New_Member');
  });

  it('rejects a code that was already used', async () => {
    const code: string = await createInviteCode(await createUser('Admin'));
    const app = newApp();

    await register(app, valid(code));
    const second: Response = await register(app, { ...valid(code), username: 'Other_One' });

    expect(second.status).toBe(400);
  });

  it('rejects an expired code with the same message as an unknown one', async () => {
    const code: string = await createInviteCode(await createUser('Admin'), -DAY_MS);
    const app = newApp();

    const expired = (await (await register(app, valid(code))).json()) as IErrorBody;
    const unknown = (await (await register(app, valid('no-such-code'))).json()) as IErrorBody;

    expect(expired.error.message).toBe(unknown.error.message);
  });

  it('answers 409 for a taken username, case-insensitive, and keeps the invite usable', async () => {
    const adminId: string = await createUser('Admin');
    await createUser('New_Member');
    const code: string = await createInviteCode(adminId);

    const res: Response = await register(newApp(), { ...valid(code), username: 'new_member' });

    expect(res.status).toBe(409);
    expect((await prisma.invite.findFirstOrThrow()).usedAt).toBeNull();
  });

  it('rejects a short password with a per-field error', async () => {
    const code: string = await createInviteCode(await createUser('Admin'));
    const res: Response = await register(newApp(), { ...valid(code), password: 'short' });

    expect(res.status).toBe(400);
    expect(((await res.json()) as IErrorBody).error.details?.[0]?.path).toBe('password');
  });

  it('lets only one of two simultaneous registrations use the same code', async () => {
    const code: string = await createInviteCode(await createUser('Admin'));
    const app = newApp();

    const results: Response[] = await Promise.all([
      register(app, { ...valid(code), username: 'Racer_One' }),
      register(app, { ...valid(code), username: 'Racer_Two' }),
    ]);

    const statuses: number[] = results.map((res: Response): number => res.status).sort();
    expect(statuses).toEqual([201, 400]);
    expect(await prisma.user.count({ where: { username: { startsWith: 'Racer' } } })).toBe(1);
  });
});
