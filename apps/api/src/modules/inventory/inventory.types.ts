import type { Prisma } from '@advance-storage/db';

// ============================================ SELECTS ============================================

export const INVENTORY_SELECT = {
  id: true,
  source: true,
  boughtSapphires: true,
  boughtMatix: true,
  forSale: true,
  askSapphires: true,
  askMatix: true,
  note: true,
  acquiredAt: true,
  item: {
    select: {
      id: true,
      nexoId: true,
      nameRu: true,
      kind: true,
      rarity: true,
      aliases: { select: { alias: true }, orderBy: { alias: 'asc' }, take: 1 },
      asset: { select: { iconFile: true, modelFile: true, kind: true } },
    },
  },
  edition: { select: { editionNo: true, collection: { select: { slug: true, nameRu: true } } } },
} as const satisfies Prisma.InventoryItemSelect;

export const MARKET_SELECT = {
  ...INVENTORY_SELECT,
  owner: { select: { username: true } },
} as const satisfies Prisma.InventoryItemSelect;

// ============================================ TYPES ============================================

export type IInventoryItem = Prisma.InventoryItemGetPayload<{ select: typeof INVENTORY_SELECT }>;
export type IMarketListing = Prisma.InventoryItemGetPayload<{ select: typeof MARKET_SELECT }>;

export interface IPage<T> {
  items: T[];
  nextCursor: string | null;
}

export type TAddResult =
  { ok: true; items: IInventoryItem[] } | { ok: false; reason: 'unknown_item' | 'not_in_edition' };

export type TUpdateResult =
  { ok: true; item: IInventoryItem } | { ok: false; reason: 'not_found' | 'price_required' };

/** How many copies of each item a member owns: `{ [itemId]: count }`. */
export type TOwnedCounts = Record<string, number>;

/** One case's completion for one member. */
export interface ICollectionProgress {
  slug: string;
  nameRu: string | null;
  /** Distinct items of the latest edition the member owns at least one copy of. */
  owned: number;
  /** Items in the latest edition. */
  total: number;
}

/** The member's inventory at a glance */
export interface IInventorySummary {
  total: number;
  forSale: number;
}
