'use client';

import { useState, type ReactNode } from 'react';

import { entranceTransition, riseVariants } from '@/lib/motion/motion-variants';

import { GridItem } from './card-grid.styles';

// ============================================ CONSTANTS ============================================

/** Delay between neighbouring cells, in seconds. */
const STAGGER_S: number = 0.04;

/** Cells after this one share its delay, so a long page lands as one wave. */
const MAX_STAGGERED: number = 12;

// ============================================ TYPES ============================================

interface IEntranceGridItemProps {
  /** Position among all loaded cells: the stagger inside the entrance wave. */
  globalIndex: number;
  /** Position among the cells that mounted together: the stagger for cells after the entrance. */
  batchIndex: number;
  /** The page's entrance hasn't finished: this cell is part of it. */
  isInEntranceWave: boolean;
  isVisible: boolean;
  /** When the entrance wave starts, in seconds. */
  waveDelay: number;
  /** Called once the cell has landed. */
  onEntered: () => void;
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * One grid cell that rises in. Its delay is decided once, when it mounts (lazy state):
 * early cells join the page's entrance wave, cells loaded later rise in at once.
 * Freezing it matters: when the wave ends, cells already on screen must not re-time.
 */
export const EntranceGridItem = ({
  globalIndex,
  batchIndex,
  isInEntranceWave,
  isVisible,
  waveDelay,
  onEntered,
  children,
}: IEntranceGridItemProps) => {
  const [delay] = useState<number>(() =>
    isInEntranceWave
      ? waveDelay + Math.min(globalIndex, MAX_STAGGERED) * STAGGER_S
      : Math.min(Math.max(batchIndex, 0), MAX_STAGGERED) * STAGGER_S,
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
      {children}
    </GridItem>
  );
};
