import { InventorySource } from '@advance-storage/db';
import {
  addInventoryItemsBodySchema,
  MAX_NOTE_LENGTH,
  priceSchema,
} from '@advance-storage/shared/schemas/inventory';
import { z } from 'zod';

// Shared with the web form: one set of rules for both sides
export { addInventoryItemsBodySchema };

export const listInventoryQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const inventoryIdParamsSchema = z.object({ id: z.uuid() });

export const updateInventoryItemBodySchema = z
  .object({
    source: z.enum(InventorySource).optional(),
    boughtSapphires: priceSchema.nullable().optional(),
    boughtMatix: priceSchema.nullable().optional(),
    note: z.string().trim().max(MAX_NOTE_LENGTH).nullable().optional(),
    forSale: z.boolean().optional(),
    askSapphires: priceSchema.nullable().optional(),
    askMatix: priceSchema.nullable().optional(),
  })
  .refine((body): boolean => Object.keys(body).length > 0, 'Nothing to update');

export type IListInventoryQuery = z.infer<typeof listInventoryQuerySchema>;
export type IAddInventoryItemsBody = z.infer<typeof addInventoryItemsBodySchema>;
export type IUpdateInventoryItemBody = z.infer<typeof updateInventoryItemBodySchema>;
