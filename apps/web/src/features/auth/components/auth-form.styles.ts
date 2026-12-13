import { styled } from '@mui/material/styles';

export const Form = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));

export const Hint = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.vars.palette.text.secondary,
  fontSize: 13,
  textAlign: 'center',

  '& a': { color: theme.vars.palette.accentText },
}));
