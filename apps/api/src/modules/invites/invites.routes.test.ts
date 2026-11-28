import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '@advance-storage/db';

import { createMemoryRateLimitStore } from '../../lib/rate-limit.js';

import { createUser, DAY_MS, loginAs } from '../../../test/auth.js';
import { resetDb } from '../../../test/reset-db.js';
import { createApp } from '../../create-app.js';

import type { ICreatedInvite, IInvite } from './invites.types.js';

import { hashToken } from '../auth/helpers/token.js';

const BASE: string = '/api/v1/invites';

const newApp = () => createApp({ rateLimitStore: createMemoryRateLimitStore() });

const send = (
  app: ReturnType<typeof createApp>,
  method: string,
  path: string,
  cookie?: string,
  body?: unknown,
) =>
  app.request(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

let adminId: string;

beforeEach(async (): Promise<void> => {
  await resetDb();
  adminId = await createUser('Admin', 'admin');
  await createUser('Member');
});

afterAll(async (): Promise<void> => {
  await prisma.$disconnect();
});

describe('access', () => {
  it('answers 401 without a session and 403 for a non-admin', async () => {
    const app = newApp();

    expect((await send(app, 'GET', '')).status).toBe(401);
    expect((await send(app, 'GET', '', await loginAs(app, 'Member'))).status).toBe(403);
  });
});

describe('POST /invites', () => {
  it('returns the code once and stores only its hash', async () => {
    const app = newApp();
    const res: Response = await send(app, 'POST', '', await loginAs(app, 'Admin'), {
      note: 'for Vasya',
    });

    expect(res.status).toBe(201);

    const body = (await res.json()) as ICreatedInvite;
    expect(body.code).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body.invite).toMatchObject({ note: 'for Vasya', status: 'active' });

    const row = await prisma.invite.findFirstOrThrow();
    expect(row.codeHash).toBe(hashToken(body.code));
    expect(row.codeHash).not.toBe(body.code);
  });
});

describe('GET /invites', () => {
  it('shows active, used and expired invites with who used them', async () => {
    const memberId: string = (
      await prisma.user.findUniqueOrThrow({ where: { usernameKey: 'member' } })
    ).id;
    const future: Date = new Date(Date.now() + DAY_MS);

    await prisma.invite.createMany({
      data: [
        { codeHash: 'a'.repeat(64), createdById: adminId, expiresAt: future },
        {
          codeHash: 'b'.repeat(64),
          createdById: adminId,
          expiresAt: new Date(Date.now() - DAY_MS),
        },
        {
          codeHash: 'c'.repeat(64),
          createdById: adminId,
          expiresAt: future,
          usedAt: new Date(),
          usedById: memberId,
        },
      ],
    });

    const app = newApp();
    const res: Response = await send(app, 'GET', '', await loginAs(app, 'Admin'));
    const { invites } = (await res.json()) as { invites: IInvite[] };

    const statuses: string[] = invites.map((invite: IInvite): string => invite.status).sort();
    expect(statuses).toEqual(['active', 'expired', 'used']);
    expect(invites.find((invite: IInvite) => invite.status === 'used')?.usedByUsername).toBe(
      'Member',
    );
  });
});

describe('DELETE /invites/:id', () => {
  it('revokes an unused invite, refuses a used one, 404s an unknown one', async () => {
    const memberId: string = (
      await prisma.user.findUniqueOrThrow({ where: { usernameKey: 'member' } })
    ).id;
    const future: Date = new Date(Date.now() + DAY_MS);

    const unused = await prisma.invite.create({
      data: { codeHash: 'd'.repeat(64), createdById: adminId, expiresAt: future },
    });
    const used = await prisma.invite.create({
      data: {
        codeHash: 'e'.repeat(64),
        createdById: adminId,
        expiresAt: future,
        usedAt: new Date(),
        usedById: memberId,
      },
    });

    const app = newApp();
    const cookie: string = await loginAs(app, 'Admin');

    expect((await send(app, 'DELETE', `/${unused.id}`, cookie)).status).toBe(204);
    expect((await send(app, 'DELETE', `/${used.id}`, cookie)).status).toBe(409);
    expect(
      (await send(app, 'DELETE', '/019a0000-0000-7000-8000-000000000000', cookie)).status,
    ).toBe(404);
  });
});
