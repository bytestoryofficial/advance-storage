import { styled } from '@mui/material/styles';

import { MOBILE_QUERY, SIDEBAR_WIDTH } from './app-shell.constants';

import { tokens } from '@/theme/theme';

export const ShellRoot = styled('div')({
  display: 'grid',
  gridTemplateColumns: `${SIDEBAR_WIDTH}px 1fr`,
  minHeight: '100vh',

  [MOBILE_QUERY]: {
    gridTemplateColumns: '1fr',
    gridTemplateRows: 'auto 1fr',
  },
});

export const Sidebar = styled('aside')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: tokens.panel,
  borderRight: `1px solid ${tokens.line}`,
  padding: theme.spacing(2),
  overflow: 'auto',

  [MOBILE_QUERY]: {
    borderRight: 0,
    borderBottom: `1px solid ${tokens.line}`,
  },
}));

export const Brand = styled('p')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
}));

export const TagLine = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, 2),
  color: tokens.muted,
  fontSize: 12,
}));

export const Main = styled('main')(({ theme }) => ({
  padding: theme.spacing(3),
  minWidth: 0,
}));
