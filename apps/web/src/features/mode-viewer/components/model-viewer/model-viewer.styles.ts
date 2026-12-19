import Skeleton from '@mui/material/Skeleton';
import { styled } from '@mui/material/styles';

export const Stage = styled('div')(({ theme }) => ({
  position: 'relative',
  width: '100%',
  maxWidth: 360,
  aspectRatio: '1 / 1',
  marginBottom: theme.spacing(4),
  border: `1px solid ${theme.vars.palette.divider}`,
  borderRadius: 8,
  backgroundColor: theme.vars.palette.surface.panel,
  overflow: 'hidden',

  // Fill mode: the parent decides the size and the frame (the inventory panel)
  '&[data-fill="true"]': {
    position: 'absolute',
    inset: 0,
    maxWidth: 'none',
    aspectRatio: 'auto',
    margin: 0,
    border: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
}));

export const CanvasHost = styled('div')({
  position: 'absolute',
  inset: 0,

  '& canvas': {
    display: 'block',
    width: '100%',
    height: '100%',
    cursor: 'grab',
  },

  '& canvas:active': { cursor: 'grabbing' },
});

export const StageSkeleton = styled(Skeleton)({
  position: 'absolute',
  inset: 0,
  height: '100%',
  transform: 'none',
});

export const Fallback = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, 4),
  color: theme.vars.palette.text.secondary,
}));
