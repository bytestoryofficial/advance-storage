import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

/** Lines shown before «More». */
const CLAMP_LINES: number = 6;

// ============================================ STYLES ============================================

/** The quote mark and the text side by side. */
export const StoryRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: theme.spacing(2),
}));

/** A big slanted quote mark in the accent colour, like the design. */
export const QuoteMark = styled('span')(({ theme }) => ({
  flexShrink: 0,
  marginTop: -2,
  fontSize: 40,
  fontWeight: 900,
  fontStyle: 'italic',
  lineHeight: 0.9,
  color: theme.vars.palette.accentText,
  userSelect: 'none',
}));

export const StoryBody = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1),
  minWidth: 0,
}));

/** Lines break as in the game and paragraphs keep their blank line (`pre-line`); closed, long text stops after six lines. */
export const StoryText = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: 15,
  lineHeight: 1.6,
  // whiteSpace: 'pre-line',
  color: theme.vars.palette.text.primary,

  '&[data-open="false"]': {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: CLAMP_LINES,
    overflow: 'hidden',
  },
}));

export const MoreButton = styled('button')(({ theme }) => ({
  padding: 0,
  border: 0,
  background: 'none',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 600,
  color: theme.vars.palette.accentText,
  transition: `opacity ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { opacity: 0.75 },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 3,
    borderRadius: 4,
  },
}));
