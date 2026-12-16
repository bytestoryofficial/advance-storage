import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ ANIMATION ============================================

const step = (index: number): number => index * DURATION_MS.stagger;

/** Fades in while rising: used for the eyebrow, subtitle and form. */
const rise = keyframes`
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: none; }
`;

/** Slides a title line up from behind its mask: the "text appearing from a slot" effect. */
const reveal = keyframes`
  from { transform: translateY(105%); }
  to   { transform: none; }
`;

/**
 * One entrance animation, started by CSS as soon as the page paints: no JavaScript needed.
 * `both` keeps the element in its "from" state during the delay, so nothing flashes first.
 *
 * @param name - The keyframes to run.
 * @param delayMs - Start delay, used to stagger elements one after another.
 */
const entrance = (name: ReturnType<typeof keyframes>, delayMs: number) => ({
  animation: `${name} ${DURATION_MS.entrance}ms ${EASE_OUT_CSS} ${delayMs}ms both`,

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

// ============================================ LAYOUT ============================================

export const AuthRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100dvh',
  overflowX: 'hidden',
  backgroundColor: theme.vars.palette.background.default,
}));

export const AuthHeader = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  padding: theme.spacing(3, 5),

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(2) },
}));

export const HeaderControls = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

export const AuthMain = styled('main')(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(5),
  padding: theme.spacing(6, 3, 5),
}));

export const AuthFooter = styled('footer')(({ theme }) => ({
  ...theme.typography.overline,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
  padding: theme.spacing(2.5, 5, 3),
  fontSize: '0.6rem',
  color: theme.vars.palette.text.secondary,

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(2) },
}));

// ============================================ HERO ============================================

export const Hero = styled('div')({ textAlign: 'center' });

export const Eyebrow = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  margin: theme.spacing(0, 0, 1.5),
  color: theme.vars.palette.text.secondary,
  ...entrance(rise, step(0)),
}));

export const AuthTitle = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
  fontSize: 'clamp(2.75rem, 5.4vw, 4.5rem)',
}));

export const TitleLine = styled('span')({
  display: 'block',
  overflow: 'hidden',
  paddingBottom: '0.08em',
  marginBottom: '-0.08em',

  '& > span': { display: 'block', ...entrance(reveal, step(1)) },
  '&:nth-of-type(2) > span': { animationDelay: `${step(2)}ms` },
});

export const TitleAccent = styled('span')(({ theme }) => ({
  color: theme.vars.palette.accentText,
}));

export const AuthSubtitle = styled('p')(({ theme }) => ({
  margin: theme.spacing(2, 0, 0),
  color: theme.vars.palette.text.secondary,
  fontSize: '1rem',
  ...entrance(rise, step(3)),
}));

export const FormSlot = styled('div')({
  width: '100%',
  maxWidth: 440,
  ...entrance(rise, step(4)),
});
