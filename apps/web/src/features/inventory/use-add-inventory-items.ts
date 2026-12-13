import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { TAddInventoryItemsInput } from '@advance-storage/shared/schemas/inventory';

import { apiRouter, request } from '@/lib/api';

import { inventoryQueries } from './inventory.queries';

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
