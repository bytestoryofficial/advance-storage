import { z } from 'zod';

import { addInventoryItemsBodySchema } from '@advance-storage/shared/schemas/inventory';

// ============================================ SCHEMA ============================================

/** The API's own rules, with a message written for people where the default would be technical. */
export const addItemFormSchema = addInventoryItemsBodySchema.extend({
  itemId: z.uuid({ error: 'Choose an item' }),
});

// ============================================ TYPES ============================================

/** What the fields hold: optional prices are `undefined` while empty. */
export type TAddItemFormInput = z.input<typeof addItemFormSchema>;

/** What a valid form submits: defaults filled in. */
export type TAddItemFormValues = z.output<typeof addItemFormSchema>;

// ============================================ DEFAULTS ============================================

/** `itemId: ''` = nothing picked yet; it fails validation with "Choose an item". */
export const ADD_ITEM_DEFAULTS: TAddItemFormInput = {
  itemId: '',
  source: 'case_opening',
  quantity: 1,
};

/** Fields the API can report validation errors for, mapped onto the form by `applyFieldErrors`. */
export const ADD_ITEM_API_FIELDS = [
  'itemId',
  'source',
  'quantity',
  'boughtSapphires',
  'boughtMatix',
  'note',
] as const;
