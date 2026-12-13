import {
  addInventoryItemsBodySchema,
  updateInventoryItemBodySchema,
} from '@advance-storage/shared/schemas/inventory';
import { z } from 'zod';

// Shared with the web forms: one set of rules for both sides
export { addInventoryItemsBodySchema, updateInventoryItemBodySchema };

export const listInventoryQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  /** Free-text search over the item's Russian name and Nexo ID. */
  q: z.string().trim().min(2).max(64).optional(),
  /** `true` = only listed items, `false` = only kept ones; absent = both. */
  forSale: z.stringbool().optional(),
});

export const inventoryIdParamsSchema = z.object({ id: z.uuid() });

export type IListInventoryQuery = z.infer<typeof listInventoryQuerySchema>;
export type IAddInventoryItemsBody = z.infer<typeof addInventoryItemsBodySchema>;
export type IUpdateInventoryItemBody = z.infer<typeof updateInventoryItemBodySchema>;
