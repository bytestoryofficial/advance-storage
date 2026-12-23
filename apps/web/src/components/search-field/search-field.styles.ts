import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ STYLES ============================================

export const SearchIconSlot = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  marginRight: theme.spacing(1),
  color: theme.vars.palette.text.secondary,
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '.Mui-focused &': { color: theme.vars.palette.accentText },
  '& svg': { fontSize: 20 },
}));

export const ClearButton = styled('button')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 24,
  height: 24,
  padding: 0,
  border: 0,
  borderRadius: '50%',
  cursor: 'pointer',
  color: theme.vars.palette.text.secondary,
  backgroundColor: theme.vars.palette.surface.hover,
  transition: [
    `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `background-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': {
    color: theme.vars.palette.text.primary,
    backgroundColor: theme.vars.palette.divider,
  },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  '& svg': { fontSize: 16 },
}));

export const KeyHint = styled('kbd')(({ theme }) => ({
  minWidth: 20,
  height: 20,
  padding: theme.spacing(0, 0.75),
  borderRadius: 6,
  border: `1px solid ${theme.vars.palette.divider}`,
  font: 'inherit',
  fontSize: 11,
  lineHeight: '18px',
  textAlign: 'center',
  color: theme.vars.palette.text.secondary,

  '.Mui-focused &': { display: 'none' },
}));

export const NO_NATIVE_CLEAR = {
  '& input::-webkit-search-cancel-button': { WebkitAppearance: 'none' },
  '& input::-webkit-search-decoration': { WebkitAppearance: 'none' },
} as const;
