import { ItemRarity, Prisma, prisma } from '@advance-storage/db';
import { nameStyleSchema } from '@advance-storage/shared/schemas/item-name';
import {
  itemEnchantmentsSchema,
  itemLoreLinesSchema,
  itemLoreSchema,
} from '@advance-storage/shared/schemas/item-lore';
import type { TItemSort } from '@advance-storage/shared/schemas/item-sort';

import { cached, invalidate } from '../../lib/cache.js';
import { bpToPercent } from '../../lib/drop-chance.js';
import { shuffle } from '../../lib/shuffle.js';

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
import { encodeCursor, type ICursor } from './item.cursor.js';

// ============================================ CONSTANTS ============================================

/** The catalog changes only on seed or admin edits; writes call `invalidateItems`. */
const CATALOG_TTL_SECONDS: number = 300;

/** Single source of truth for item cache keys; bump `v1` when the item DTO changes shape. */
const itemKeys = {
  detail: (id: string): string => `catalog:item:v8:${id}`,
} as const;

/** One hour: the marquee is decoration, so a fresh mix every hour is plenty. */
const SHOWCASE_TTL_SECONDS: number = 60 * 60;

const SHOWCASE_CACHED_NAME: string = 'items:showcase';

type TItemFilter = Pick<IListItemsQuery, 'q' | 'kind' | 'rarity' | 'collection'>;

// ============================================ SORTING ============================================

/** Lowest to highest, as declared in the enum; Postgres sorts the enum in this order too. */
const RARITY_ORDER: readonly ItemRarity[] = Object.values(ItemRarity);

/**
 * Every order ends with `id`, so it's total: no two rows tie, and no item can land
 * on two pages or fall between them.
 */
const ORDER_BY: Readonly<Record<TItemSort, Prisma.ItemOrderByWithRelationInput[]>> = {
  // The seed's order, case by case: ids are UUID v7, ordered by creation time
  recommended: [{ id: 'asc' }],
  newest: [{ id: 'desc' }],
  rarity: [{ rarity: 'desc' }, { id: 'asc' }],
};

/**
 * Rows that come after the cursor in the same order as `ORDER_BY`.
 * Prisma can't compare enums with `lt`, so "a lower rarity" is `in` the tiers below it.
 *
 * @param cursor - The last item of the previous page, already checked by `decodeCursor`.
 */
const afterCursor = (cursor: ICursor): Prisma.ItemWhereInput => {
  if (cursor.sort === 'newest') return { id: { lt: cursor.id } };
  if (cursor.sort !== 'rarity' || !cursor.rarity) return { id: { gt: cursor.id } };

  const below: ItemRarity[] = RARITY_ORDER.slice(0, RARITY_ORDER.indexOf(cursor.rarity));

  return {
    OR: [{ rarity: { in: below } }, { rarity: cursor.rarity, id: { gt: cursor.id } }],
  };
};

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
      lore: true,
      loreLines: true,
      enchantments: true,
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

  const { aliases, editions, nameStyle, lore, loreLines, enchantments, _count, ...item } = row;
  const first = editions[0]?.edition.collection;

  return {
    ...item,
    // JSON from the database is checked, not trusted: a broken style falls back to the plain name
    nameStyle: nameStyleSchema.safeParse(nameStyle).data ?? null,
    lore: itemLoreSchema.safeParse(lore).data ?? null,
    loreLines: itemLoreLinesSchema.safeParse(loreLines).data ?? null,
    enchantments: itemEnchantmentsSchema.safeParse(enchantments).data ?? null,
    primaryAlias: aliases[0]?.alias ?? null,
    aliases: aliases.map((entry: { alias: string }): string => entry.alias),
    caseName: first ? (first.nameRu ?? first.slug) : null,
    moreCases: Math.max(0, _count.editions - 1),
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
const toListEntry = ({ aliases, editions, _count, ...row }: TListRow): IItemListEntry => {
  const collection = editions[0]?.edition.collection;

  return {
    ...row,
    primaryAlias: aliases[0]?.alias ?? null,
    caseName: collection ? (collection.nameRu ?? collection.slug) : null,
    moreCases: Math.max(0, _count.editions - 1),
  };
};

// ============================================ QUERIES (cached) ============================================

/**
 * Lists catalog items with filters, a sort order and keyset pagination.
 *
 * Keyset ("cursor") pagination: the next page is "rows after the last one, in this order",
 * not `OFFSET`. Page 50 costs the same as page 1, and rows added meanwhile never shift
 * the pages. The cursor holds the sort value and the id of the last row (see `items.cursor.ts`).
 *
 * Asks for `limit + 1` rows: the extra row only tells whether a next page exists.
 * `q` matches the Russian name, `nexoId` or any alias (case-insensitive).
 *
 * @param query - The validated list query.
 * @param cursor - The decoded cursor, or `null` for the first page.
 */
export const listItems = async (query: IListItemsQuery): Promise<IItemsPage> => {
  const filter: Prisma.ItemWhereInput = buildFilter(query);
  const { cursor } = query;

  const [rows, total] = await Promise.all([
    prisma.item.findMany({
      // AND, not a spread: the filter's own OR (the search) must not be overwritten
      where: cursor ? { AND: [filter, afterCursor(cursor)] } : filter,
      orderBy: ORDER_BY[query.sort],
      take: query.limit + 1,
      select: LIST_SELECT,
    }),
    cursor ? Promise.resolve(null) : prisma.item.count({ where: filter }),
  ]);

  const hasMore: boolean = rows.length > query.limit;
  const items: IItemListEntry[] = (hasMore ? rows.slice(0, query.limit) : rows).map(toListEntry);
  const last: IItemListEntry | undefined = items.at(-1);

  const nextCursor: string | null =
    hasMore && last ? encodeCursor({ sort: query.sort, id: last.id, rarity: last.rarity }) : null;

  return { items, nextCursor, total };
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
