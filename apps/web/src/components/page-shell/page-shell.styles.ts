import { styled } from '@mui/material/styles';

// ============================================ LAYOUT ============================================

export const ShellRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100dvh',
  overflowX: 'hidden',
  backgroundColor: theme.vars.palette.background.default,
}));

export const ShellHeader = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  padding: theme.spacing(3, 5),

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(2) },
}));

export const HeaderControls = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

export const ShellMain = styled('main')(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(5),
  padding: theme.spacing(1, 3, 1),
}));

export const ShellFooter = styled('footer')(({ theme }) => ({
  ...theme.typography.overline,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
  padding: theme.spacing(2.5, 5, 3),
  fontSize: '0.6rem',
  color: theme.vars.palette.text.secondary,

  [theme.breakpoints.down('sm')]: { padding: theme.spacing(2) },
}));
