import type { InferResponseType } from 'hono/client';

import type { apiRouter } from '@/lib/api';

type TListResponse = InferResponseType<typeof apiRouter.inventory.$get, 200>;

export type TInventoryPage = TListResponse;
export type TInventoryItem = TListResponse['items'][number];
export type TInventorySource = TInventoryItem['source'];
