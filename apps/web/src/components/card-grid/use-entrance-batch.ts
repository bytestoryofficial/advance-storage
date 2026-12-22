'use client';

import { useState } from 'react';

// ============================================ TYPES ============================================

interface IEntranceBatch {
  listKey: string;
  batchStart: number;
}

interface IBatchState {
  key: string;
  start: number;
  count: number;
}

// ============================================ HOOK ============================================

/**
 * Tells an infinite grid which cards arrived together, so they rise in as one wave.
 *
 * - New filters: the key moves only once their data has arrived (not while `keepPreviousData`
 *   still shows the old list), the list remounts, and the batch is every card, from 0.
 * - More cards with the same filters (scroll): the batch is only the new ones.
 *
 * @param filters - The query's filters; anything JSON-serialisable.
 * @param isPlaceholderData - From the infinite query: the old result is still on screen.
 * @param cardCount - Cards loaded now, across all pages.
 */
export const useEntranceBatch = (
  filters: unknown,
  isPlaceholderData: boolean,
  cardCount: number,
): IEntranceBatch => {
  const filtersKey: string = JSON.stringify(filters);
  const [batch, setBatch] = useState<IBatchState>({ key: filtersKey, start: 0, count: cardCount });

  if (!isPlaceholderData && batch.key !== filtersKey) {
    setBatch({ key: filtersKey, start: 0, count: cardCount });
  } else if (batch.key === filtersKey && batch.count !== cardCount) {
    setBatch({
      key: filtersKey,
      start: cardCount > batch.count ? batch.count : 0,
      count: cardCount,
    });
  }

  return { listKey: batch.key, batchStart: batch.start };
};
