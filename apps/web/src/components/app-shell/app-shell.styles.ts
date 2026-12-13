import { styled } from '@mui/material/styles';

import { MOBILE_QUERY, SIDEBAR_WIDTH } from './app-shell.constants';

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
  backgroundColor: theme.vars.palette.surface.panel,
  borderRight: `1px solid ${theme.vars.palette.divider}`,
  padding: theme.spacing(2),
  overflow: 'auto',

  [MOBILE_QUERY]: {
    borderRight: 0,
    borderBottom: `1px solid ${theme.vars.palette.divider}`,
  },
}));

export const Brand = styled('p')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
}));

export const TagLine = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, 2),
  color: theme.vars.palette.text.secondary,
  fontSize: 12,
}));

export const Main = styled('main')(({ theme }) => ({
  padding: theme.spacing(3),
  minWidth: 0,
}));
