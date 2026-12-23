import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

import { rarityFill, rarityText, rarityVariables } from '@/theme/theme.rarity';

// ============================================ CONSTANTS ============================================

const BAR_MAX_PX: number = 22;

// ============================================ METER ============================================

export const MeterRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.25),
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.rarity),
}));

export const MeterHeader = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  display: 'flex',
  justifyContent: 'space-between',
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

export const MeterValue = styled('span')(({ theme }) => rarityText(theme));

export const Bars = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(0.5),
  height: BAR_MAX_PX,
}));

/**
 * One tier, in its own colour. Bars grow a little with each tier (`--step`), the item's
 * own tier is full height, lower tiers are dimmed and higher ones barely there.
 */
export const Bar = styled('span')(({ theme }) => ({
  flex: 1,
  height: 'calc(8px + var(--step) * 1.5px)',
  borderRadius: 3,
  ...rarityVariables(theme),
  ...rarityFill(theme),

  '&[data-state="below"]': { opacity: 0.45 },
  '&[data-state="above"]': { opacity: 0.18 },
  '&[data-state="current"]': { height: BAR_MAX_PX },
}));
