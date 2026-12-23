import { z } from 'zod';

import { DEFAULT_ITEM_SORT, itemSortSchema } from '@advance-storage/shared/schemas/item-sort';
import { ItemKind, ItemRarity } from '@advance-storage/db';

import { decodeCursor, type ICursor } from './item.cursor.js';

// ============================================ PARTS ============================================

/**
 * One or several item kinds: `?kind=armor,shield,key`.
 * An unknown kind is a 400.
 */
const kindListSchema = z
  .string()
  .trim()
  .min(1)
  .transform((value: string): string[] => [
    ...new Set(value.split(',').map((kind: string) => kind.trim())),
  ])
  .pipe(z.array(z.enum(ItemKind)).min(1));

/**
 * `GET /api/items` query string, before the cursor is decoded.
 *
 * - q: case-insensitive search in the Russian name, the nexo id and aliases.
 * - collection: slug, e.g. `bahamut`.
 * - sort: `recommended` (default), `rarity` or `newest`.
 * - cursor: opaque, the previous page's `nextCursor` (sort value + id of its last item).
 */
const listItemsBaseSchema = z.object({
  q: z.string().trim().min(2).max(64).optional(),
  kind: kindListSchema.optional(),
  rarity: z.enum(ItemRarity).optional(),
  collection: z.string().trim().min(1).max(100).optional(),
  sort: itemSortSchema.default(DEFAULT_ITEM_SORT),
  cursor: z.string().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

// ============================================ SCHEMAS ============================================

/**
 * The list query with its cursor decoded (`null` on the first page).
 * A broken cursor, or one made for another sort, is a validation issue on `cursor`,
 * so the client gets the same `VALIDATION_ERROR` shape as for any other bad parameter.
 */
export const listItemsQuerySchema = listItemsBaseSchema.transform((query, context) => {
  if (!query.cursor) return { ...query, cursor: null };

  const cursor: ICursor | null = decodeCursor(query.cursor, query.sort);

  if (!cursor) {
    context.addIssue({ code: 'custom', path: ['cursor'], message: 'Invalid cursor' });
    return z.NEVER;
  }

  return { ...query, cursor };
});

/** `GET /api/items/kinds`: the same filters as the list, minus `kind` itself. */
export const kindCountsQuerySchema = listItemsBaseSchema.pick({
  q: true,
  rarity: true,
  collection: true,
});

/** `GET /api/items/:id` path parameters. */
export const itemIdParamsSchema = z.object({
  id: z.uuid(),
});

// ============================================ TYPES ============================================

/** After validation: `cursor` is decoded (`ICursor | null`), `sort` and `limit` have defaults. */
export type IListItemsQuery = z.infer<typeof listItemsQuerySchema>;
export type IKindCountsQuery = z.infer<typeof kindCountsQuerySchema>;
