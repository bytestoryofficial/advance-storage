import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

export const Form = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));

export const Hint = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.vars.palette.text.secondary,
  fontSize: 14,
  textAlign: 'center',

  '& a': {
    color: theme.vars.palette.accentText,
    fontWeight: 600,
    textDecoration: 'underline',
    textDecorationColor: 'transparent',
    textUnderlineOffset: 3,
    transition: `text-decoration-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  },
  '& a:hover, & a:focus-visible': { textDecorationColor: 'currentColor' },
}));
