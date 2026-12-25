import { styled } from '@mui/material/styles';

// ============================================ STYLES ============================================

export const TipRow = styled('p')(({ theme }) => ({
  whiteSpace: 'pre-line',
  display: 'flex',
  alignItems: 'flex-start',
  gap: theme.spacing(1.25),
  margin: 0,
  padding: theme.spacing(1.5, 1.75),
  borderRadius: 14,
  fontSize: 14,
  lineHeight: 1.55,
  color: theme.vars.palette.text.primary,
  backgroundColor: theme.vars.palette.surface.hover,

  '& svg': {
    flexShrink: 0,
    marginTop: 1,
    fontSize: 18,
    color: theme.vars.palette.accentText,
  },
}));
