import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';

import { inventoryQueries } from '../inventory.queries';

import type { TInventoryItem, TInventoryPage } from '../inventory.types';

// ============================================ TYPES ============================================

type TInventoryCache = InfiniteData<TInventoryPage, string | null>;

/** Every cached inventory list (one per filter combination), as it was before a change. */
export type TInventorySnapshot = [QueryKey, TInventoryCache | undefined][];

// ============================================ HELPERS ============================================

/**
 * Optimistic updates: change what's on screen before the server answers, and put it back
 * if the server refuses. These helpers work on every cached inventory **list** at once:
 * only `inventoryQueries.lists`, because owned / progress / summary aren't paged.
 */

/** Saves the current state of every inventory list, for a rollback. */
export const snapshotInventory = (queryClient: QueryClient): TInventorySnapshot =>
  queryClient.getQueriesData<TInventoryCache>({ queryKey: inventoryQueries.lists });

/** Restores a snapshot taken by `snapshotInventory`. */
export const restoreInventory = (queryClient: QueryClient, snapshot: TInventorySnapshot): void => {
  for (const [queryKey, data] of snapshot) queryClient.setQueryData(queryKey, data);
};

/** Rewrites the entries of every loaded page of every inventory list. */
export const updateInventoryEntries = (
  queryClient: QueryClient,
  update: (entries: TInventoryItem[]) => TInventoryItem[],
): void => {
  queryClient.setQueriesData<TInventoryCache>({ queryKey: inventoryQueries.lists }, (data) =>
    data
      ? { ...data, pages: data.pages.map((page) => ({ ...page, items: update(page.items) })) }
      : data,
  );
};
