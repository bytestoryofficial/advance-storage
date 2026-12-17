import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_IN_OUT_CSS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ ANIMATION ============================================

const cover = keyframes`
  from { transform: translateY(100%); }
  to   { transform: none; }
`;

const lift = keyframes`
  from { transform: none; }
  to   { transform: translateY(-100%); }
`;

const logoInOut = keyframes`
  0%       { opacity: 0; transform: scale(0.88); }
  30%, 65% { opacity: 1; transform: none; }
  100%     { opacity: 0; transform: scale(0.88); }
`;

// ============================================ STYLES ============================================

export const CurtainPanel = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zIndex.tooltip + 1,
  display: 'grid',
  placeItems: 'center',
  backgroundColor: theme.vars.palette.primary.main,
  color: theme.vars.palette.primary.contrastText,
  willChange: 'transform',

  '&[data-phase="cover"]': {
    animation: `${cover} ${DURATION_MS.curtain}ms ${EASE_IN_OUT_CSS} both`,
  },
  '&[data-phase="lift"]': {
    animation: `${lift} ${DURATION_MS.curtain}ms ${EASE_IN_OUT_CSS} both`,
  },
}));

export const CurtainMark = styled('svg')({
  width: 72,
  height: 72,
  opacity: 0,

  '[data-phase="logo"] &': {
    animation: `${logoInOut} ${DURATION_MS.logo}ms ${EASE_OUT_CSS} both`,
  },

  '[data-phase="hold"] &, [data-phase="lift"] &': { opacity: 0 },
});
