import { InventorySource } from '@advance-storage/db';
import { z } from 'zod';

const priceSchema = z.number().int().min(0).max(2_147_483_647);

export const listInventoryQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const inventoryIdParamsSchema = z.object({ id: z.uuid() });

export const addInventoryItemsBodySchema = z.object({
  itemId: z.uuid(),
  editionId: z.uuid().optional(),
  source: z.enum(InventorySource).default('other'),
  boughtSapphires: priceSchema.optional(),
  boughtMatix: priceSchema.optional(),
  note: z.string().trim().max(200).optional(),
  quantity: z.number().int().min(1).max(64).default(1),
});

export const updateInventoryItemBodySchema = z
  .object({
    source: z.enum(InventorySource).optional(),
    boughtSapphires: priceSchema.nullable().optional(),
    boughtMatix: priceSchema.nullable().optional(),
    note: z.string().trim().max(200).nullable().optional(),
    forSale: z.boolean().optional(),
    askSapphires: priceSchema.nullable().optional(),
    askMatix: priceSchema.nullable().optional(),
  })
  .refine((body): boolean => Object.keys(body).length > 0, 'Nothing to update');

export type IListInventoryQuery = z.infer<typeof listInventoryQuerySchema>;
export type IAddInventoryItemsBody = z.infer<typeof addInventoryItemsBodySchema>;
export type IUpdateInventoryItemBody = z.infer<typeof updateInventoryItemBodySchema>;
