'use client';

import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Button } from '@mui/material';
import { useState } from 'react';

import { inventoryQueries } from '@/features/inventory/inventory.queries';
import { useQuickAdd } from '@/features/inventory/use-inventory-mutations';

import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import { useInfiniteSentinel } from '@/hooks/use-infinite-sentinel';

import { ErrorState } from '@/components/error-state/error-state';

import type { IItemFilters, TItemListEntry, TItemsPage } from '../../items.types';
import { ItemCard } from '../item-card/item-card';
import { itemQueries } from '../../items.queries';

import { EMPTY_STATE_ICONS, EmptyState } from '@/components/empty-state/empty-state';
import { EntranceGridItem } from '@/components/card-grid/entrance-grid-item';
import { useEntranceBatch } from '@/components/card-grid/use-entrance-batch';
import {
  GridList,
  MoreError,
  Sentinel,
  SkeletonCard,
  StateBox,
} from '@/components/card-grid/card-grid.styles';

// ============================================ CONSTANTS ============================================

/** Placeholders while the first page loads: about two rows on a desktop. */
const FIRST_PAGE_SKELETONS: number = 12;

/** Placeholders at the end while the next page loads: one row. */
const NEXT_PAGE_SKELETONS: number = 6;

/** The page's entrance order: eyebrow 0, words 1–2, count 3, filters 4, type chips 5, so the first cards start at 6. */
const FIRST_CARD_SLOT: number = 6;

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

interface ICatalogGridProps {
  filters: IItemFilters;
  onClearFilters: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * The catalog's item cards with infinite scroll.
 *
 * Entrance: the first page's cards rise in right after the title (in the page's entrance mode),
 * each a little after its neighbour. Cards from later pages rise in as soon as they arrive.
 */
export const CatalogGrid = ({ filters, onClearFilters }: ICatalogGridProps) => {
  const t = useTranslations('catalog');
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
  } = useInfiniteQuery(itemQueries.list(filters));
  const { isVisible, delayOf } = usePageEntranceMotion();
  const { data: owned } = useQuery(inventoryQueries.owned());
  const quickAdd = useQuickAdd();

  const cardCount: number =
    data?.pages.reduce((sum: number, page: TItemsPage) => sum + page.items.length, 0) ?? 0;
  const { listKey, batchStart } = useEntranceBatch(filters, isPlaceholderData, cardCount);

  const sentinelRef = useInfiniteSentinel<HTMLDivElement>(
    () => void fetchNextPage(),
    hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
  );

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

  const isEmpty: boolean = data.pages[0].items.length === 0;

  if (isEmpty) {
    return (
      <EmptyState
        icon={EMPTY_STATE_ICONS.search}
        title={t('emptyTitle')}
        hint={t('emptyHint')}
        action={
          <Button variant="pill" endIcon={<RestartAltRounded />} onClick={onClearFilters}>
            {t('clearFilters')}
          </Button>
        }
        entranceSlot={hasEntered ? undefined : FIRST_CARD_SLOT}
        onEntered={() => setHasEntered(true)}
      />
    );
  }

  const entries: TItemListEntry[] = data.pages.flatMap((page: TItemsPage) => page.items);

  const cards = entries.map((item: TItemListEntry, globalIndex: number) => (
    <EntranceGridItem
      key={item.id}
      globalIndex={globalIndex}
      batchIndex={globalIndex - batchStart}
      isInEntranceWave={!hasEntered}
      isVisible={isVisible}
      waveDelay={delayOf(FIRST_CARD_SLOT)}
      onEntered={() => setHasEntered(true)}
    >
      <ItemCard
        item={item}
        ownedCount={owned?.[item.id] ?? 0}
        onAdd={() => quickAdd.mutate(item.id)}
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
