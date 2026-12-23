import { z } from 'zod';

/** Catalog sort orders */
export const ITEM_SORTS = ['recommended', 'rarity', 'newest'] as const;

export const itemSortSchema = z.enum(ITEM_SORTS);
export type TItemSort = z.infer<typeof itemSortSchema>;

export const DEFAULT_ITEM_SORT: TItemSort = 'recommended';
