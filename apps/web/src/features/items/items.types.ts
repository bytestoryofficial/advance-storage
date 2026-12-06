import type { InferResponseType } from 'hono/client';

import type { apiRouter } from '@/lib/api';

export type TItemDetails = InferResponseType<(typeof apiRouter.items)[':id']['$get'], 200>;
export type TItemDrop = TItemDetails['drops'][number];
export type TItemKind = TItemDetails['kind'];
