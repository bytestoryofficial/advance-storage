import { infiniteQueryOptions } from '@tanstack/react-query';

import { apiRouter, request } from '@/lib/api';

import type { TInventoryPage } from './inventory.types';

export const inventoryQueries = {
  all: ['inventory'] as const,

  list: () =>
    infiniteQueryOptions({
      queryKey: [...inventoryQueries.all, 'list'] as const,
      queryFn: ({ pageParam, signal }) =>
        request(() =>
          apiRouter.inventory.$get(
            { query: pageParam ? { cursor: pageParam } : {} },
            { init: { signal } },
          ),
        ),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage: TInventoryPage) => lastPage.nextCursor,
    }),
};
