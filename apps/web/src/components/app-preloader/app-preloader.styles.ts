import { styled } from '@mui/material/styles';

import { DURATION_MS } from '@/theme/theme.motion';

import { entrance, reveal, rise } from '../page-hero/page-hero.styles';

// ============================================ ANIMATION ============================================

/**
 * The Ready screen mounts while the curtain still covers it, so its entrance waits
 * until the curtain is a third of the way up, then staggers element by element.
 *
 * @param index - Position in the entrance order.
 */
export const readyStep = (index: number): number =>
  DURATION_MS.curtain * 0.3 + index * DURATION_MS.stagger;

// ============================================ LAYOUT ============================================

export const PreloaderRoot = styled('div')(({ theme }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: theme.zIndex.modal,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: theme.vars.palette.background.default,
  color: theme.vars.palette.text.primary,
}));

// ============================================ COUNTER ============================================

export const CounterMain = styled('div')({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',

  '&[data-paused="true"]': { opacity: 0 },
  '&[data-paused="false"]': { ...entrance(rise, 0) },
});

export const CounterValue = styled('p')(({ theme }) => ({
  margin: 0,
  padding: theme.spacing(0, 5, 3.5),
  fontSize: 'clamp(8.75rem, 20vw, 18.75rem)',
  fontWeight: 700,
  letterSpacing: '-0.06em',
  lineHeight: 0.78,

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(0, 2, 2) },
}));

export const CounterUnit = styled('span')(({ theme }) => ({
  fontSize: '0.22em',
  letterSpacing: 0,
  color: theme.vars.palette.accentText,
}));

export const Track = styled('div')(({ theme }) => ({
  height: 2,
  backgroundColor: theme.vars.palette.divider,
}));

export const TrackFill = styled('div')(({ theme }) => ({
  height: '100%',
  backgroundColor: theme.vars.palette.primary.main,
  transformOrigin: 'left',
  transition: `transform ${DURATION_MS.hover}ms linear`,
}));

// ============================================ READY: HEADER ============================================

export const ReadyHeader = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  padding: theme.spacing(3.5, 5),

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(2) },
}));

export const HeaderLogo = styled('div')({ ...entrance(rise, readyStep(0)) });

export const Status = styled('span')(({ theme }) => ({
  ...theme.typography.overline,
  color: theme.vars.palette.text.secondary,
  ...entrance(rise, readyStep(1)),
}));

export const ReadyScreen = styled('div')({
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
});

// ============================================ READY: CONTENT ============================================

export const ReadyMain = styled('main')(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: theme.spacing(4.5),
  padding: theme.spacing(5, 5, 7),

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(3, 2, 4) },
}));

export const Eyebrow = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
  ...entrance(rise, readyStep(1)),
  flexShrink: 0,
}));

export const ReadyTitle = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
  maxWidth: 1100,
  fontSize: 'clamp(3.5rem, 8vw, 8rem)',
  lineHeight: 0.95,
}));

export const TitleMask = styled('span')({
  display: 'inline-block',
  overflow: 'hidden',
  paddingBottom: '0.08em',
  marginBottom: '-0.08em',

  '& > span': { display: 'inline-block', ...entrance(reveal, readyStep(2)) },
  '&:nth-of-type(2) > span': { animationDelay: `${readyStep(3)}ms` },
});

export const TitleAccent = styled('span')(({ theme }) => ({
  color: theme.vars.palette.accentText,
}));

export const ReadyFooter = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: theme.spacing(4),
}));

export const Intro = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2.75),
  maxWidth: 520,
}));

export const Subtitle = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.vars.palette.text.secondary,
  fontSize: '1.125rem',
  lineHeight: 1.55,
  ...entrance(rise, readyStep(4)),
}));

export const Actions = styled('div')({ ...entrance(rise, readyStep(5)) });

export const Steps = styled('ul')({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  minWidth: 300,
  display: 'flex',
  flexDirection: 'column',
});

export const StepItem = styled('li')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: theme.spacing(3),
  padding: theme.spacing(1.5, 0),
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
  fontSize: '0.875rem',
  ...entrance(rise, readyStep(5)),
}));

export const StepDone = styled('span')(({ theme }) => ({
  fontWeight: 600,
  color: theme.vars.palette.accentText,
}));
