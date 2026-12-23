import { ItemRarity } from '@advance-storage/db';
import { z } from 'zod';

import type { TItemSort } from '@advance-storage/shared/schemas/item-sort';

// ============================================ TYPES ============================================

/** The last item of a page: enough to continue in the same order. */
const cursorSchema = z.object({
  sort: z.string(),
  id: z.uuid(),
  rarity: z.enum(ItemRarity).optional(),
});

export type ICursor = z.infer<typeof cursorSchema>;

// ============================================ PUBLIC API ============================================

export const encodeCursor = (cursor: ICursor): string =>
  Buffer.from(JSON.stringify(cursor)).toString('base64url');

/**
 * `null` for a cursor that's broken, made by hand, or from another sort:
 * the route answers 400 rather than return a wrong page.
 */
export const decodeCursor = (raw: string, sort: TItemSort): ICursor | null => {
  try {
    const parsed = cursorSchema.safeParse(
      JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')),
    );

    if (!parsed.success || parsed.data.sort !== sort) return null;

    if (sort === 'rarity' && !parsed.data.rarity) return null;

    return parsed.data;
  } catch {
    return null;
  }
};
