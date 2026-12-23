import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { grow, rise } from '@/lib/motion/motion-entrance';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

import { rarityFill } from '@/theme/theme.rarity';

// ============================================ LIST ============================================

export const DropsRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.drops),
}));

export const Rows = styled('ul')({
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const Row = styled('li')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  padding: theme.spacing(1.5, 0),
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
}));

export const RowHead = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  gap: theme.spacing(1.5),
}));

export const CaseName = styled('span')(({ theme }) => ({
  fontWeight: 600,
  color: theme.vars.palette.text.primary,
}));

export const Edition = styled('span')(({ theme }) => ({
  fontWeight: 500,
  color: theme.vars.palette.text.secondary,
}));

export const Chance = styled('span')({
  flexShrink: 0,
  fontSize: 16,
  fontWeight: 700,
  fontVariantNumeric: 'tabular-nums',
});

// ============================================ BAR ============================================

export const Track = styled('div')(({ theme }) => ({
  height: 3,
  borderRadius: 2,
  backgroundColor: theme.vars.palette.surface.hover,
}));

/** Grows in from the left with the section's entrance. */
export const Fill = styled('div')(({ theme }) => ({
  height: '100%',
  borderRadius: 2,
  backgroundColor: 'var(--rarity)',
  transformOrigin: 'left',
  ...pageEntrance(grow, ITEM_ENTRANCE_SLOT.drops),
  ...rarityFill(theme, false),
}));

export const Empty = styled('p')(({ theme }) => ({
  margin: theme.spacing(1, 0, 0),
  color: theme.vars.palette.text.secondary,
}));
