import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '@advance-storage/db';

import { createMemoryRateLimitStore } from '../../lib/rate-limit.js';

import type { IInventoryItem, IMarketListing, IPage } from './inventory.types.js';

import { seedCatalog, type ICatalogFixture } from '../../../test/fixtures.js';
import { createUser, loginAs } from '../../../test/auth.js';
import { resetDb } from '../../../test/reset-db.js';

import { createApp } from '../../create-app.js';

// ============================================ HELPERS ============================================

const API: string = '/api/v1';

let app: ReturnType<typeof createApp>;
let fixture: ICatalogFixture;
let maks: string;
let vasya: string;

const send = (method: string, path: string, cookie: string, body?: unknown) =>
  app.request(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

/** Adds items through the API as `cookie`'s user; returns them. */
const add = async (cookie: string, body: object): Promise<IInventoryItem[]> => {
  const res: Response = await send('POST', '/inventory', cookie, body);
  return ((await res.json()) as { items: IInventoryItem[] }).items;
};

// ============================================ SETUP ============================================

beforeEach(async (): Promise<void> => {
  await resetDb();
  fixture = await seedCatalog();
  await createUser('Maks_Pro');
  await createUser('Vasya');

  app = createApp({ rateLimitStore: createMemoryRateLimitStore() });
  maks = await loginAs(app, 'Maks_Pro');
  vasya = await loginAs(app, 'Vasya');
});

afterAll(async (): Promise<void> => {
  await prisma.$disconnect();
});

// ============================================ TESTS ============================================

describe('inventory', () => {
  it('answers 401 without a session', async () => {
    const res: Response = await app.request(`${API}/inventory`);
    expect(res.status).toBe(401);
  });

  it('adds several copies at once, each as its own row', async () => {
    const res: Response = await send('POST', '/inventory', maks, {
      itemId: fixture.swordId,
      quantity: 3,
      boughtSapphires: 500,
      boughtMatix: 20,
    });

    expect(res.status).toBe(201);

    const { items } = (await res.json()) as { items: IInventoryItem[] };
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ boughtSapphires: 500, boughtMatix: 20, forSale: false });
    expect(items[0]?.item.nexoId).toBe('sword');
  });

  it('rejects an edition the item does not drop from', async () => {
    const winterEdition = await prisma.collectionEdition.findFirstOrThrow({
      where: { collection: { slug: 'winter-case' } },
    });

    // The axe is only in summer-set
    const res: Response = await send('POST', '/inventory', maks, {
      itemId: fixture.axeId,
      editionId: winterEdition.id,
    });

    expect(res.status).toBe(400);
  });

  it('lists only my own items', async () => {
    await add(maks, { itemId: fixture.swordId });
    await add(vasya, { itemId: fixture.axeId, quantity: 2 });

    const res: Response = await send('GET', '/inventory', maks);
    const page = (await res.json()) as IPage<IInventoryItem>;

    expect(page.items).toHaveLength(1);
    expect(page.items[0]?.item.nexoId).toBe('sword');
  });

  it('lists newest first and pages backwards without overlap', async () => {
    const [first] = await add(maks, { itemId: fixture.swordId });
    const [second] = await add(maks, { itemId: fixture.axeId });
    const [third] = await add(maks, { itemId: fixture.swordId });

    const firstPage = (await (
      await send('GET', '/inventory?limit=2', maks)
    ).json()) as IPage<IInventoryItem>;
    const nextPath: string = `/inventory?limit=2&cursor=${firstPage.nextCursor ?? ''}`;
    const lastPage = (await (await send('GET', nextPath, maks)).json()) as IPage<IInventoryItem>;

    expect(firstPage.items.map((entry: IInventoryItem) => entry.id)).toEqual([
      third?.id,
      second?.id,
    ]);
    expect(lastPage.items.map((entry: IInventoryItem) => entry.id)).toEqual([first?.id]);
    expect(lastPage.nextCursor).toBeNull();
  });

  it('filters by item name or Nexo ID, case-insensitively', async () => {
    await add(maks, { itemId: fixture.swordId });
    await add(maks, { itemId: fixture.axeId });

    const byName = (await (
      await send('GET', `/inventory?q=${encodeURIComponent('МЕЧ')}`, maks)
    ).json()) as IPage<IInventoryItem>;
    const byNexoId = (await (
      await send('GET', '/inventory?q=AXE', maks)
    ).json()) as IPage<IInventoryItem>;

    expect(byName.items.map((entry: IInventoryItem) => entry.item.nexoId)).toEqual(['sword']);
    expect(byNexoId.items.map((entry: IInventoryItem) => entry.item.nexoId)).toEqual(['axe']);
  });

  it('filters by sale status', async () => {
    const [listed] = await add(maks, { itemId: fixture.swordId, quantity: 2 });
    await send('PATCH', `/inventory/${listed?.id ?? ''}`, maks, { forSale: true, askMatix: 5 });

    const forSale = (await (
      await send('GET', '/inventory?forSale=true', maks)
    ).json()) as IPage<IInventoryItem>;
    const kept = (await (
      await send('GET', '/inventory?forSale=false', maks)
    ).json()) as IPage<IInventoryItem>;

    expect(forSale.items.map((entry: IInventoryItem) => entry.id)).toEqual([listed?.id]);
    expect(kept.items).toHaveLength(1);
    expect(kept.items[0]?.forSale).toBe(false);
  });

  it('saves every edited field, not only the sale fields', async () => {
    const [entry] = await add(maks, { itemId: fixture.swordId, boughtSapphires: 100 });

    const res: Response = await send('PATCH', `/inventory/${entry?.id ?? ''}`, maks, {
      source: 'trade',
      boughtSapphires: null,
      boughtMatix: 7,
      note: 'from Vasya',
    });
    const { item } = (await res.json()) as { item: IInventoryItem };

    expect(res.status).toBe(200);
    expect(item).toMatchObject({
      source: 'trade',
      boughtSapphires: null,
      boughtMatix: 7,
      note: 'from Vasya',
    });
  });

  it("answers 404 when editing or deleting someone else's item (IDOR)", async () => {
    const [vasyasItem] = await add(vasya, { itemId: fixture.axeId });
    const id: string = vasyasItem?.id ?? '';

    expect((await send('PATCH', `/inventory/${id}`, maks, { note: 'mine now' })).status).toBe(404);
    expect((await send('DELETE', `/inventory/${id}`, maks)).status).toBe(404);
    expect(await prisma.inventoryItem.count()).toBe(1);
  });

  it('summarizes the inventory: all copies and listed ones, own items only', async () => {
    const [sword] = await add(maks, { itemId: fixture.swordId, quantity: 3 });
    await add(vasya, { itemId: fixture.swordId });
    await send('PATCH', `/inventory/${sword?.id}`, maks, { forSale: true });

    const res: Response = await send('GET', '/inventory/summary', maks);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ total: 3, forSale: 1 });
  });
});

describe('listing on the market', () => {
  it('lists without an asking price (v1), and unlists again', async () => {
    const [item] = await add(maks, { itemId: fixture.swordId });
    const path: string = `/inventory/${item?.id ?? ''}`;

    const listed: Response = await send('PATCH', path, maks, { forSale: true });
    expect(listed.status).toBe(200);
    expect(((await listed.json()) as { item: IInventoryItem }).item).toMatchObject({
      forSale: true,
      askSapphires: null,
      askMatix: null,
    });

    const unlisted: Response = await send('PATCH', path, maks, { forSale: false });
    expect(((await unlisted.json()) as { item: IInventoryItem }).item.forSale).toBe(false);
  });

  it('shows only listed items, with the seller, to every member', async () => {
    const [sword, axe] = await add(maks, { itemId: fixture.swordId, quantity: 2 });
    await send('PATCH', `/inventory/${sword?.id ?? ''}`, maks, {
      forSale: true,
      askSapphires: 900,
      askMatix: 10,
    });

    const res: Response = await send('GET', '/market', vasya);
    const page = (await res.json()) as IPage<IMarketListing>;

    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ askSapphires: 900, askMatix: 10 });
    expect(page.items[0]?.owner.username).toBe('Maks_Pro');
    expect(page.items.some((listing: IMarketListing) => listing.id === axe?.id)).toBe(false);
  });
});
