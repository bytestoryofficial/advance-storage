'use client';

import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { type ChangeEvent, type ReactNode } from 'react';
import { MenuItem, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { type TItemSort } from '@advance-storage/shared/schemas/item-sort';

import { collectionQueries } from '@/features/collections';

import { CASE_MENU_PROPS, CaseCount, CaseOption, FiltersRoot } from './catalog-filters.styles';
import { SearchField } from '@/components/search-field/search-field';
import { SortTabs } from '../sort-tabs/sort-tabs';

// ============================================ CONSTANTS ============================================

/** Labels always sit above the field, as in the design (and placeholders stay visible). */
const LABEL_PROPS = { inputLabel: { shrink: true } } as const;

// ============================================ TYPES ============================================

interface ICatalogFiltersProps {
  // The search in the URL.
  search: string;
  // The case slug in the URL.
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
 * The catalog's search field, case select and order tabs.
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

  // Handlers ----------------------------------------------

  const handleCollectionChange = (event: ChangeEvent<HTMLInputElement>): void =>
    onCollectionChange(event.target.value);

  // Renders ---------------------------------------------------

  const collections = data?.collections ?? [];

  const isKnownCollection: boolean = collections.some((entry) => entry.slug === collection);
  const selectedSlug: string = isKnownCollection ? collection : '';

  const check: ReactNode = <CheckRounded aria-hidden />;

  const caseOptions: ReactNode = collections.map((entry) => (
    <MenuItem key={entry.slug} value={entry.slug}>
      <CaseOption>
        {entry.slug === selectedSlug && check}
        <span>{entry.nameRu ?? entry.slug}</span>
        <CaseCount>{entry.itemCount}</CaseCount>
      </CaseOption>
    </MenuItem>
  ));

  const renderCase = (slug: unknown): ReactNode => {
    const entry = collections.find((item) => item.slug === slug);

    return entry ? (entry.nameRu ?? entry.slug) : t('allCases');
  };

  return (
    <FiltersRoot>
      <SearchField
        label={t('search')}
        placeholder={t('searchPlaceholder')}
        clearLabel={t('clearSearch')}
        value={search}
        onChange={onSearchChange}
      />

      <TextField
        select
        variant="standard"
        label={t('case')}
        value={selectedSlug}
        disabled={!data}
        onChange={handleCollectionChange}
        slotProps={{
          ...LABEL_PROPS,
          select: {
            displayEmpty: true,
            renderValue: renderCase,
            IconComponent: ExpandMoreRounded,
            MenuProps: CASE_MENU_PROPS,
          },
        }}
      >
        <MenuItem value="">
          <CaseOption>
            {selectedSlug === '' && check}
            <span>{t('allCases')}</span>
          </CaseOption>
        </MenuItem>
        {caseOptions}
      </TextField>

      <SortTabs value={sort} onChange={onSortChange} />
    </FiltersRoot>
  );
};
