import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

// ============================================ CONSTANTS ============================================

export const TILE_PX: number = 92;
export const TILE_GAP_PX: number = 12;

// ============================================ ANIMATION ============================================

/** Slides the row by exactly one copy's width: the second copy then sits where the first began. */
const slide = keyframes`
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
`;

// ============================================ TYPES ============================================

interface IRowProps {
  tilt: number;
}

interface ITrackProps {
  durationSeconds: number;
  isReversed: boolean;
}

// ============================================ STYLES ============================================

export const Row = styled('div', {
  shouldForwardProp: (prop: string) => prop !== 'tilt',
})<IRowProps>(({ tilt }) => ({
  margin: '18px -48px',
  padding: '6px 0',
  overflow: 'hidden',
  transform: `rotate(${tilt}deg)`,
  pointerEvents: 'none',
}));

export const Track = styled('div', {
  shouldForwardProp: (prop: string) => prop !== 'durationSeconds' && prop !== 'isReversed',
})<ITrackProps>(({ durationSeconds, isReversed }) => ({
  display: 'flex',
  width: 'max-content',
  animation: `${slide} ${durationSeconds}s linear infinite`,
  animationDirection: isReversed ? 'reverse' : 'normal',

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}));

export const Tile = styled('div')(({ theme }) => ({
  flex: 'none',
  width: TILE_PX,
  height: TILE_PX,
  marginRight: TILE_GAP_PX,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 10,
  backgroundColor: theme.vars.palette.background.paper,
  border: `1px solid ${theme.vars.palette.divider}`,
}));
