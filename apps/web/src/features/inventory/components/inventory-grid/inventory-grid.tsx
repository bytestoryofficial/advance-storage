'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import { useInfiniteSentinel } from '@/hooks/use-infinite-sentinel';

import { ErrorState } from '@/components/error-state/error-state';
import { EntranceGridItem } from '@/components/card-grid/entrance-grid-item';
import {
  GridList,
  MoreError,
  Sentinel,
  SkeletonCard,
  StateBox,
  StateHint,
  StateTitle,
} from '@/components/card-grid/card-grid.styles';

import { inventoryQueries } from '../../inventory.queries';
import type { IInventoryFilters, TInventoryItem, TInventoryPage } from '../../inventory.types';
import { InventoryCard } from '../inventory-card/inventory-card';

// ============================================ CONSTANTS ============================================

/** Placeholders while the first page loads: about two rows on a desktop. */
const FIRST_PAGE_SKELETONS: number = 12;

/** Placeholders at the end while the next page loads: one row. */
const NEXT_PAGE_SKELETONS: number = 6;

/** The page's entrance order: title 0–3, toolbar 4, so the first cards start at 5. */
const FIRST_CARD_SLOT: number = 5;

// ============================================ HELPERS ============================================

/**
 * Placeholder cells, each with a stable key.
 *
 * @param count - How many.
 * @param prefix - Keeps keys unique when two groups render at once.
 */
const renderSkeletons = (count: number, prefix: string) =>
  Array.from({ length: count }, (_, index: number) => (
    <li key={`${prefix}-${index}`}>
      <SkeletonCard variant="rounded" />
    </li>
  ));

// ============================================ TYPES ============================================

interface IInventoryGridProps {
  filters: IInventoryFilters;
  /** The selected copy; `null` → the first one is shown as selected. */
  selectedId: string | null;
  onSelect: (id: string) => void;
}

// ============================================ COMPONENT ============================================

/**
 * The member's copies as cards, with infinite scroll, the entrance wave,
 * and the loading, empty and error states.
 */
export const InventoryGrid = ({ filters, selectedId, onSelect }: IInventoryGridProps) => {
  const t = useTranslations('inventory');
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const {
    data,
    error,
    isPending,
    isFetchNextPageError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
    isPlaceholderData,
  } = useInfiniteQuery(inventoryQueries.list(filters));
  const { isVisible, delayOf } = usePageEntranceMotion();

  const sentinelRef = useInfiniteSentinel<HTMLDivElement>(
    () => void fetchNextPage(),
    hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
  );

  // ====== FIRST LOAD, ERROR, EMPTY ======

  if (isPending) {
    return <GridList aria-busy>{renderSkeletons(FIRST_PAGE_SKELETONS, 'first')}</GridList>;
  }

  if (!data) {
    return (
      <StateBox>
        <ErrorState error={error} onRetry={() => void refetch()} />
      </StateBox>
    );
  }

  const entries: TInventoryItem[] = data.pages.flatMap((page: TInventoryPage) => page.items);

  if (entries.length === 0) {
    const isFiltered: boolean = filters.q !== '' || filters.status !== 'all';

    return (
      <StateBox>
        <StateTitle>{t('emptyTitle')}</StateTitle>
        <StateHint>{isFiltered ? t('emptyFilteredHint') : t('emptyHint')}</StateHint>
      </StateBox>
    );
  }

  // ====== CARDS ======

  // "The first one by default" is derived, not stored: no state to keep in sync with the list
  const activeId: string = selectedId ?? entries[0].id;

  const cards = data.pages.flatMap((page: TInventoryPage, pageIndex: number) =>
    page.items.map((entry: TInventoryItem, indexInPage: number) => (
      <EntranceGridItem
        key={entry.id}
        globalIndex={pageIndex * page.items.length + indexInPage}
        indexInPage={indexInPage}
        isInEntranceWave={!hasEntered}
        isVisible={isVisible}
        waveDelay={delayOf(FIRST_CARD_SLOT)}
        onEntered={() => setHasEntered(true)}
      >
        <InventoryCard
          entry={entry}
          isSelected={entry.id === activeId}
          onSelect={() => onSelect(entry.id)}
        />
      </EntranceGridItem>
    )),
  );

  const moreSkeletons = isFetchingNextPage && renderSkeletons(NEXT_PAGE_SKELETONS, 'next');

  const moreError = isFetchNextPageError && (
    <MoreError>
      <ErrorState error={error} onRetry={() => void fetchNextPage()} />
    </MoreError>
  );

  const sentinel = hasNextPage && <Sentinel ref={sentinelRef} aria-hidden />;

  return (
    <>
      <GridList aria-busy={isFetchingNextPage || isPlaceholderData} data-stale={isPlaceholderData}>
        {cards}
        {moreSkeletons}
      </GridList>
      {moreError}
      {sentinel}
    </>
  );
};
