import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_IN_OUT_CSS } from '@/theme/theme.motion';

// ============================================ ANIMATION ============================================

const drop = keyframes`
  from { transform: translateY(-100%); }
  to   { transform: none; }
`;

// ============================================ STYLES ============================================

export const DropPanel = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zIndex.tooltip + 1,
  backgroundColor: theme.vars.palette.background.default,
  willChange: 'transform',
  animation: `${drop} ${DURATION_MS.drop}ms ${EASE_IN_OUT_CSS} both`,

  '&::after': {
    content: '""',
    position: 'absolute',
    insetInline: 0,
    bottom: 0,
    height: 2,
    backgroundColor: theme.vars.palette.divider,
  },
}));
