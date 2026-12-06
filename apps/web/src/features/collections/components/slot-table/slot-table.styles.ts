import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { tokens } from '@/theme/theme';

export const ItemLink = styled(Link)({
  color: tokens.text,
  textDecoration: 'none',
  fontWeight: 600,

  '&:hover': { color: tokens.accent },
});

export const MutedCell = styled('span')({
  color: tokens.muted,
});
