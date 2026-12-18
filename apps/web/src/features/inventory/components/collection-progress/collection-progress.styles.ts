import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';

import { grow, rise } from '@/lib/motion/motion-entrance';
import { pageEntrance } from '@/lib/motion/page-entrance';

import { DURATION_MS, EASE_OUT, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const ENTRANCE_SLOT: number = 5;

// ============================================ LAYOUT ============================================

export const ProgressRoot = styled('aside')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2.25),
  ...pageEntrance(rise, ENTRANCE_SLOT),
}));

export const Eyebrow = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

export const Title = styled('h2')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
  fontSize: 28,
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
}));

export const TitleAccent = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.vars.palette.accentText,
}));

export const List = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

// ============================================ ROW ============================================

export const Row = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  gap: theme.spacing(1.25),
  width: '100%',
  padding: theme.spacing(1.5, 0),
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
  textAlign: 'left',
  color: theme.vars.palette.text.primary,
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover, &[aria-pressed="true"]': { color: theme.vars.palette.accentText },
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));

export const RowHead = styled('span')({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 12,
});

export const CaseName = styled('span')({
  minWidth: 0,
  overflow: 'hidden',
  fontWeight: 600,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const Count = styled('span')(({ theme }) => ({
  flexShrink: 0,
  fontSize: 17,
  fontWeight: 700,
  color: theme.vars.palette.text.primary,

  '& > span': { fontSize: 13, color: theme.vars.palette.text.secondary },
}));

export const Track = styled('span')(({ theme }) => ({
  height: 3,
  overflow: 'hidden',
  borderRadius: 2,
  backgroundColor: theme.vars.palette.surface.hover,
}));

export const Fill = styled('span')(({ theme }) => ({
  display: 'block',
  height: '100%',
  borderRadius: 2,
  backgroundColor: theme.vars.palette.primary.main,
  transformOrigin: 'left',
  transition: `transform ${DURATION_MS.entrance}ms cubic-bezier(${EASE_OUT.join(', ')})`,
  ...pageEntrance(grow, ENTRANCE_SLOT + 1),

  '[data-complete="true"] &': { backgroundColor: theme.vars.palette.success.main },
}));

export const Empty = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));
