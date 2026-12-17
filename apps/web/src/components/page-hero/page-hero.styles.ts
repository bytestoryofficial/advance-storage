import { styled } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ ANIMATION ============================================

/**
 * The n-th element in the entrance order (0, 1, 2…), turned into its start delay.
 *
 * @param index - Position in the entrance order.
 */
export const step = (index: number): number => index * DURATION_MS.stagger;

/** Fades in while rising: used for the eyebrow, subtitle, form and buttons. */
export const rise = keyframes`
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
export const entrance = (name: ReturnType<typeof keyframes>, delayMs: number) => ({
  animation: `${name} ${DURATION_MS.entrance}ms ${EASE_OUT_CSS} ${delayMs}ms both`,

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

// ============================================ HERO ============================================

export const Hero = styled('div')({ textAlign: 'center' });

/**
 * A huge outlined number behind the title, like "404". Outline only, in the field-line colour,
 * so it reads as texture and never competes with the real heading.
 */
export const HeroNumber = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, -2),
  fontSize: 'clamp(7rem, 18vw, 13rem)',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '-0.06em',
  color: 'transparent',
  WebkitTextStroke: `1.5px ${theme.vars.palette.fieldLine}`,
  userSelect: 'none',
  ...entrance(rise, step(0)),
}));

export const Eyebrow = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  margin: theme.spacing(0, 0, 1.5),
  color: theme.vars.palette.text.secondary,
  ...entrance(rise, step(0)),
}));

export const HeroTitle = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
  fontSize: 'clamp(2.75rem, 5.4vw, 4.5rem)',
}));

/** The mask: hides the line while it's still below its slot. */
export const TitleLine = styled('span')({
  display: 'block',
  overflow: 'hidden',
  // Room for descenders (у, р, g) inside the mask, without changing the line spacing
  paddingBottom: '0.08em',
  marginBottom: '-0.08em',

  '& > span': { display: 'block', ...entrance(reveal, step(1)) },
  '&:nth-of-type(2) > span': { animationDelay: `${step(2)}ms` },
});

export const TitleAccent = styled('span')(({ theme }) => ({
  color: theme.vars.palette.accentText,
}));

export const HeroSubtitle = styled('p')(({ theme }) => ({
  margin: theme.spacing(2, 0, 0),
  color: theme.vars.palette.text.secondary,
  fontSize: '1rem',
  ...entrance(rise, step(3)),
}));
