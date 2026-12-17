import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { apiRouter, request } from '@/lib/api';

export const itemQueries = {
  all: ['items'] as const,

  detail: (id: string) => {
    return queryOptions({
      queryKey: [...itemQueries.all, 'detail', id] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.items[':id'].$get({ param: { id } }, { init: { signal } })),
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
};
