import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';

export const AuthRoot = styled('div')(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  minHeight: '100vh',
  padding: theme.spacing(2),
  backgroundColor: theme.vars.palette.background.default,
}));

export const AuthCard = styled(Paper)(({ theme }) => ({
  width: '100%',
  maxWidth: 380,
  padding: theme.spacing(4),
}));

export const AuthTitle = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: theme.spacing(0, 0, 0.5),
}));

export const AuthSubtitle = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, 3),
  color: theme.vars.palette.text.secondary,
}));
