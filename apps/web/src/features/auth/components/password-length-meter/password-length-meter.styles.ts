import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ TYPES ============================================

interface IBarProps {
  /** The bar is part of the current level. */
  isFilled: boolean;
  /** Below the minimum: the filled bar shows in the error colour. */
  isTooShort: boolean;
}

// ============================================ STYLES ============================================

export const MeterRoot = styled('span')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.75),
  marginTop: theme.spacing(0.5),
}));

export const Bars = styled('span')({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 4,
});

export const Bar = styled('span', {
  shouldForwardProp: (prop: string) => prop !== 'isFilled' && prop !== 'isTooShort',
})<IBarProps>(({ theme, isFilled, isTooShort }) => {
  const filledColor: string = isTooShort
    ? theme.vars.palette.error.main
    : theme.vars.palette.primary.main;

  return {
    height: 3,
    borderRadius: 2,
    backgroundColor: isFilled ? filledColor : theme.vars.palette.surface.hover,
    transition: `background-color ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,

    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  };
});
