import { z } from 'zod';

import { inventoryItemFieldsSchema } from '@advance-storage/shared/schemas/inventory';

import type { TInventoryItem } from '../inventory.types';

// ============================================ SCHEMA ============================================

/**
 * The asking price. The API refuses a listing without any price; the form checks the same
 * rule first, so the message appears under the field instead of after a round trip.
 */
export const saleFormSchema = inventoryItemFieldsSchema
  .pick({ askSapphires: true, askMatix: true })
  .refine((price): boolean => price.askSapphires !== null || price.askMatix !== null, {
    error: 'Set a price in sapphires, matix or both',
    path: ['askSapphires'],
  });

export type TSaleFormValues = z.infer<typeof saleFormSchema>;

// ============================================ DEFAULTS ============================================

/** Starts from the stored asking price, so "Change price" edits the current one. */
export const saleDefaults = (entry: TInventoryItem): TSaleFormValues => ({
  askSapphires: entry.askSapphires,
  askMatix: entry.askMatix,
});

export const SALE_API_FIELDS = ['askSapphires', 'askMatix'] as const;
