import { styled } from '@mui/material/styles';

// ============================================ STYLES ============================================

export const TagRoot = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  height: 20,
  padding: theme.spacing(0, 1),
  borderRadius: 10,
  fontSize: 10,
  fontWeight: 600,
  lineHeight: 1,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',

  '&[data-tone="accent"]': {
    color: theme.vars.palette.accentText,
    backgroundColor: `rgba(${theme.vars.palette.primary.mainChannel} / 0.14)`,
  },

  '&[data-tone="neutral"]': {
    color: theme.vars.palette.text.secondary,
    backgroundColor: theme.vars.palette.surface.hover,
  },
}));
