import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const CHIP_HEIGHT_PX: number = 32;

// ============================================ LAYOUT ============================================

export const KindRow = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
  minHeight: CHIP_HEIGHT_PX,
  marginTop: theme.spacing(2.75),
  ...pageEntrance(rise, 5),
}));

// ============================================ CHIP ============================================

export const KindChip = styled(ButtonBase)(({ theme }) => ({
  height: CHIP_HEIGHT_PX,
  padding: theme.spacing(0, 1.5, 0, 1.25),
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  borderRadius: CHIP_HEIGHT_PX / 2,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: 'transparent',
  color: theme.vars.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: 12,
  fontWeight: 500,
  transition: [
    `background-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': { borderColor: theme.vars.palette.fieldLine },
  '&:hover > [data-kind-icon]': { transform: 'translateY(-1px) rotate(-10deg) scale(1.12)' },

  '&[data-active="true"]': {
    color: theme.vars.palette.background.default,
    backgroundColor: theme.vars.palette.text.primary,
    borderColor: theme.vars.palette.text.primary,
  },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  '@media (prefers-reduced-motion: reduce)': {
    '& > [data-kind-icon]': { transition: 'none' },
  },
}));

export const KindIcon = styled('img')({
  width: 16,
  height: 16,
  flexShrink: 0,
  imageRendering: 'pixelated',
  transition: `transform ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
});

export const AllIcon = styled('svg')({
  width: 14,
  height: 14,
  flexShrink: 0,
  transition: `transform ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
});

export const Count = styled('span')({
  fontVariantNumeric: 'tabular-nums',
  opacity: 0.75,
});
