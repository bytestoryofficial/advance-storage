'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { isItemRarity } from '../constants/items.constants';
import { IItemFilters, TItemRarity } from '../items.types';

// ============================================ CONSTANTS ============================================

/** The URL parameter name. */
export const CATALOG_PARAMS = { search: 'q', collection: 'case', rarity: 'rarity' } as const;

/** Shorter searches aren't sent. */
export const SEARCH_MIN_LENGTH: number = 2;

// ============================================ TYPES ============================================

export type TCatalogParam = (typeof CATALOG_PARAMS)[keyof typeof CATALOG_PARAMS];

interface ICatalogFilters {
  // What the API gets
  filters: IItemFilters;
  // Raw URL values, for the inputs.
  search: string;
  collection: string;
  rarity: TItemRarity | '';
  // Sets one parameter (or removes it when empty) w/o a server round-trip
  setParam: (name: TCatalogParam, value: string) => void;
}

// ============================================ HOOK ============================================

export const useCatalogFilters = (): ICatalogFilters => {
  const searchParams = useSearchParams();
  const pathname: string = usePathname();

  const search: string = searchParams.get(CATALOG_PARAMS.search) ?? '';
  const collection: string = searchParams.get(CATALOG_PARAMS.collection) ?? '';
  const rawRarity: string = searchParams.get(CATALOG_PARAMS.rarity) ?? '';
  const rarity: TItemRarity | '' = isItemRarity(rawRarity) ? rawRarity : '';

  const query: string = search.trim();

  const filters: IItemFilters = {
    ...(query.length >= SEARCH_MIN_LENGTH ? { q: query } : {}),
    ...(collection ? { collection } : {}),
    ...(rarity ? { rarity } : {}),
  };

  const setParam = (name: TCatalogParam, value: string): void => {
    const next = new URLSearchParams(window.location.search);

    if (value) next.set(name, value);
    else next.delete(name);

    const queryString: string = next.toString();

    window.history.replaceState(null, '', queryString ? `${pathname}?${queryString}` : pathname);
  };

  return { filters, search, collection, rarity, setParam };
};
