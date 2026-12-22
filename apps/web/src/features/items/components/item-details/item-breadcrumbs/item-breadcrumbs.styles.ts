import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ TRAIL ============================================

export const Trail = styled('nav')({
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.breadcrumbs),
});

/** The slash between steps is drawn by CSS, with empty alt text, so screen readers skip it. */
export const Steps = styled('ol')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(0, 1.25),
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontSize: 13,
  fontWeight: 600,
  color: theme.vars.palette.text.secondary,

  '& > li + li::before': {
    content: '"/" / ""',
    marginRight: theme.spacing(1.25),
  },
}));

export const StepLink = styled(Link)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  color: theme.vars.palette.text.primary,
  textDecoration: 'none',
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '& svg': {
    fontSize: 16,
    transition: `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
  },

  '&:hover': { color: theme.vars.palette.accentText },
  '&:hover svg': { transform: 'translateX(-3px)' },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
    borderRadius: 4,
  },
}));
