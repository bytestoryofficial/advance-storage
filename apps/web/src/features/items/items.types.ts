import type { InferResponseType } from 'hono/client';

import { TItemSort } from '@advance-storage/shared/schemas/item-sort';

import type { apiRouter } from '@/lib/api';
import type enMessages from '../../../messages/en.json';

/** Enchantment ids the messages have a name for. */
export type TEnchantmentKey = keyof (typeof enMessages)['item']['enchantment'];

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
  kind?: readonly TItemKind[];
  rarity?: TItemRarity;
  collection?: string;
  sort?: TItemSort;
}

/**
 * The filters the kind counts are computed with: every filter except `kind` itself,
 * so picking «Оружие» doesn't make the other chips' counts drop to 0.
 */
export type TKindFacetFilters = Omit<IItemFilters, 'kind' | 'sort'>;

/** Items per kind; kinds with no items are absent. Mirrors the API's `IKindCounts['counts']`. */
export type TKindCounts = Partial<Record<TItemKind, number>>;
