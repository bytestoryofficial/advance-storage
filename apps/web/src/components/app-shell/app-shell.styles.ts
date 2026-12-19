import { styled, type Theme } from '@mui/material/styles';

import { appEntrance } from '@/lib/motion/app-reveal';
import { rise } from '@/lib/motion/motion-entrance';

import { CONTENT_MAX_WIDTH_PX, HEADER_HEIGHT_PX, TICKER_HEIGHT_PX } from './app-shell.constants';
import { WORDMARK_CLASS } from '../logo/logo.styles';

// ============================================ HELPERS ============================================

/**
 * The centred content column shared by header, main and footer, so their edges line up.
 * Side padding shrinks on phones.
 *
 * @param theme - The MUI theme, for spacing and breakpoints.
 */
const container = (theme: Theme) => ({
  width: '100%',
  maxWidth: CONTENT_MAX_WIDTH_PX,
  marginInline: 'auto',
  paddingInline: theme.spacing(5),

  [theme.breakpoints.down('sm')]: { paddingInline: theme.spacing(2) },
});
// ============================================ LAYOUT ============================================

export const ShellRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100dvh',
  backgroundColor: theme.vars.palette.background.default,

  [theme.breakpoints.up('md')]: {
    '--app-header-height': `${HEADER_HEIGHT_PX + TICKER_HEIGHT_PX}px`,
  },
}));

export const HeaderBar = styled('div')(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    position: 'sticky',
    top: 0,
    zIndex: theme.zIndex.appBar,
    backgroundColor: theme.vars.palette.background.default,
  },
}));

export const ShellHeader = styled('header')(({ theme }) => ({
  ...container(theme),
  display: 'grid',
  gridTemplateAreas: '"logo nav end"',
  gridTemplateColumns: 'auto auto 1fr',
  alignItems: 'center',
  gap: theme.spacing(3),
  paddingBlock: theme.spacing(3),

  '& > :nth-child(1)': appEntrance(rise, 0),
  '& > :nth-child(2)': appEntrance(rise, 1),
  '& > :nth-child(3)': { gridArea: 'end' },

  [theme.breakpoints.down('md')]: {
    gridTemplateAreas: '"logo end" "nav nav"',
    gridTemplateColumns: 'auto 1fr',
    rowGap: theme.spacing(2),
    paddingBlock: theme.spacing(2),
  },

  // Phones: the mark alone, so logo + controls fit in one row at 360 px
  [theme.breakpoints.down('sm')]: {
    columnGap: theme.spacing(1.5),
    [`& .${WORDMARK_CLASS}`]: { display: 'none' },
  },
}));

export const HeaderEnd = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifySelf: 'end',
  gap: theme.spacing(1),

  '& > :nth-child(1)': appEntrance(rise, 2),
  '& > :nth-child(2)': appEntrance(rise, 3),
  '& > :nth-child(3)': appEntrance(rise, 4),
}));

export const ShellMain = styled('main')(({ theme }) => ({
  ...container(theme),
  flex: 1,
  minWidth: 0,
  paddingBlock: theme.spacing(6, 4),

  [theme.breakpoints.down('sm')]: { paddingBlock: theme.spacing(4, 3) },
}));

export const ShellFooter = styled('footer')(({ theme }) => ({
  ...container(theme),
  ...theme.typography.overline,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
  paddingBlock: theme.spacing(3, 3.5),
  borderTop: `1px solid ${theme.vars.palette.divider}`,
  fontSize: '0.6rem',
  color: theme.vars.palette.text.secondary,
}));
