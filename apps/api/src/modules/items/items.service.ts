import { Prisma, prisma } from '@advance-storage/db';
import { nameStyleSchema } from '@advance-storage/shared/schemas/item-name';

import { cached, invalidate } from '../../lib/cache.js';
import { bpToPercent } from '../../lib/drop-chance.js';

import {
  LIST_SELECT,
  SHOWCASE_SELECT,
  SHOWCASE_SIZE,
  type IItemDetails,
  type IItemDrop,
  type IItemListEntry,
  type IItemsPage,
  type IKindCounts,
  type IShowcase,
  type IShowcaseItem,
} from './items.types.js';

import type { IKindCountsQuery, IListItemsQuery } from './items.schemas.js';
import { shuffle } from '../../lib/shuffle.js';

// ============================================ CONSTANTS ============================================

/** The catalog changes only on seed or admin edits; writes call `invalidateItems`. */
const CATALOG_TTL_SECONDS: number = 300;

/** Single source of truth for item cache keys; bump `v1` when the item DTO changes shape. */
const itemKeys = {
  detail: (id: string): string => `catalog:item:v7:${id}`,
} as const;

/** One hour: the marquee is decoration, so a fresh mix every hour is plenty. */
const SHOWCASE_TTL_SECONDS: number = 60 * 60;

const SHOWCASE_CACHED_NAME: string = 'items:showcase';

type TItemFilter = Pick<IListItemsQuery, 'q' | 'kind' | 'rarity' | 'collection'>;

// ============================================ HELPERS ============================================

const getMore = (items: IItemListEntry[], hasMore: boolean): string | null =>
  hasMore ? (items.at(-1)?.id ?? null) : null;

// ============================================= FILTER ======================================================

/**
 * The filters shared by a page of results and their total: everything except the cursor.
 * The catalog only lists items that drop from a visible case: items of hidden cases, and
 * pack items a dump replaced, belong to no edition and stay out (still reachable by id).
 *
 * @param query - The validated list query.
 */
const buildFilter = (query: TItemFilter): Prisma.ItemWhereInput => ({
  kind: query.kind ? { in: query.kind } : undefined,
  rarity: query.rarity,
  OR: query.q
    ? [
        { nameRu: { contains: query.q, mode: 'insensitive' } },
        { nexoId: { contains: query.q, mode: 'insensitive' } },
        { aliases: { some: { alias: { contains: query.q, mode: 'insensitive' } } } },
      ]
    : undefined,
  editions: query.collection
    ? { some: { edition: { collection: { slug: query.collection } } } }
    : { some: {} },
});

// ============================================ LOADERS (DATABASE) ============================================

/**
 * One item with its aliases and every case edition it drops from,
 * sorted by collection slug, then edition number.
 *
 * @returns `null` when no item has this id; the route turns that into a 404.
 */
const loadItemById = async (id: string): Promise<IItemDetails | null> => {
  const row = await prisma.item.findUnique({
    where: { id },
    select: {
      ...LIST_SELECT,
      eiId: true,
      nameStyle: true,
      aliases: { select: { alias: true }, orderBy: { alias: 'asc' } },
      editions: {
        orderBy: [{ edition: { collection: { slug: 'asc' } } }, { edition: { editionNo: 'asc' } }],
        select: {
          slotOrder: true,
          dropChanceBp: true,
          edition: {
            select: { editionNo: true, collection: { select: { slug: true, nameRu: true } } },
          },
        },
      },
      asset: { select: { kind: true, iconFile: true, modelFile: true, animated: true } },
    },
  });

  if (!row) return null;

  const { aliases, editions, nameStyle, ...item } = row;

  return {
    ...item,
    // JSON from the database is checked, not trusted: a broken style falls back to the plain name
    nameStyle: nameStyleSchema.safeParse(nameStyle).data ?? null,
    primaryAlias: aliases[0]?.alias ?? null,
    aliases: aliases.map((entry: { alias: string }): string => entry.alias),
    drops: editions.map((entry: (typeof editions)[number]): IItemDrop => ({
      collectionSlug: entry.edition.collection.slug,
      collectionNameRu: entry.edition.collection.nameRu,
      editionNo: entry.edition.editionNo,
      slotOrder: entry.slotOrder,
      dropChancePercent: bpToPercent(entry.dropChanceBp),
    })),
    asset: item.asset,
  };
};

// ============================================ MAPPERS ============================================

type TListRow = Prisma.ItemGetPayload<{ select: typeof LIST_SELECT }>;

/**
 * A list row -> the API shape: the one selected alias becomes `primaryAlias`.
 *
 * @param row - One item as selected with `LIST_SELECT`.
 */
const toListEntry = ({ aliases, ...row }: TListRow): IItemListEntry => ({
  ...row,
  primaryAlias: aliases[0]?.alias ?? null,
});

// ============================================ QUERIES (cached) ============================================

/**
 * Lists catalog items with filters and keyset pagination.
 *
 * Keyset ("cursor") pagination: `WHERE id > :cursor ORDER BY id LIMIT n`.
 * Unlike `OFFSET`, page 50 costs the same as page 1, and rows inserted meanwhile
 * never shift the pages. It works because ids are UUID v7, ordered by creation time.
 * Sorting by another column later would need a composite cursor (`value + id`).
 *
 * Asks for `limit + 1` rows: the extra row only tells whether a next page exists.
 * `q` matches the Russian name, `nexoId` or any alias (case-insensitive).
 */
export const listItems = async (query: IListItemsQuery): Promise<IItemsPage> => {
  const filter: Prisma.ItemWhereInput = buildFilter(query);

  const [rows, total] = await Promise.all([
    prisma.item.findMany({
      where: { ...filter, id: query.cursor ? { gt: query.cursor } : undefined },
      orderBy: { id: 'asc' },
      take: query.limit + 1,
      select: LIST_SELECT,
    }),
    query.cursor ? Promise.resolve(null) : prisma.item.count({ where: filter }),
  ]);

  const hasMore: boolean = rows.length > query.limit;
  const items: IItemListEntry[] = (hasMore ? rows.slice(0, query.limit) : rows).map(toListEntry);

  return { items, nextCursor: getMore(items, hasMore), total };
};

export const countItemsByKind = async (query: IKindCountsQuery): Promise<IKindCounts> => {
  const rows = await prisma.item.groupBy({
    by: ['kind'],
    where: buildFilter(query),
    _count: { _all: true },
  });

  return {
    counts: Object.fromEntries(rows.map((row) => [row.kind, row._count._all])),
  };
};

/**
 * One item with its aliases and drops; cached per id.
 * A missing id (`null`) is not cached.
 */
export const getItemById = (id: string): Promise<IItemDetails | null> => {
  return cached(itemKeys.detail(id), CATALOG_TTL_SECONDS, () => loadItemById(id));
};

/**
 * A random set of items with baked icons for guest pages
 *
 * Cashed for hour, so every visitor in that hour sees the same set
 */
export const getShowcase = (): Promise<IShowcase> => {
  return cached(SHOWCASE_CACHED_NAME, SHOWCASE_TTL_SECONDS, async (): Promise<IShowcase> => {
    const rows = await prisma.item.findMany({
      where: { asset: { iconFile: { not: null } } },
      select: SHOWCASE_SELECT,
    });

    const items: IShowcaseItem[] = shuffle(rows)
      .slice(0, SHOWCASE_SIZE)
      .flatMap((row): IShowcaseItem[] =>
        row.asset?.iconFile ? [{ id: row.id, iconFile: row.asset.iconFile }] : [],
      );

    return { items };
  });
};

// ============================================ INVALIDATION ============================================

/** Drops cached item details after a write (admin edit, seed). */
export const invalidateItems = async (...ids: string[]): Promise<void> => {
  await invalidate(...ids.map(itemKeys.detail));
};
