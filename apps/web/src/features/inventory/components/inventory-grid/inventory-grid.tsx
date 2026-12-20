'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { useState } from 'react';
import Link from 'next/link';

import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import { useInfiniteSentinel } from '@/hooks/use-infinite-sentinel';

import { EntranceGridItem } from '@/components/card-grid/entrance-grid-item';
import { useEntranceBatch } from '@/components/card-grid/use-entrance-batch';
import { EMPTY_STATE_ICONS, EmptyState } from '@/components/empty-state/empty-state';
import { ErrorState } from '@/components/error-state/error-state';
import {
  GridList,
  MoreError,
  Sentinel,
  SkeletonCard,
  StateBox,
} from '@/components/card-grid/card-grid.styles';

import type { IInventoryFilters, TInventoryItem, TInventoryPage } from '../../inventory.types';
import { InventoryCard } from '../inventory-card/inventory-card';
import { inventoryQueries } from '../../inventory.queries';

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
  activeId: string | null;
  onSelect: (id: string) => void;
  onClearFilters: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * The member's copies as cards, with infinite scroll, the entrance wave,
 * and the loading, empty and error states.
 */
export const InventoryGrid = ({
  filters,
  activeId,
  onSelect,
  onClearFilters,
}: IInventoryGridProps) => {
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

  const cardCount: number =
    data?.pages.reduce((sum: number, page: TInventoryPage) => sum + page.items.length, 0) ?? 0;
  const { listKey, batchStart } = useEntranceBatch(filters, isPlaceholderData, cardCount);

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

    const action = isFiltered ? (
      <Button variant="pill" endIcon={<RestartAltRounded />} onClick={onClearFilters}>
        {t('clearFilters')}
      </Button>
    ) : (
      <Button component={Link} href="/" variant="pill" endIcon={<ArrowForwardRounded />}>
        {t('emptyAction')}
      </Button>
    );

    return (
      <EmptyState
        icon={isFiltered ? EMPTY_STATE_ICONS.search : EMPTY_STATE_ICONS.inventory}
        title={t('emptyTitle')}
        hint={isFiltered ? t('emptyFilteredHint') : t('emptyHint')}
        action={action}
        entranceSlot={hasEntered ? undefined : FIRST_CARD_SLOT}
        onEntered={() => setHasEntered(true)}
      />
    );
  }

  // ====== CARDS ======

  const cards = entries.map((entry: TInventoryItem, globalIndex: number) => (
    <EntranceGridItem
      key={entry.id}
      globalIndex={globalIndex}
      batchIndex={globalIndex - batchStart}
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
  ));

  const moreSkeletons = isFetchingNextPage && renderSkeletons(NEXT_PAGE_SKELETONS, 'next');

  const moreError = isFetchNextPageError && (
    <MoreError>
      <ErrorState error={error} onRetry={() => void fetchNextPage()} />
    </MoreError>
  );

  const sentinel = hasNextPage && <Sentinel ref={sentinelRef} aria-hidden />;

  return (
    <>
      <GridList
        key={listKey}
        aria-busy={isFetchingNextPage || isPlaceholderData}
        data-stale={isPlaceholderData}
      >
        {cards}
        {moreSkeletons}
      </GridList>

      {moreError}
      {sentinel}
    </>
  );
};
