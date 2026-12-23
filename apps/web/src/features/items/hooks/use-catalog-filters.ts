'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import {
  DEFAULT_ITEM_SORT,
  itemSortSchema,
  TItemSort,
} from '@advance-storage/shared/schemas/item-sort';

import { IItemFilters, TItemRarity, TKindFacetFilters } from '../items.types';
import {
  isItemKindGroup,
  isItemRarity,
  ITEM_KIND_GROUPS,
  TItemKindGroup,
} from '../constants/items.constants';

// ============================================ CONSTANTS ============================================

/** The URL parameter name. */
export const CATALOG_PARAMS = {
  search: 'q',
  collection: 'case',
  rarity: 'rarity',
  type: 'type',
  sort: 'sort',
} as const;

/** Shorter searches aren't sent. */
export const SEARCH_MIN_LENGTH: number = 2;

// ============================================ TYPES ============================================

export type TCatalogParam = (typeof CATALOG_PARAMS)[keyof typeof CATALOG_PARAMS];

interface ICatalogFilters {
  // What the API gets
  filters: IItemFilters;
  facetFilters: TKindFacetFilters;
  // Raw URL values, for the inputs.
  search: string;
  collection: string;
  rarity: TItemRarity | '';
  type: TItemKindGroup | '';
  sort: TItemSort;
  // Sets one parameter (or removes it when empty) w/o a server round-trip
  setParam: (name: TCatalogParam, value: string) => void;
  clearAll: () => void;
  // How many filters differ from the plain catalog, for the reset button.
  activeCount: number;
}

// ============================================ HOOK ============================================

export const useCatalogFilters = (): ICatalogFilters => {
  const searchParams = useSearchParams();
  const pathname: string = usePathname();

  const search: string = searchParams.get(CATALOG_PARAMS.search) ?? '';
  const collection: string = searchParams.get(CATALOG_PARAMS.collection) ?? '';
  const rawRarity: string = searchParams.get(CATALOG_PARAMS.rarity) ?? '';
  const rarity: TItemRarity | '' = isItemRarity(rawRarity) ? rawRarity : '';
  const rawType: string = searchParams.get(CATALOG_PARAMS.type) ?? '';
  const type: TItemKindGroup | '' = isItemKindGroup(rawType) ? rawType : '';
  const rawSort: string = searchParams.get(CATALOG_PARAMS.sort) ?? '';
  const sort: TItemSort = itemSortSchema.safeParse(rawSort).data ?? DEFAULT_ITEM_SORT;

  const activeCount: number = [
    search.trim(),
    collection,
    rarity,
    type,
    sort !== DEFAULT_ITEM_SORT ? sort : '',
  ].filter(Boolean).length;

  const query: string = search.trim();

  const facetFilters: TKindFacetFilters = {
    ...(query.length >= SEARCH_MIN_LENGTH ? { q: query } : {}),
    ...(collection ? { collection } : {}),
    ...(rarity ? { rarity } : {}),
  };

  const filters: IItemFilters = {
    ...facetFilters,
    ...(type ? { kind: ITEM_KIND_GROUPS[type] } : {}),
    ...(sort !== DEFAULT_ITEM_SORT ? { sort } : {}),
  };

  const setParam = (name: TCatalogParam, value: string): void => {
    const next = new URLSearchParams(window.location.search);

    if (value) next.set(name, value);
    else next.delete(name);

    const queryString: string = next.toString();

    window.history.replaceState(null, '', queryString ? `${pathname}?${queryString}` : pathname);
  };

  const clearAll = (): void => {
    window.history.replaceState(null, '', pathname);
  };

  return {
    filters,
    facetFilters,
    search,
    collection,
    rarity,
    type,
    sort,
    setParam,
    activeCount,
    clearAll,
  };
};
