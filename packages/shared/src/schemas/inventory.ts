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
