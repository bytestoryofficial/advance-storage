import type { TInventorySource } from '../inventory.types';

/** Every source the API knows; the Record makes TypeScript demand a label for each one. */
export const SOURCE_LABELS: Readonly<Record<TInventorySource, string>> = {
  case_opening: 'Opened from a case',
  purchase: 'Bought',
  trade: 'Traded',
  gift: 'Gift',
  event: 'Event reward',
  other: 'Other',
};
