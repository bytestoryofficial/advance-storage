import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

// ============================================ STYLES ============================================

export const FiltersRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: theme.spacing(3),
  marginTop: theme.spacing(4),
  ...pageEntrance(rise, 4),

  '& > :first-of-type': { flex: '1 1 280px' },
  '& > :nth-of-type(2)': { minWidth: 220 },
}));
