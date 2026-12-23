import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query';

import { apiRouter, request } from '@/lib/api';

import { IItemFilters, TItemsPage, TKindFacetFilters } from './items.types';

// ============================================ HELPERS ============================================

/** Filters -> API query parameters. Only what's set is sent. */
const toQuery = (filters: IItemFilters, cursor: string | null = null) => ({
  ...(cursor ? { cursor } : {}),
  ...(filters.q ? { q: filters.q } : {}),
  ...(filters.rarity ? { rarity: filters.rarity } : {}),
  ...(filters.kind?.length ? { kind: filters.kind.join(',') } : {}),
  ...(filters.collection ? { collection: filters.collection } : {}),
  ...(filters.sort ? { sort: filters.sort } : {}),
});

// ============================================ CONSTANTS ============================================

/** Cards in «More from this case», plus one: the current item may be among them. */
export const RELATED_ITEMS_LIMIT: number = 7;

// ============================================ QUERIES ============================================

export const itemQueries = {
  all: ['items'] as const,

  detail: (id: string) => {
    return queryOptions({
      queryKey: [...itemQueries.all, 'detail', id] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.items[':id'].$get({ param: { id } }, { init: { signal } })),
      staleTime: 60_000,
    });
  },

  search: (q: string) => {
    return queryOptions({
      queryKey: [...itemQueries.all, 'search', q] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.items.$get({ query: { q } }, { init: { signal } })),
      enabled: q.length >= 2,
      staleTime: 5 * 60_000,
      placeholderData: keepPreviousData,
    });
  },

  showcase: () => {
    return queryOptions({
      queryKey: [...itemQueries.all, 'showcase'] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.items.showcase.$get(undefined, { init: { signal } })),
      staleTime: 5 * 60_000,
    });
  },

  /** The first items of a case, for the item page's «More from this case» row. */
  related: (collection: string) =>
    queryOptions({
      queryKey: [...itemQueries.all, 'related', collection] as const,
      queryFn: ({ signal }) =>
        request(() =>
          apiRouter.items.$get(
            { query: { collection, limit: String(RELATED_ITEMS_LIMIT) } },
            { init: { signal } },
          ),
        ),
      staleTime: 5 * 60_000,
    }),

  list: (filters: IItemFilters) =>
    infiniteQueryOptions({
      queryKey: [...itemQueries.all, 'list', filters] as const,
      queryFn: ({ pageParam, signal }) =>
        request(() =>
          apiRouter.items.$get({ query: toQuery(filters, pageParam) }, { init: { signal } }),
        ),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage: TItemsPage) => lastPage.nextCursor,
      placeholderData: keepPreviousData,
    }),

  kindCounts: (filters: TKindFacetFilters) =>
    queryOptions({
      queryKey: [...itemQueries.all, 'kinds', filters] as const,
      queryFn: ({ signal }) =>
        request(() =>
          apiRouter.items.kinds.$get({ query: toQuery(filters) }, { init: { signal } }),
        ),
      staleTime: 60_000,
      placeholderData: keepPreviousData,
    }),
};
