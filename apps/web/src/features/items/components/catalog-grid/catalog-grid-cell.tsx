import { useState } from 'react';

import { entranceTransition, riseVariants } from '@/lib/motion/motion-variants';

import { CARD_STAGGER_S, MAX_STAGGERED_CARDS } from './catalog-grid';
import { TItemListEntry } from '../../items.types';
import { ItemCard } from '../item-card/item-card';
import { GridItem } from './catalog-grid.styles';

// ============================================ CELL ============================================

interface ICatalogCellProps {
  item: TItemListEntry;
  /** Position among all loaded cards: the stagger for the entrance wave. */
  globalIndex: number;
  /** Position within its own page: the stagger for cards loaded by scrolling. */
  indexInPage: number;
  /** The page's entrance hasn't finished yet: this card is part of it. */
  isInEntranceWave: boolean;
  isVisible: boolean;
  /** When the entrance wave starts, in seconds. */
  waveDelay: number;
  onEntered: () => void;
  ownedCount: number;
  onAdd: (itemId: string) => void;
}

/**
 * One animated cell. Its delay is decided once, when it mounts (lazy state):
 * early cards join the page's entrance wave, cards loaded later rise in at once.
 */
export const CatalogCell = ({
  item,
  globalIndex,
  indexInPage,
  isInEntranceWave,
  isVisible,
  waveDelay,
  onEntered,
  ownedCount,
  onAdd,
}: ICatalogCellProps) => {
  const [delay] = useState<number>(() =>
    isInEntranceWave
      ? waveDelay + Math.min(globalIndex, MAX_STAGGERED_CARDS) * CARD_STAGGER_S
      : Math.min(indexInPage, MAX_STAGGERED_CARDS) * CARD_STAGGER_S,
  );

  return (
    <GridItem
      variants={riseVariants}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      transition={entranceTransition(delay)}
      onAnimationComplete={(definition) => {
        if (definition === 'visible') onEntered();
      }}
    >
      <ItemCard item={item} ownedCount={ownedCount} onAdd={() => onAdd(item.id)} />
    </GridItem>
  );
};
