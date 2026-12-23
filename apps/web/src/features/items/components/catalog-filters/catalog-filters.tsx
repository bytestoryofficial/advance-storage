'use client';

import { type ChangeEvent, type ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { MenuItem, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { type TItemSort } from '@advance-storage/shared/schemas/item-sort';

import { SearchField } from '@/components/search-field/search-field';
import { FiltersRoot } from './catalog-filters.styles';
import { SortTabs } from '../sort-tabs/sort-tabs';

import { collectionQueries } from '@/features/collections';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

// ============================================ CONSTANTS ============================================

/** How long typing must pause before the search is applied. */
const SEARCH_DEBOUNCE_MS: number = 300;

/** Labels always sit above the field, as in the design (and placeholders stay visible). */
const LABEL_PROPS = { inputLabel: { shrink: true } } as const;

// ============================================ TYPES ============================================

interface ICatalogFiltersProps {
  // The search in the URL.
  search: string;
  //  The case slug in the URL.
  collection: string;
  // The sort order in the URL (the default when it's missing).
  sort: TItemSort;
  // Called once typing pauses, with the new search text.
  onSearchChange: (value: string) => void;
  // Called right away when a collection is picked; `''` = all.
  onCollectionChange: (slug: string) => void;
  // Called right away when a sort order is picked.
  onSortChange: (sort: TItemSort) => void;
}

// ============================================ COMPONENT ============================================

/**
 * The catalog's search field, collection select and sort select.
 *
 * The search input keep its own text so typing stays instant and reports it upward
 * only after a pause.
 */
export const CatalogFilters = ({
  search,
  collection,
  sort,
  onSearchChange,
  onCollectionChange,
  onSortChange,
}: ICatalogFiltersProps) => {
  const t = useTranslations('catalog');
  const { data } = useQuery(collectionQueries.list());

  const [text, setText] = useState<string>(search);
  const debouncedText: string = useDebouncedValue(text, SEARCH_DEBOUNCE_MS);

  const [syncedSearch, setSyncedSearch] = useState<string>(search);

  if (search !== syncedSearch) {
    setSyncedSearch(search);
    if (search !== debouncedText) setText(search);
  }

  const reportSearch = useEffectEvent((value: string): void => {
    if (value !== search) onSearchChange(value);
  });

  // Handlers ----------------------------------------------

  const handleCollectionChange = (event: ChangeEvent<HTMLInputElement>) =>
    onCollectionChange(event.target.value);

  useEffect(() => {
    reportSearch(debouncedText);
  }, [debouncedText]);

  // Renders ---------------------------------------------------

  const collections = data?.collections ?? [];

  const isKnownCollection: boolean = collections.some((entry) => entry.slug === collection);

  const caseOptions: ReactNode = collections.map((entry) => (
    <MenuItem key={entry.slug} value={entry.slug}>
      {entry.nameRu ?? entry.slug} ({entry.itemCount})
    </MenuItem>
  ));

  return (
    <FiltersRoot>
      <SearchField
        label={t('search')}
        placeholder={t('searchPlaceholder')}
        value={search}
        onChange={onSearchChange}
      />

      <TextField
        select
        variant="standard"
        label={t('case')}
        value={isKnownCollection ? collection : ''}
        disabled={!data}
        onChange={handleCollectionChange}
        slotProps={{ ...LABEL_PROPS, select: { displayEmpty: true } }}
      >
        <MenuItem value="">{t('allCases')}</MenuItem>
        {caseOptions}
      </TextField>

      <SortTabs value={sort} onChange={onSortChange} />
    </FiltersRoot>
  );
};
