import type { ItemKind, ItemRarity, ModelKind, Prisma } from '@advance-storage/db';

export interface IItemListEntry {
  id: string;
  nexoId: string | null;
  nameRu: string | null;
  kind: ItemKind;
  rarity: ItemRarity;
  modelKind: ModelKind;
  animated: boolean;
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
} as const;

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
