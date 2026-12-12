import type { CollectionKind, EditionStatus, ItemKind } from '@advance-storage/db';

export interface IListCollectionEntry {
  id: string;
  slug: string;
  nameRu: string | null;
  kind: CollectionKind;
  itemCount: number;
}

export interface ICollectionsPage {
  collections: IListCollectionEntry[];
}

export interface ICollectionEdition {
  editionNo: number;
  status: EditionStatus;
  itemCount: number;
}

export interface ICollectionDetails extends IListCollectionEntry {
  editions: ICollectionEdition[];
}

export const COLLECTIONS_SELECT = {
  id: true,
  slug: true,
  nameRu: true,
  kind: true,
} as const;

interface ICollectionItem {
  id: string;
  nexoId: string | null;
  nameRu: string | null;
  kind: ItemKind;
  iconFile: string | null;
}

export interface ICollectionSlot {
  slotOrder: number;
  dropChancePercent: number | null;
  item: ICollectionItem;
}

export interface ICollectionEdition {
  editionNo: number;
  status: EditionStatus;
  itemCount: number;
  slots: ICollectionSlot[];
}
