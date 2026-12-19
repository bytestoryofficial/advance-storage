import { Prisma, prisma } from '@advance-storage/db';

import type {
  IAddInventoryItemsBody,
  IListInventoryQuery,
  IUpdateInventoryItemBody,
} from './inventory.schemas.js';

import {
  INVENTORY_SELECT,
  MARKET_SELECT,
  type ICollectionProgress,
  type IInventoryItem,
  type IInventorySummary,
  type IMarketListing,
  type IPage,
  type TAddResult,
  type TOwnedCounts,
  type TUpdateResult,
} from './inventory.types.js';

// ============================================ HELPERS ============================================

const toPage = <T extends { id: string }>(rows: T[], limit: number): IPage<T> => {
  const hasMore: boolean = rows.length > limit;
  const items: T[] = hasMore ? rows.slice(0, limit) : rows;

  return { items, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
};

const isForeignKeyViolation = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003';

// ============================================ QUERIES ============================================

/**
 * The owner's items, newest first. UUIDv7 IDs grow with time,
 * so `desc` + `lt` pages backwards in time.
 */
export const listInventory = async (
  ownerId: string,
  query: IListInventoryQuery,
): Promise<IPage<IInventoryItem>> => {
  const rows: IInventoryItem[] = await prisma.inventoryItem.findMany({
    where: {
      ownerId,
      id: query.cursor ? { lt: query.cursor } : undefined,
      forSale: query.forSale,
      item: query.q
        ? {
            OR: [
              { nameRu: { contains: query.q, mode: 'insensitive' } },
              { nexoId: { contains: query.q, mode: 'insensitive' } },
              { aliases: { some: { alias: { contains: query.q, mode: 'insensitive' } } } },
            ],
          }
        : undefined,
    },
    orderBy: { id: 'desc' },
    take: query.limit + 1,
    select: INVENTORY_SELECT,
  });

  return toPage(rows, query.limit);
};

/** Every listed item in the clan, newest first. Served by the partial index `WHERE for_sale`. */
export const listMarket = async (query: IListInventoryQuery): Promise<IPage<IMarketListing>> => {
  const rows: IMarketListing[] = await prisma.inventoryItem.findMany({
    where: { forSale: true, id: query.cursor ? { lt: query.cursor } : undefined },
    orderBy: { id: 'desc' },
    take: query.limit + 1,
    select: MARKET_SELECT,
  });

  return toPage(rows, query.limit);
};

// ============================================ COMMANDS ============================================

/**
 * Adds `quantity` identical copies of an item to the owner's inventory.
 *
 * Checks first that the item exists and, if an edition is given, that the item
 * actually drops from it.
 */
export const addInventoryItems = async (
  ownerId: string,
  input: IAddInventoryItemsBody,
): Promise<TAddResult> => {
  const item = await prisma.item.findUnique({ where: { id: input.itemId }, select: { id: true } });

  if (!item) return { ok: false, reason: 'unknown_item' };

  if (input.editionId) {
    const slot = await prisma.editionItem.findUnique({
      where: { editionId_itemId: { editionId: input.editionId, itemId: input.itemId } },
      select: { editionId: true },
    });

    if (!slot) return { ok: false, reason: 'not_in_edition' };
  }

  const { quantity, ...fields } = input;

  try {
    const items: IInventoryItem[] = await prisma.inventoryItem.createManyAndReturn({
      data: Array.from({ length: quantity }, () => ({ ...fields, ownerId })),
      select: INVENTORY_SELECT,
    });

    return { ok: true, items };
  } catch (error: unknown) {
    // If the item was deleted between the check above and this insert.
    if (isForeignKeyViolation(error)) return { ok: false, reason: 'unknown_item' };
    throw error;
  }
};

/**
 * Updates one of the owner's items.
 *
 * Reads the current row first to check the merged result: `{ forSale: true }` alone is
 * fine if an asking price is already stored, and an error if it isn't.
 * Filtering by `{ id, ownerId }`.
 */
export const updateInventoryItem = async (
  ownerId: string,
  id: string,
  patch: IUpdateInventoryItemBody,
): Promise<TUpdateResult> => {
  const current = await prisma.inventoryItem.findFirst({
    where: { id, ownerId },
    select: { forSale: true, askSapphires: true, askMatix: true },
  });

  if (!current) return { ok: false, reason: 'not_found' };

  const forSale: boolean = patch.forSale ?? current.forSale;
  const askSapphires: number | null =
    patch.askSapphires === undefined ? current.askSapphires : patch.askSapphires;
  const askMatix: number | null = patch.askMatix === undefined ? current.askMatix : patch.askMatix;

  if (forSale && askSapphires === null && askMatix === null)
    return { ok: false, reason: 'price_required' };

  const [item] = await prisma.inventoryItem.updateManyAndReturn({
    where: { id, ownerId },
    // Every field of the patch; Prisma skips the `undefined` ones
    data: patch,
    select: INVENTORY_SELECT,
  });

  if (!item) return { ok: false, reason: 'not_found' };

  return { ok: true, item };
};

/** Deletes one of the owner's items; `false` if it doesn't exist or belongs to someone else. */
export const deleteInventoryItem = async (ownerId: string, id: string): Promise<boolean> => {
  const { count } = await prisma.inventoryItem.deleteMany({ where: { id, ownerId } });

  return count === 1;
};

/**
 * Copies owned per item, for one member. One grouped query over their rows (`ownerId` is
 * indexed), so it costs the same however big the catalog is.
 *
 * @param ownerId - The member.
 */
export const getOwnedCounts = async (ownerId: string): Promise<TOwnedCounts> => {
  const groups = await prisma.inventoryItem.groupBy({
    by: ['itemId'],
    where: { ownerId },
    _count: { _all: true },
  });

  return Object.fromEntries(groups.map((group) => [group.itemId, group._count._all]));
};

/**
 * Per case: how many of its latest edition's items the member owns (copies count once).
 * One query, done by Postgres:
 * - `latest`: each collection's newest edition (`DISTINCT ON` keeps the first row per
 *   collection, and the `ORDER BY` makes that the highest `edition_no`)
 * - `owned`: the member's distinct item ids
 * - the join counts every edition item, and the `LEFT JOIN` counts only the owned ones
 *
 * @param ownerId - The member.
 */
export const getCollectionProgress = (ownerId: string): Promise<ICollectionProgress[]> => {
  return prisma.$queryRaw<ICollectionProgress[]>`
    WITH latest AS (
      SELECT DISTINCT ON (e.collection_id) e.id, e.collection_id
      FROM collection_edition e
      ORDER BY e.collection_id, e.edition_no DESC
    ),
    owned AS (
      SELECT DISTINCT item_id
      FROM inventory_item
      WHERE owner_id = ${ownerId}::uuid
    )
    SELECT
      c.slug,
      c.name_ru AS "nameRu",
      COUNT(o.item_id)::int AS owned,
      COUNT(*)::int AS total
    FROM latest l
    JOIN collection c ON c.id = l.collection_id
    JOIN edition_item ei ON ei.edition_id = l.id
    LEFT JOIN owned o ON o.item_id = ei.item_id
    GROUP BY c.id, c.slug, c.name_ru
    ORDER BY c.slug
  `;
};

/**
 * How many copies a member owns in total, and how many of them are listed for sale.
 * One aggregate row (`count(*) FILTER (…)`): always exactly one row, zeros included.
 *
 * @param ownerId - The member.
 */
export const getInventorySummary = async (ownerId: string): Promise<IInventorySummary> => {
  const [row] = await prisma.$queryRaw<[{ total: bigint; for_sale: bigint }]>`
    SELECT count(*)                         AS total,
           count(*) FILTER (WHERE for_sale) AS for_sale
    FROM "inventory_item"
    WHERE "owner_id" = ${ownerId}::uuid
  `;
  return { total: Number(row.total), forSale: Number(row.for_sale) };
};
