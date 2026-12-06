import type { InferResponseType } from 'hono/client';

import type { api } from '@/lib/api';

type TListResponse = InferResponseType<typeof api.api.v1.collections.$get, 200>;
type TDetailsResponse = InferResponseType<(typeof api.api.v1.collections)[':slug']['$get'], 200>;

export type TCollectionEntry = TListResponse['collections'][number];
export type TCollectionKind = TCollectionEntry['kind'];
export type TCollectionDetails = TDetailsResponse;
export type TCollectionEdition = TDetailsResponse['editions'][number];
export type TCollectionSlot = TCollectionEdition['slots'][number];
