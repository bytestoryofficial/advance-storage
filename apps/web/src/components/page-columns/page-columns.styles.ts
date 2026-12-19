import { styled } from '@mui/material/styles';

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

/**
 * A side column that stays in view while the content scrolls (the inventory's inspect panel).
 * On narrow screens it moves *above* the content instead: there is no "beside" to stick to.
 */
export const StickySideColumn = styled(SideColumn)(({ theme }) => ({
  position: 'sticky',
  top: theme.spacing(3),

  [theme.breakpoints.down('md')]: {
    position: 'static',
    order: -1,
    maxWidth: 'none',
  },
}));
