import { styled } from '@mui/material/styles';

import { tokens } from '@/theme/theme';

export const Form = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));

export const Hint = styled('p')({
  margin: 0,
  color: tokens.muted,
  fontSize: 13,
  textAlign: 'center',

  '& a': { color: tokens.accent },
});
