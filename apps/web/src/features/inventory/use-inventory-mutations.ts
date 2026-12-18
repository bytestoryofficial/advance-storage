import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  TAddInventoryItemsInput,
  TUpdateInventoryItemInput,
} from '@advance-storage/shared/schemas/inventory';

import { apiRouter, request } from '@/lib/api';

import { inventoryQueries } from './inventory.queries';

import { TOwnedCounts } from './inventory.types';

import {
  restoreInventory,
  snapshotInventory,
  updateInventoryEntries,
  type TInventorySnapshot,
} from './lib/inventory-cache';

// ============================================ TYPES ============================================

/** Shared by every quick add, so they can tell how many are still running. */
const QUICK_ADD_KEY = ['inventory', 'quick-add'] as const;

interface IUpdateVariables {
  id: string;
  patch: TUpdateInventoryItemInput;
}

/** What `onMutate` hands to `onError`: the state to go back to. */
interface IRollback {
  snapshot: TInventorySnapshot;
}

/** What `onMutate` hands to `onError`: the counts to go back to. */
interface IOwnedRollback {
  previous: { owned: TOwnedCounts } | undefined;
}

// ============================================ ADD ============================================

/**
 * Adds `quantity` copies of an item, then refreshes every inventory query.
 *
 * `onSuccess` returns the invalidation promise, so the mutation stays pending until the
 * list has been refetched: the dialog closes only once the new rows are already visible.
 */
export const useAddInventoryItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: TAddInventoryItemsInput) =>
      request(() => apiRouter.inventory.$post({ json: body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: inventoryQueries.all }),
  });
};

// ============================================ UPDATE ============================================

/**
 * Changes one item, optimistically: the new values show at once, and are rolled back if the
 * server refuses (e.g. listing without a price). Afterwards the lists are refetched anyway,
 * so filtered views (e.g. "For sale") gain or lose the item correctly.
 */
export const useUpdateInventoryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patch }: IUpdateVariables) =>
      request(() => apiRouter.inventory[':id'].$patch({ param: { id }, json: patch })),

    onMutate: async ({ id, patch }: IUpdateVariables): Promise<IRollback> => {
      // A refetch already in flight would overwrite the optimistic values with old data
      await queryClient.cancelQueries({ queryKey: inventoryQueries.all });

      const snapshot: TInventorySnapshot = snapshotInventory(queryClient);

      // Patches never carry `undefined` keys, so a spread only changes the sent fields
      updateInventoryEntries(queryClient, (entries) =>
        entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
      );

      return { snapshot };
    },

    onError: (_error: unknown, _variables: IUpdateVariables, rollback: IRollback | undefined) => {
      if (rollback) restoreInventory(queryClient, rollback.snapshot);
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: inventoryQueries.all }),
  });
};

// ============================================ DELETE ============================================

/** Deletes one item, optimistically: the row disappears at once and comes back on failure. */
export const useDeleteInventoryItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      request(() => apiRouter.inventory[':id'].$delete({ param: { id } })),

    onMutate: async (id: string): Promise<IRollback> => {
      await queryClient.cancelQueries({ queryKey: inventoryQueries.all });

      const snapshot: TInventorySnapshot = snapshotInventory(queryClient);

      updateInventoryEntries(queryClient, (entries) => entries.filter((entry) => entry.id !== id));

      return { snapshot };
    },

    onError: (_error: unknown, _id: string, rollback: IRollback | undefined) => {
      if (rollback) restoreInventory(queryClient, rollback.snapshot);
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: inventoryQueries.all }),
  });
};

// ============================================ QUICK ADD ============================================

/**
 * One copy of an item, added from the catalog. The owned badge changes before the request
 * finishes (optimistic) and goes back if it fails.
 *
 * Fast repeated clicks: the cache is refetched only when the *last* quick add settles.
 * Refetching after each one would briefly show a count without the adds still in flight.
 */
export const useQuickAdd = () => {
  const queryClient = useQueryClient();
  const ownedKey = inventoryQueries.owned().queryKey;

  return useMutation({
    mutationKey: QUICK_ADD_KEY,
    mutationFn: (itemId: string) => request(() => apiRouter.inventory.$post({ json: { itemId } })),

    onMutate: async (itemId: string): Promise<IOwnedRollback> => {
      await queryClient.cancelQueries({ queryKey: ownedKey });

      const previous = queryClient.getQueryData<{ owned: TOwnedCounts }>(ownedKey);

      queryClient.setQueryData<{ owned: TOwnedCounts }>(ownedKey, (data) => ({
        owned: { ...data?.owned, [itemId]: (data?.owned[itemId] ?? 0) + 1 },
      }));

      return { previous };
    },

    onError: (_error, _itemId, context) => {
      queryClient.setQueryData(ownedKey, context?.previous);
    },

    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: QUICK_ADD_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: inventoryQueries.all });
      }
    },
  });
};
