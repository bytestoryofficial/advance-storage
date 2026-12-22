import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import { styled } from '@mui/material/styles';
import * as m from 'motion/react-m';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const HEIGHT_PX: number = 40;
const INSET_PX: number = 3;
/** Inner radius = outer radius minus the inset, so the highlight's corners stay parallel to the pill's. */
const INNER_RADIUS_PX: number = HEIGHT_PX / 2 - INSET_PX;

// ============================================ STYLES ============================================

export const Group = styled(ToggleButtonGroup)(({ theme }) => ({
  height: HEIGHT_PX,
  padding: INSET_PX,
  gap: 2,
  borderRadius: HEIGHT_PX / 2,
  border: `1px solid ${theme.vars.palette.divider}`,
  transition: `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { borderColor: theme.vars.palette.fieldLine },

  '& .MuiToggleButtonGroup-grouped, & .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
    margin: 0,
    border: 0,
    borderRadius: INNER_RADIUS_PX,
  },
}));

export const Option = styled(ToggleButton)(({ theme }) => ({
  position: 'relative',
  minWidth: 40,
  padding: theme.spacing(0, 1.5),
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: '0.04em',
  color: theme.vars.palette.text.secondary,
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { backgroundColor: 'transparent', color: theme.vars.palette.text.primary },
  '&.Mui-selected, &.Mui-selected:hover': {
    backgroundColor: 'transparent',
    color: theme.vars.palette.text.primary,
  },
  '&.Mui-disabled': { color: theme.vars.palette.text.disabled },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 1,
  },

  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}));

export const Indicator = styled(m.span)(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  zIndex: 0,
  borderRadius: INNER_RADIUS_PX,
  backgroundColor: theme.vars.palette.surface.hover,
}));

export const Label = styled('span')({ position: 'relative', zIndex: 1 });
