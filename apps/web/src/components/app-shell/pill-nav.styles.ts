import { styled } from '@mui/material/styles';
import Link from 'next/link';
import * as m from 'motion/react-m';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const HEIGHT_PX: number = 40;
const INSET_PX: number = 3;

const INNER_RADIUS_PX: number = HEIGHT_PX / 2 - INSET_PX;

// ============================================ STYLES ============================================

export const NavRoot = styled('nav')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  height: HEIGHT_PX,
  padding: INSET_PX,
  borderRadius: HEIGHT_PX / 2,
  border: `1px solid ${theme.vars.palette.divider}`,
  transition: `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { borderColor: theme.vars.palette.fieldLine },

  [theme.breakpoints.down('md')]: { width: '100%' },
}));

const itemBase = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  height: '100%',
  borderRadius: INNER_RADIUS_PX,
  fontSize: 13,
  fontWeight: 600,
} as const;

export const NavLink = styled(Link)(({ theme }) => ({
  ...itemBase,
  padding: theme.spacing(0, 2),
  color: theme.vars.palette.text.secondary,
  textDecoration: 'none',
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { color: theme.vars.palette.text.primary },

  '&[aria-current="page"]': { color: theme.vars.palette.background.default },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 1,
  },

  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },

  [theme.breakpoints.down('md')]: { flex: 1, justifyContent: 'center' },
}));

export const Indicator = styled(m.span)(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  zIndex: 0,
  borderRadius: INNER_RADIUS_PX,
  backgroundColor: theme.vars.palette.text.primary,
}));

export const NavLabel = styled('span')({ position: 'relative', zIndex: 1 });

export const SoonItem = styled('span')(({ theme }) => ({
  ...itemBase,
  gap: 6,
  padding: theme.spacing(0, 2),
  color: theme.vars.palette.text.disabled,
  cursor: 'default',

  [theme.breakpoints.down('md')]: { flex: 1, justifyContent: 'center' },
}));

export const SoonBadge = styled('span')({
  alignSelf: 'flex-start',
  marginTop: 7,
  fontSize: 9,
  letterSpacing: '0.1em',
});
