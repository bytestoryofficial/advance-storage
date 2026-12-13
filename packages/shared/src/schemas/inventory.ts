import { z } from 'zod';

/** Must match Prisma's `InventorySource` enum; the API checks this at compile time. */
export const INVENTORY_SOURCES = [
  'case_opening',
  'purchase',
  'trade',
  'gift',
  'event',
  'other',
] as const;

export const inventorySourceSchema = z.enum(INVENTORY_SOURCES);

/** A price in one currency: a whole number that fits Postgres `integer`. */
export const priceSchema = z.number().int().min(0).max(2_147_483_647);

/** Copies added in one request: one in-game stack. */
export const MAX_ADD_QUANTITY: number = 64;

export const MAX_NOTE_LENGTH: number = 200;

/**
 * Adding items to the own inventory. Shared by the API (request validation) and the web
 * form, so both apply exactly the same rules.
 */
export const addInventoryItemsBodySchema = z.object({
  itemId: z.uuid(),
  editionId: z.uuid().optional(),
  source: inventorySourceSchema.default('other'),
  boughtSapphires: priceSchema.optional(),
  boughtMatix: priceSchema.optional(),
  note: z.string().trim().max(MAX_NOTE_LENGTH).optional(),
  quantity: z.number().int().min(1).max(MAX_ADD_QUANTITY).default(1),
});

/** What a client may send: `source` and `quantity` can be left out (defaults apply). */
export type TAddInventoryItemsInput = z.input<typeof addInventoryItemsBodySchema>;

/** What the API works with after validation: defaults filled in. */
export type TAddInventoryItemsBody = z.output<typeof addInventoryItemsBodySchema>;

/**
 * Every field a member can change on their own item, in its stored form
 * (`null` = no value). Forms pick from it; the update body is its partial.
 */
export const inventoryItemFieldsSchema = z.object({
  source: inventorySourceSchema,
  boughtSapphires: priceSchema.nullable(),
  boughtMatix: priceSchema.nullable(),
  note: z.string().trim().max(MAX_NOTE_LENGTH).nullable(),
  forSale: z.boolean(),
  askSapphires: priceSchema.nullable(),
  askMatix: priceSchema.nullable(),
});

/** Editing an item: any subset of its fields, but at least one. */
export const updateInventoryItemBodySchema = inventoryItemFieldsSchema
  .partial()
  .refine((body): boolean => Object.keys(body).length > 0, 'Nothing to update');

export type TUpdateInventoryItemInput = z.input<typeof updateInventoryItemBodySchema>;
