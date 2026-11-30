import { queryOptions } from '@tanstack/react-query';

import { api, request } from '@/lib/api';

export const collectionQueries = {
  list: () => {
    return queryOptions({
      queryKey: ['collections', 'list'] as const,
      queryFn: ({ signal }) =>
        request(() => api.api.v1.collections.$get({ query: {} }, { init: { signal } })),
    });
  },
};
