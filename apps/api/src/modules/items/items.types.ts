import type { ItemKind, ItemRarity, ModelKind, Prisma } from '@advance-storage/db';
import type { TNameStyle } from '@advance-storage/shared/schemas/item-name';
import type {
  TItemEnchantment,
  TItemLore,
  TItemLoreLines,
} from '@advance-storage/shared/schemas/item-lore';

export interface IItemListEntry {
  id: string;
  nexoId: string | null;
  nameRu: string | null;
  /** The item's first alias: the only name legacy items have (no `nexoId`, no `nameRu`). */
  primaryAlias: string | null;
  kind: ItemKind;
  rarity: ItemRarity;
  modelKind: ModelKind;
  animated: boolean;
  caseName: string | null;
  moreCases: number;
  asset: { iconFile: string | null } | null;
}

export interface IItemsPage {
  items: IItemListEntry[];
  nextCursor: string | null;
  total: number | null;
}

export interface IItemDrop {
  collectionSlug: string;
  collectionNameRu: string | null;
  editionNo: number;
  slotOrder: number;
  dropChancePercent: number | null;
}

export interface IItemDetails extends IItemListEntry {
  eiId: string | null;
  /** The name with its in-game colours; `null` when the dumps have none or it's malformed. */
  nameStyle: TNameStyle | null;
  /** Story, abilities, effects and tip; `null` when the dumps have none or it's malformed. */
  lore: TItemLore | null;
  /** The lore line by line with its colours, for the in-game tooltip. */
  loreLines: TItemLoreLines | null;
  enchantments: TItemEnchantment[] | null;
  aliases: string[];
  drops: IItemDrop[];
  asset: {
    kind: ModelKind;
    iconFile: string | null;
    modelFile: string | null;
    animated: boolean;
  } | null;
}

export const LIST_SELECT = {
  id: true,
  nexoId: true,
  nameRu: true,
  kind: true,
  rarity: true,
  modelKind: true,
  animated: true,
  asset: { select: { iconFile: true } },
  // One alias is enough for a name; ordered, so it's the same one every time
  aliases: { select: { alias: true }, orderBy: { alias: 'asc' }, take: 1 },
  editions: {
    select: { edition: { select: { collection: { select: { slug: true, nameRu: true } } } } },
    orderBy: [{ edition: { collection: { slug: 'asc' } } }, { edition: { editionNo: 'asc' } }],
    take: 1,
  },
  _count: { select: { editions: true } },
} as const satisfies Prisma.ItemSelect;

// ============================================ SHOWCASE ============================================

/** How many items the guest pages shows */
export const SHOWCASE_SIZE: number = 12;

/** All what a decorative icon needs */
export const SHOWCASE_SELECT = {
  id: true,
  asset: { select: { iconFile: true } },
} as const satisfies Prisma.ItemSelect;

export interface IShowcaseItem {
  id: string;
  iconFile: string;
}

export interface IShowcase {
  items: IShowcaseItem[];
}

// ============================================ KINDS ============================================

/**
 * `GET /api/items/kinds`: how many catalog items match the current filters, per kind.
 * Kinds with no items are absent, not `0`.
 */
export interface IKindCounts {
  counts: Partial<Record<ItemKind, number>>;
}
