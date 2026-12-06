import { styled } from '@mui/material/styles';
import { Skeleton } from '@mui/material';
import { m } from 'motion/react';

import { tokens } from '@/theme/theme';

export const Toolbar = styled('div')(({ theme }) => ({
  marginBottom: theme.spacing(3),
}));

export const Grid = styled(m.ul)(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: theme.spacing(2),
  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
}));

export const CardSkeleton = styled(Skeleton)({
  height: 118,
  borderRadius: 8,
  transform: 'none',
});

export const EmptyText = styled('p')({
  margin: 0,
  color: tokens.muted,
});
