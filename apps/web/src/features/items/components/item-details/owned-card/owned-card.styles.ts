import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ CARD ============================================

export const OwnedRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  padding: theme.spacing(2.25),
  borderRadius: 20,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.card,
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.owned),
}));

export const CountRow = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.25),
}));

export const CountValue = styled('p')({
  margin: 0,
  fontSize: 32,
  fontWeight: 700,
  letterSpacing: '-0.03em',
  fontVariantNumeric: 'tabular-nums',
});

export const CountUnit = styled('span')(({ theme }) => ({
  marginLeft: theme.spacing(0.75),
  fontSize: 14,
  fontWeight: 500,
  letterSpacing: 0,
  color: theme.vars.palette.text.secondary,
}));

/** Two pill buttons; they stack when the panel is narrow. */
export const Actions = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1),

  '& > *': { flex: '1 1 180px' },
}));
