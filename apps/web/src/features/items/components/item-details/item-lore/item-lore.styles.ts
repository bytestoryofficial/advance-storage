import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ LAYOUT ============================================

/**
 * Under the hero, with the same columns: the lore under the stage, the numbers under the panel.
 * Same flex values as the stage and the panel, so both edges line up and wrap together.
 */
export const LoreRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: theme.spacing(4),
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.lore),
}));

/**
 * Under the stage: the in-game tooltip on the left, the lore blocks on the right.
 * One column on narrow screens, and when the item has no tooltip lines.
 */
export const Main = styled('div')(({ theme }) => ({
  flex: '999 1 560px',
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing(5),

  [theme.breakpoints.up('md')]: {
    '&[data-with-tooltip="true"]': {
      gridTemplateColumns: 'minmax(260px, 300px) minmax(0, 1fr)',
    },
  },
}));

/**
 * Under the panel: as wide as `PanelRoot`. Kept when empty, so `Main` stays as wide as the stage;
 * on narrow screens, where everything stacks, an empty one is hidden.
 */
export const Side = styled('div')(({ theme }) => ({
  flex: '1 1 340px',
  maxWidth: 460,
  minWidth: 0,

  [theme.breakpoints.down('md')]: {
    '&[data-empty="true"]': { display: 'none' },
  },
}));

export const Column = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3.5),
  minWidth: 0,
}));

/** One lore block: its label, then the content. */
export const LoreSection = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
}));
