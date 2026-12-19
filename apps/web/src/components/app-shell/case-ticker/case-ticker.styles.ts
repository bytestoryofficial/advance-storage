import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { appEntrance } from '@/lib/motion/app-reveal';
import { fade } from '@/lib/motion/motion-entrance';

import { TICKER_HEIGHT_PX } from '../app-shell.constants';

// ============================================ ANIMATION ============================================

const slide = keyframes`
  to { transform: translateX(-50%); }
`;

// ============================================ TYPES ============================================

interface ITickerTrackProps {
  durationSeconds: number;
}

// ============================================ STYLES ============================================

export const TickerRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  height: TICKER_HEIGHT_PX,
  overflow: 'hidden',
  borderBlock: `1px solid ${theme.vars.palette.divider}`,

  ...appEntrance(fade, 5),
}));

export const TickerTrack = styled('div', {
  shouldForwardProp: (prop: string) => prop !== 'durationSeconds',
})<ITickerTrackProps>(({ durationSeconds }) => ({
  display: 'flex',
  alignItems: 'center',
  width: 'max-content',
  animation: `${slide} ${durationSeconds}s linear infinite`,

  '&:hover': { animationPlayState: 'paused' },

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}));

export const TickerEntry = styled('span')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  fontSize: 15,
  fontWeight: 500,
  letterSpacing: '-0.01em',
  whiteSpace: 'nowrap',
  color: theme.vars.palette.text.primary,

  '&:nth-of-type(even)': { color: theme.vars.palette.text.secondary },
}));

export const TickerStar = styled('svg')(({ theme }) => ({
  flex: 'none',
  width: 10,
  height: 10,
  marginInline: theme.spacing(3),
  fill: theme.vars.palette.primary.main,
}));
