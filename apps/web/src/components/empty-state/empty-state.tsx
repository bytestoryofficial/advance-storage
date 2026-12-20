'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';

import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import {
  EmptyActions,
  EmptyHint,
  EmptyRoot,
  EmptyTitle,
  FloatingIcon,
  Hotbar,
  IconShadow,
  Slot,
} from './empty-state.styles';

// ============================================ CONSTANTS ============================================

/** A Minecraft hotbar has 9 slots; the item floats in the middle one. */
const SLOT_COUNT: number = 9;
const CENTER_SLOT: number = 4;

/** The pixel items for each case, copied to `public/empty-icons/`. */
export const EMPTY_STATE_ICONS = {
  inventory: '/empty-icons/inventory.png',
  search: '/empty-icons/search.png',
} as const;

// ============================================ TYPES ============================================

interface IEmptyStateProps {
  /** A pixel item's URL, usually one of `EMPTY_STATE_ICONS`. */
  icon: string;
  title: string;
  hint: string;
  /** A button that gets the user out of the empty state. */
  action?: ReactNode;
  entranceSlot?: number;
  onEntered?: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * An empty grid, drawn as an empty hotbar with one item floating in its centre slot.
 */
export const EmptyState = ({
  icon,
  title,
  hint,
  action,
  entranceSlot,
  onEntered,
}: IEmptyStateProps) => {
  const { isVisible, delayOf } = usePageEntranceMotion();

  const [baseMs] = useState<number>(() =>
    entranceSlot === undefined ? 0 : delayOf(entranceSlot) * 1000,
  );

  const rootStyle = { '--entrance-base': `${baseMs}ms` } as CSSProperties;

  const slots = Array.from({ length: SLOT_COUNT }, (_, index: number) => {
    const isCenter: boolean = index === CENTER_SLOT;
    const style = { '--distance': Math.abs(index - CENTER_SLOT) } as CSSProperties;

    return (
      <Slot key={index} data-center={isCenter} style={style}>
        {isCenter && (
          <>
            <FloatingIcon src={icon} alt="" width={32} height={32} />
            <IconShadow />
          </>
        )}
      </Slot>
    );
  });

  return (
    <EmptyRoot role="status" data-hold={!isVisible} style={rootStyle} onAnimationEnd={onEntered}>
      <Hotbar aria-hidden>{slots}</Hotbar>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyHint>{hint}</EmptyHint>
      {action && <EmptyActions>{action}</EmptyActions>}
    </EmptyRoot>
  );
};
