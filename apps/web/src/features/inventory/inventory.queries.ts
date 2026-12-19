import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query';

import { apiRouter, request } from '@/lib/api';

import type { IInventoryFilters, TInventoryPage } from './inventory.types';

// ============================================ KEYS ============================================

const INVENTORY_KEY = ['inventory'] as const;

/** Every paged list (one per filter combination), but not owned / progress / summary. */
const LISTS_KEY = [...INVENTORY_KEY, 'list'] as const;

// ============================================ HELPERS ============================================

/** Filters -> API query parameters. Only what's set is sent; query values are strings. */
const toQuery = (filters: IInventoryFilters, cursor: string | null) => ({
  ...(cursor ? { cursor } : {}),
  ...(filters.q ? { q: filters.q } : {}),
  ...(filters.status === 'all' ? {} : { forSale: String(filters.status === 'for_sale') }),
});

// ============================================ QUERIES ============================================

export const inventoryQueries = {
  /** Everything about the inventory: invalidate it after any change. */
  all: INVENTORY_KEY,
  /** Only the paged lists: what optimistic updates rewrite. */
  lists: LISTS_KEY,

  /**
   * The member's own items, newest first, page by page. Each filter combination is its own
   * cache entry, and `invalidateQueries({ queryKey: inventoryQueries.all })` refreshes them all.
   */
  list: (filters: IInventoryFilters) =>
    infiniteQueryOptions({
      queryKey: [...LISTS_KEY, filters] as const,
      queryFn: ({ pageParam, signal }) =>
        request(() =>
          apiRouter.inventory.$get({ query: toQuery(filters, pageParam) }, { init: { signal } }),
        ),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage: TInventoryPage) => lastPage.nextCursor,
      // A new filter is a new cache entry: show the previous cards (dimmed) instead of skeletons
      placeholderData: keepPreviousData,
    }),

  /** Total and listed copies, independent of search and tab. */
  summary: () =>
    queryOptions({
      queryKey: [...inventoryQueries.all, 'summary'] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.inventory.summary.$get(undefined, { init: { signal } })),
    }),

  /**
   * Copies owned per item: drives the catalog's owned badges.
   */
  owned: () =>
    queryOptions({
      queryKey: [...inventoryQueries.all, 'owned'] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.inventory.owned.$get(undefined, { init: { signal } })),
      select: (data) => data.owned,
    }),

  /**
   * Completion per case. Under `all`, so a quick add refreshes it with everything else.
   */
  progress: () =>
    queryOptions({
      queryKey: [...inventoryQueries.all, 'progress'] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.inventory.progress.$get(undefined, { init: { signal } })),
      select: (data) => data.collections,
    }),
};
