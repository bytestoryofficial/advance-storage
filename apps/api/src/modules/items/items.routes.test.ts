import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma, type ItemKind } from '@advance-storage/db';

import { seedCatalog, type ICatalogFixture } from '../../../test/fixtures.js';
import { createMemoryRateLimitStore } from '../../lib/rate-limit.js';
import type { IErrorBody } from '../../lib/http-error.js';
import { resetDb } from '../../../test/reset-db.js';
import { getJson } from '../../../test/http.js';
import { createApp } from '../../create-app.js';

import {
  SHOWCASE_SIZE,
  type IItemDetails,
  type IItemListEntry,
  type IItemsPage,
  type IKindCounts,
  type IShowcase,
} from './items.types.js';

const BASE: string = '/api/v1/items';

const app = createApp({ rateLimitStore: createMemoryRateLimitStore() });

let fixture: ICatalogFixture;

beforeEach(async (): Promise<void> => {
  await resetDb();
  fixture = await seedCatalog();
});

afterAll(async (): Promise<void> => {
  await prisma.$disconnect();
});

/** nexoIds of a page, sorted, so assertions don't depend on id order. */
const nexoIdsOf = (items: IItemListEntry[]): (string | null)[] =>
  items.map((item: IItemListEntry): string | null => item.nexoId).sort();

/**
 * Creates an item inside `winter-case`: the catalog only lists items that drop from a case,
 * so items made for list tests must be in one.
 *
 * @param data - The item's Nexo id, name and kind.
 * @param slotOrder - Must be unique in the edition (the fixture uses 1 and 2).
 */
const createCaseItem = async (
  data: { nexoId: string; nameRu: string; kind: ItemKind },
  slotOrder: number,
) => {
  const edition = await prisma.collectionEdition.findFirstOrThrow({
    where: { collection: { slug: 'winter-case' } },
    select: { id: true },
  });

  return prisma.item.create({
    data: {
      ...data,
      editions: { create: { edition: { connect: { id: edition.id } }, slotOrder } },
    },
  });
};

describe('GET /items', () => {
  it('returns every item and no next page when everything fits', async () => {
    const { status, body } = await getJson<IItemsPage>(`${BASE}?limit=10`);

    expect(status).toBe(200);
    expect(nexoIdsOf(body.items)).toEqual(['axe', 'helmet', 'sword']);
    expect(body.nextCursor).toBeNull();
  });

  it('paginates with a cursor: pages do not overlap and together contain every item', async () => {
    const first = await getJson<IItemsPage>(`${BASE}?limit=2`);
    expect(first.body.items).toHaveLength(2);
    expect(first.body.nextCursor).not.toBeNull();

    const second = await getJson<IItemsPage>(
      `${BASE}?limit=2&cursor=${first.body.nextCursor ?? ''}`,
    );
    expect(second.body.items).toHaveLength(1);
    expect(second.body.nextCursor).toBeNull();

    const all: IItemListEntry[] = [...first.body.items, ...second.body.items];
    expect(nexoIdsOf(all)).toEqual(['axe', 'helmet', 'sword']);
  });

  it('leaves out items that are in no case', async () => {
    await prisma.item.create({ data: { nexoId: 'orphan', nameRu: 'Сирота', kind: 'other' } });

    const { body } = await getJson<IItemsPage>(BASE);
    expect(nexoIdsOf(body.items)).toEqual(['axe', 'helmet', 'sword']);
    expect(body.total).toBe(3);
  });

  it('filters by kind', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?kind=armor`);
    expect(nexoIdsOf(body.items)).toEqual(['helmet']);
  });

  it('filters by collection slug', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?collection=winter-case`);
    expect(nexoIdsOf(body.items)).toEqual(['helmet', 'sword']);
  });

  it('searches by Russian name, case-insensitive', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?q=${encodeURIComponent('меч')}`);
    expect(nexoIdsOf(body.items)).toEqual(['sword']);
  });

  it('searches by alias', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?q=blade`);
    expect(nexoIdsOf(body.items)).toEqual(['sword']);
  });

  it('sends the first alias as `primaryAlias`, the name of legacy items', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?q=blade`);
    expect(body.items[0]?.primaryAlias).toEqual(expect.stringContaining('blade'));
  });

  it('rejects a malformed cursor with 400 and per-field details', async () => {
    const { status, body } = await getJson<IErrorBody>(`${BASE}?cursor=not-a-uuid`);

    expect(status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details?.[0]?.path).toBe('cursor');
  });

  it('finds items by part of the name, case-insensitively', async () => {
    await createCaseItem(
      { nexoId: 'snow_sword', nameRu: 'Меч снежного стража', kind: 'weapon' },
      10,
    );
    await createCaseItem({ nexoId: 'santa_jacket', nameRu: 'Куртка Санты', kind: 'armor' }, 11);

    const response = await app.request(`${BASE}?q=${encodeURIComponent('СНЕЖ')}`);
    const body = (await response.json()) as { items: { nameRu: string | null }[] };

    expect(response.status).toBe(200);
    expect(body.items.map((item) => item.nameRu)).toEqual(['Меч снежного стража']);
  });

  it('finds items by Nexo ID', async () => {
    await createCaseItem(
      { nexoId: 'snow_sword', nameRu: 'Меч снежного стража', kind: 'weapon' },
      10,
    );

    const response = await app.request(`${BASE}?q=SNOW_SW`);
    const body = (await response.json()) as { items: { nexoId: string | null }[] };

    expect(body.items.map((item) => item.nexoId)).toEqual(['snow_sword']);
  });

  it('rejects a search shorter than two characters', async () => {
    const response = await app.request(`${BASE}?q=a`);

    expect(response.status).toBe(400);
  });

  it('filters by several kinds at once', async () => {
    const { body } = await getJson<IItemsPage>(`${BASE}?kind=armor,tool`);
    expect(nexoIdsOf(body.items)).toEqual(['axe', 'helmet']);
  });

  it('rejects an unknown kind with 400', async () => {
    const response = await app.request(`${BASE}?kind=weapon,laser`);
    expect(response.status).toBe(400);
  });
});

describe('GET /items/:id', () => {
  it('returns the item with aliases and drops, chance in percent', async () => {
    const { status, body } = await getJson<IItemDetails>(`${BASE}/${fixture.swordId}`);

    expect(status).toBe(200);
    expect(body.nexoId).toBe('sword');
    expect(body.aliases).toEqual(['blade_cmd']);
    expect(body.drops).toEqual([
      {
        collectionSlug: 'winter-case',
        collectionNameRu: 'Зимний кейс',
        editionNo: 1,
        slotOrder: 1,
        dropChancePercent: 2.5,
      },
    ]);
  });

  it('returns the lore, its coloured lines and the enchantments', async () => {
    const lore = {
      story: 'Клинок из льда.',
      abilities: [{ name: 'Холод', text: 'Замедляет цель.' }],
      effects: [],
      effectsTrigger: null,
      tip: null,
    };
    const loreLines = [
      [
        {
          text: 'Клинок из льда.',
          color: '#AAAAAA',
          bold: false,
          italic: false,
          underlined: false,
          strikethrough: false,
        },
      ],
      [],
    ];
    const enchantments = [{ id: 'sharpness', level: 5 }];

    await prisma.item.update({
      where: { id: fixture.swordId },
      data: { lore, loreLines, enchantments },
    });

    const { body } = await getJson<IItemDetails>(`${BASE}/${fixture.swordId}`);

    expect(body.lore).toEqual(lore);
    expect(body.loreLines).toEqual(loreLines);
    expect(body.enchantments).toEqual(enchantments);
  });

  it('sends null for malformed lore instead of passing it through', async () => {
    await prisma.item.update({
      where: { id: fixture.swordId },
      data: { lore: { story: 42 }, enchantments: [{ id: 'Bad Id', level: 0 }] },
    });

    const { body } = await getJson<IItemDetails>(`${BASE}/${fixture.swordId}`);

    expect(body.lore).toBeNull();
    expect(body.enchantments).toBeNull();
    expect(body.loreLines).toBeNull();
  });

  it('returns null for an unknown drop chance', async () => {
    const { body } = await getJson<IItemDetails>(`${BASE}/${fixture.helmetId}`);
    expect(body.drops[0]?.dropChancePercent).toBeNull();
  });

  it('answers 404 for an id that does not exist', async () => {
    const missingId: string = '019a0000-0000-7000-8000-000000000000';
    const { status, body } = await getJson<IErrorBody>(`${BASE}/${missingId}`);

    expect(status).toBe(404);
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('answers 400 for a malformed id instead of a database error', async () => {
    const { status, body } = await getJson<IErrorBody>(`${BASE}/not-a-uuid`);

    expect(status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /items/showcase', () => {
  it('returns only items with icons, at most SHOWCASE_SIZE, without a session', async () => {
    const { status, body } = await getJson<IShowcase>('/api/v1/items/showcase');

    expect(status).toBe(200);
    expect(body.items.length).toBeLessThanOrEqual(SHOWCASE_SIZE);
    for (const item of body.items) expect(item.iconFile).toEqual(expect.any(String));
  });

  it('is not mistaken for an item id', async () => {
    const res: Response = await createApp().request('/api/v1/items/showcase');

    expect(res.status).not.toBe(400);
  });
});

describe('GET /items/kinds', () => {
  it('counts catalog items per kind', async () => {
    const { body } = await getJson<IKindCounts>(`${BASE}/kinds`);
    expect(body.counts).toEqual({ weapon: 1, armor: 1, tool: 1 });
  });

  it('applies the case filter, and leaves out kinds with no items', async () => {
    const { body } = await getJson<IKindCounts>(`${BASE}/kinds?collection=winter-case`);
    expect(body.counts).toEqual({ weapon: 1, armor: 1 });
  });

  it('is not mistaken for an item id', async () => {
    const response = await app.request(`${BASE}/kinds`);
    expect(response.status).toBe(200);
  });
});
