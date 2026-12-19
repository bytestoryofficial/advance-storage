import type { InferResponseType } from 'hono/client';

import type { apiRouter } from '@/lib/api';

export type TItemDetails = InferResponseType<(typeof apiRouter.items)[':id']['$get'], 200>;
type TListResponse = InferResponseType<typeof apiRouter.items.$get, 200>;

export type TItemDrop = TItemDetails['drops'][number];
export type TItemKind = TItemDetails['kind'];
export type TItemListEntry = TListResponse['items'][number];
export type TItemRarity = TItemListEntry['rarity'];

// ============================================ FILTERS ============================================

export type TItemsPage = TListResponse;

export interface IItemFilters {
  q?: string;
  kind?: TItemKind;
  rarity?: TItemRarity;
  collection?: string;
}
