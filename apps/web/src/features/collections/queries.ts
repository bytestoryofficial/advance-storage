import { queryOptions } from '@tanstack/react-query';

import { apiRouter, request } from '@/lib/api';

import { TCollectionKind } from './collections.types';

/**
 * Keys go from general to specific, so one call can invalidate a whole group:
 * `invalidateQueries({ queryKey: collectionQueries.all })` refreshes every collection query.
 */
export const collectionQueries = {
  all: ['collections'] as const,

  list: (kind?: TCollectionKind) => {
    return queryOptions({
      queryKey: [...collectionQueries.all, 'list', { kind: kind ?? 'all' }] as const,
      queryFn: ({ signal }) =>
        request(() => apiRouter.collections.$get({ query: {} }, { init: { signal } })),
    });
  },

  detail: (slug: string) => {
    return queryOptions({
      queryKey: [...collectionQueries.all, 'detail', slug] as const,
      queryFn: ({ signal }) =>
        request(() =>
          apiRouter.collections[':slug'].$get({ param: { slug } }, { init: { signal } }),
        ),
    });
  },
};
