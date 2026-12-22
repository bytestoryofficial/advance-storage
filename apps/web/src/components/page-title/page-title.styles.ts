import { styled } from '@mui/material/styles';
import * as m from 'motion/react-m';

// ============================================ STYLES ============================================

export const HeaderRoot = styled('header')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
}));

export const Eyebrow = styled(m.p)(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

export const Title = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
  fontSize: 'clamp(2.5rem, 4.4vw, 3.75rem)',
  lineHeight: 1,
  letterSpacing: '-0.04em',
  flexShrink: 0,
}));

export const WordMask = styled('span')({
  display: 'inline-block',
  overflow: 'hidden',
  verticalAlign: 'top',
  paddingBottom: '0.08em',
  marginBottom: '-0.08em',
});

export const Word = styled(m.span)({ display: 'inline-block', letterSpacing: '0rem' });

export const AccentWord = styled(Word)(({ theme }) => ({
  color: theme.vars.palette.accentText,
}));

export const Count = styled(m.sup)(({ theme }) => ({
  display: 'inline-block',
  marginLeft: theme.spacing(0.75),
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: 0,
  verticalAlign: 'top',
  color: theme.vars.palette.text.secondary,
}));
