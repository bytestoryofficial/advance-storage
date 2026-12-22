import type { IShowcaseItem } from '@advance-storage/api/public-types';

import { Row, Tile, Track } from './item-marquee.styles';
import { ItemIcon } from '../item-icon/item-icon';

// ============================================ CONSTANTS ============================================

/** One copy must be wider than the widest screen to care about */
const MIN_TILES_PER_COPY: number = 30;

/** Speed: seconds per title */
const SECONDS_PER_TILE: number = 3;

const ICON_PX: number = 48;

// ============================================ TYPES ============================================

interface IItemMarqueeProps {
  // Items to show, `undefined` for loading
  items: IShowcaseItem[] | undefined;
  // Tilt in degrees
  tilt: number;
  // Slide right instead of left
  isReversed?: boolean;
}

// ============================================ HELPERS ============================================

/**
 * Repeats the items until there are at least `MIN_TILES_PER_COPY`, so one copy is always
 * wider than the screen. With no items yet, returns `null`s: one empty tile each.
 */
const fillCopy = (items: IShowcaseItem[] | undefined): (IShowcaseItem | null)[] => {
  if (!items?.length) return Array.from({ length: MIN_TILES_PER_COPY }, () => null);

  const repeats: number = Math.ceil(MIN_TILES_PER_COPY / items.length);
  return Array.from({ length: repeats }, () => items).flat();
};

// ============================================ COMPONENT ============================================

/**
 * Repeats the items until there are at least {@constant MIN_TILES_PER_COPY}, so one copy
 * is always wider than the screen.
 */
export const ItemMarquee = ({ items, tilt, isReversed = false }: IItemMarqueeProps) => {
  const copy: (IShowcaseItem | null)[] = fillCopy(items);

  const tiles = [...copy, ...copy].map((item: IShowcaseItem | null, index: number) => (
    <Tile key={index}>
      {item && <ItemIcon file={item.iconFile} size={ICON_PX} loading="eager" framed={false} />}
    </Tile>
  ));

  return (
    <Row tilt={tilt} aria-hidden>
      <Track durationSeconds={copy.length * SECONDS_PER_TILE} isReversed={isReversed}>
        {tiles}
      </Track>
    </Row>
  );
};
