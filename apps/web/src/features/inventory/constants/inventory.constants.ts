import type { TInventorySource, TSaleStatus } from '../inventory.types';

// ============================================ SOURCES ============================================

/** Every source the API knows; the Record makes TypeScript demand a label for each one. */
export const SOURCE_LABELS: Readonly<Record<TInventorySource, string>> = {
  case_opening: 'Opened from a case',
  purchase: 'Bought',
  trade: 'Traded',
  gift: 'Gift',
  event: 'Event reward',
  other: 'Other',
};

// `Object.entries` types keys as `string`; this object is ours, so its keys are known
export const SOURCE_OPTIONS = Object.entries(SOURCE_LABELS) as [TInventorySource, string][];

// ============================================ FILTERS ============================================

export const SALE_STATUS_FILTERS: readonly { value: TSaleStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'for_sale', label: 'For sale' },
  { value: 'kept', label: 'Kept' },
];

/** Shortest search text the API accepts. */
export const MIN_SEARCH_LENGTH: number = 2;

/** Narrows a URL value to a known status; anything else means "all". */
export const isSaleStatus = (value: string | null): value is TSaleStatus =>
  SALE_STATUS_FILTERS.some((filter) => filter.value === value);
