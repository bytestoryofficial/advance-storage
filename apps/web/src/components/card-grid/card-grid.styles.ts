import { keyframes, styled } from '@mui/material/styles';
import Skeleton from '@mui/material/Skeleton';
import * as m from 'motion/react-m';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

/** A card's height: icon area 124 + body ≈ 82.. */
export const CARD_HEIGHT_PX: number = 206;

/**
 * How long a load may take before its skeletons show.
 */
const SKELETON_DELAY_MS: number = 400;

const skeletonAppear = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const delayedAppear = {
  animation: `${skeletonAppear} ${DURATION_MS.hover}ms ${EASE_OUT_CSS} ${SKELETON_DELAY_MS}ms both`,

  '@media (prefers-reduced-motion: reduce)': {
    animationDuration: '1ms',
  },
};

// ============================================ GRID ============================================

export const GridList = styled('ul')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))',
  gap: theme.spacing(1.5),
  margin: theme.spacing(4, 0, 0),
  padding: 0,
  listStyle: 'none',

  '&[data-stale="true"]': { opacity: 0.5, pointerEvents: 'none' },
  transition: `opacity ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
}));

export const GridItem = styled(m.li)({ minWidth: 0 });

export const SkeletonCard = styled(Skeleton)({
  height: CARD_HEIGHT_PX,
  borderRadius: 14,
  ...delayedAppear,

  '@media (prefers-reduced-motion: reduce)': {
    animationDuration: '1ms',
  },
});

export const Sentinel = styled('div')({ height: 1 });

// ============================================ STATES ============================================

export const StateBox = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(8, 2),
  textAlign: 'center',
}));

export const StateTitle = styled('p')(({ theme }) => ({
  ...theme.typography.h3,
  margin: 0,
}));

export const StateHint = styled('p')(({ theme }) => ({
  margin: 0,
  maxWidth: 420,
  color: theme.vars.palette.text.secondary,
}));

export const MoreError = styled('div')(({ theme }) => ({
  marginTop: theme.spacing(3),
}));
