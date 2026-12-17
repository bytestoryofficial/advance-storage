import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

/** Class on the lid path, so the link's hover can lift it without a component selector. */
export const LID_CLASS: string = 'logo-lid';

export const WORDMARK_CLASS: string = 'logo-wordmark';

// ============================================ STYLES ============================================

export const LogoLink = styled(Link)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(1.25),
  color: theme.vars.palette.text.primary,
  textDecoration: 'none',

  [`& .${LID_CLASS}`]: {
    transition: `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
  },

  [`&:hover .${LID_CLASS}, &:focus-visible .${LID_CLASS}`]: {
    transform: 'translateY(-2.5px)',
  },

  '@media (prefers-reduced-motion: reduce)': {
    [`& .${LID_CLASS}`]: { transition: 'none' },
  },
}));

export const Mark = styled('svg')({
  flexShrink: 0,
  overflow: 'visible',
});

export const Lid = styled('path')(({ theme }) => ({ fill: theme.vars.palette.primary.main }));

export const LeftFace = styled('path')(({ theme }) => ({ fill: theme.vars.palette.text.primary }));

export const RightFace = styled('path')(({ theme }) => ({
  fill: theme.vars.palette.text.secondary,
}));

export const Latch = styled('path')(({ theme }) => ({ stroke: theme.vars.palette.primary.main }));

export const Wordmark = styled('span')({
  fontSize: 17,
  fontWeight: 700,
  letterSpacing: '-0.03em',
  whiteSpace: 'nowrap',
});

export const WordmarkLight = styled('span')(({ theme }) => ({
  fontWeight: 400,
  color: theme.vars.palette.text.secondary,
}));
