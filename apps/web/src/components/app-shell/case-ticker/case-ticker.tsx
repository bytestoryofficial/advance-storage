'use client';

import { useQuery } from '@tanstack/react-query';

import { collectionQueries } from '@/features/collections';

import { TickerEntry, TickerRoot, TickerStar, TickerTrack } from './case-ticker.styles';

// ============================================ CONSTANTS ============================================

/** Enough names per copy to be wider than any screen, even with only a few cases. */
const MIN_NAMES_PER_COPY: number = 24;

/** Drift speed: the time each name takes to cross, so the speed stays the same however many cases there are. */
const SECONDS_PER_NAME: number = 4;

// ============================================ HELPERS ============================================

/**
 * One copy of the strip: the names repeated until there are at least `MIN_NAMES_PER_COPY`
 * and an even count.
 *
 * @param names - The case names, in order.
 */
const fillCopy = (names: readonly string[]): string[] => {
  if (names.length === 0) return [];

  const copy: string[] = [];

  while (copy.length < MIN_NAMES_PER_COPY || copy.length % 2 !== 0) {
    copy.push(names[copy.length % names.length]);
  }

  return copy;
};

// ============================================ COMPONENT ============================================

/**
 * The strip of case names drifting under the header. Pure decoration (`aria-hidden`):
 * moving text is unreadable for screen readers and hard to click, so it holds no links.
 */
export const CaseTicker = () => {
  const { data } = useQuery(collectionQueries.list());

  const names: string[] = (data?.collections ?? []).map(
    (collection) => collection.nameRu ?? collection.slug,
  );

  const copy: string[] = fillCopy(names);

  const entries = [...copy, ...copy].map((name: string, index: number) => (
    <TickerEntry key={index}>
      {name}
      <TickerStar viewBox="0 0 24 24">
        <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z" />
      </TickerStar>
    </TickerEntry>
  ));

  return (
    <TickerRoot aria-hidden>
      <TickerTrack durationSeconds={copy.length * SECONDS_PER_NAME}>{entries}</TickerTrack>
    </TickerRoot>
  );
};
