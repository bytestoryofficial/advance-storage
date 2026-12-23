import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

export const ResetButton = styled('button')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  maxWidth: 130,
  gap: 6,
  height: 34,
  padding: theme.spacing(0, 1.75, 0, 1.25),
  border: `1px solid ${theme.vars.palette.divider}`,
  borderRadius: 17,
  background: 'transparent',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 600,
  color: theme.vars.palette.text.secondary,
  whiteSpace: 'nowrap',
  transition: [
    `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': {
    color: theme.vars.palette.text.primary,
    borderColor: theme.vars.palette.text.primary,
  },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  '& svg': { fontSize: 17 },
}));
