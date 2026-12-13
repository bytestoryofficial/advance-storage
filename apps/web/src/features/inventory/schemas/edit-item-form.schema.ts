import type { z } from 'zod';

import { inventoryItemFieldsSchema } from '@advance-storage/shared/schemas/inventory';

import type { TInventoryItem } from '../inventory.types';

// ============================================ SCHEMA ============================================

/** The fields the edit dialog changes, with the API's own rules. `null` = cleared. */
export const editItemFormSchema = inventoryItemFieldsSchema.pick({
  source: true,
  boughtSapphires: true,
  boughtMatix: true,
  note: true,
});

export type TEditItemFormValues = z.infer<typeof editItemFormSchema>;

// ============================================ DEFAULTS ============================================

/** The form starts with the item's current values. */
export const editItemDefaults = (entry: TInventoryItem): TEditItemFormValues => ({
  source: entry.source,
  boughtSapphires: entry.boughtSapphires,
  boughtMatix: entry.boughtMatix,
  note: entry.note,
});

export const EDIT_ITEM_API_FIELDS = ['source', 'boughtSapphires', 'boughtMatix', 'note'] as const;
