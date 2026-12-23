import { styled } from '@mui/material/styles';
import * as m from 'motion/react-m';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ STYLES ============================================

export const TabsRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(2.5),
  minHeight: 32,
}));

export const Tab = styled('button')(({ theme }) => ({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'flex-start',
  gap: 4,
  padding: theme.spacing(0.5, 0, 1),
  border: 0,
  background: 'none',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 14,
  fontWeight: 500,
  letterSpacing: '-0.01em',
  color: theme.vars.palette.text.secondary,
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover:not(:disabled)': { color: theme.vars.palette.text.primary },

  '&[aria-pressed="true"]': { color: theme.vars.palette.text.primary },

  '&:disabled': { cursor: 'not-allowed', color: theme.vars.palette.text.disabled },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 4,
    borderRadius: 4,
  },
}));

export const Underline = styled(m.span)(({ theme }) => ({
  position: 'absolute',
  insetInline: 0,
  bottom: 0,
  height: 2,
  borderRadius: 2,
  backgroundColor: theme.vars.palette.primary.main,
}));

export const SoonMark = styled('span')({
  fontSize: 9,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  marginTop: 1,
});
