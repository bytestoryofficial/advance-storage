import type { TSaleStatus } from '../inventory.types';

// ============================================ FILTERS ============================================

/** The status filters, in tab order. Labels come from the `inventory.status` messages. */
export const SALE_STATUSES: readonly TSaleStatus[] = ['all', 'for_sale', 'kept'];

/** Shortest search text the API accepts. Must match `q`'s `min(2)` in the API's inventory schema. */
export const MIN_SEARCH_LENGTH: number = 2;

/** Narrows a URL value to a known status; anything else means "all". */
export const isSaleStatus = (value: string | null): value is TSaleStatus =>
  SALE_STATUSES.some((status) => status === value);
