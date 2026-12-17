import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ ANIMATION ============================================

const turnIn = keyframes`
  from { opacity: 0; transform: rotate(-90deg) scale(0.6); }
  to   { opacity: 1; transform: none; }
`;

// ============================================ STYLES ============================================

export const ModeButton = styled(IconButton)(({ theme }) => ({
  width: 44,
  height: 40,
  borderRadius: 20,
  border: `1px solid ${theme.vars.palette.divider}`,
  color: theme.vars.palette.text.primary,
  transition: [
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `background-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': {
    borderColor: theme.vars.palette.fieldLine,
    backgroundColor: theme.vars.palette.surface.hover,
  },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  '& svg': {
    fontSize: 18,
    animation: `${turnIn} ${DURATION_MS.state + 100}ms ${EASE_OUT_CSS} both`,
  },

  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '& svg': { animation: 'none' },
  },
}));
