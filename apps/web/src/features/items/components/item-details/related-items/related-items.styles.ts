import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ SECTION ============================================

export const RelatedRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  paddingTop: theme.spacing(1.5),
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.related),
}));

export const RelatedHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  gap: theme.spacing(1, 2),
}));

export const RelatedTitle = styled('h2')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
}));

export const CaseName = styled('span')(({ theme }) => ({
  color: theme.vars.palette.accentText,
}));

export const SeeAllLink = styled(Link)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  fontSize: 13,
  fontWeight: 600,
  color: theme.vars.palette.text.secondary,
  textDecoration: 'none',
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { color: theme.vars.palette.accentText },
}));

/** The catalog's grid, without its top margin: the header above already spaces it. */
export const RelatedGrid = styled('ul')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))',
  gap: theme.spacing(1.5),
  margin: 0,
  padding: 0,
  listStyle: 'none',
}));
