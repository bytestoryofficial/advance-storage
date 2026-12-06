import { queryOptions } from '@tanstack/react-query';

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
};
