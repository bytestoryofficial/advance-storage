import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  TAddInventoryItemsInput,
  TUpdateInventoryItemInput,
} from '@advance-storage/shared/schemas/inventory';

import { apiRouter, request } from '@/lib/api';

import { inventoryQueries } from './inventory.queries';

import {
  restoreInventory,
  snapshotInventory,
  updateInventoryEntries,
  type TInventorySnapshot,
} from './lib/inventory-cache';

// ============================================ TYPES ============================================

interface IUpdateVariables {
  id: string;
  patch: TUpdateInventoryItemInput;
}

/** What `onMutate` hands to `onError`: the state to go back to. */
interface IRollback {
  snapshot: TInventorySnapshot;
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
