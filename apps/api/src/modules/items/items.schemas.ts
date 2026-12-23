import { z } from 'zod';

import { DEFAULT_ITEM_SORT, itemSortSchema } from '@advance-storage/shared/schemas/item-sort';
import { ItemKind, ItemRarity } from '@advance-storage/db';

/**
 * One or several item kinds: `?kind=armor,shield,key`.
 * An uknown kind is a 400.
 */
const kindListSchema = z
  .string()
  .trim()
  .min(1)
  .transform((value: string): string[] => [
    ...new Set(value.split(',').map((kind: string) => kind.trim())),
  ])
  .pipe(z.array(z.enum(ItemKind)).min(1));

/** `GET /api/items` query string. Everything arrives as a string, so numbers are coerced.
 * q: case-insensitive search in the Russian name and the nexo id.
 * collections: slug, e.g. `bahamut`.
 * cursor: Id of the last item of the previous page (keyset pagination).
 */
export const listItemsQuerySchema = z.object({
  q: z.string().trim().min(2).max(64).optional(),
  kind: kindListSchema.optional(),
  rarity: z.enum(ItemRarity).optional(),
  collection: z.string().trim().min(1).max(100).optional(),
  sort: itemSortSchema.default(DEFAULT_ITEM_SORT),
  cursor: z.string().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

/**
 * `GET /api/items/kinds`: the sane filters as the list, minus `kind` itself.
 */
export const kindCountsQuerySchema = listItemsQuerySchema.pick({
  q: true,
  rarity: true,
  collection: true,
});

/** `GET /api/items/:id` path parameters. */
export const itemIdParamsSchema = z.object({
  id: z.uuid(),
});

export type IListItemsQuery = z.infer<typeof listItemsQuerySchema>;
export type IKindCountsQuery = z.infer<typeof kindCountsQuerySchema>;
