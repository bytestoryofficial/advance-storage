import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

// ============================================ STYLES ============================================

/** Content left, a side column right. Below ~900 px the side column wraps under (or above) it. */
export const ColumnsRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: theme.spacing(5),
}));

export const MainColumn = styled('section')({
  flex: '999 1 560px',
  minWidth: 0,
});

export const SideColumn = styled('div')({
  flex: '1 1 300px',
  maxWidth: 380,
});

export const StickySideColumn = styled(SideColumn)(({ theme }) => ({
  ...pageEntrance(rise, 5),

  [theme.breakpoints.up('md')]: {
    position: 'sticky',
    top: `calc(var(--app-header-height, 0px) + ${theme.spacing(3)})`,
    maxHeight: `calc(100dvh - var(--app-header-height, 0px) - ${theme.spacing(6)})`,
    overflowY: 'auto',
    scrollbarWidth: 'thin',
    scrollbarColor: `${theme.vars.palette.fieldLine} transparent`,
  },
}));

export const FittedSideColumn = styled(StickySideColumn)(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'hidden',
  },
}));

export const PanelSideColumn = styled(StickySideColumn)(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    order: -1,
    maxWidth: 'none',
  },
}));
