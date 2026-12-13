import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { tokens } from '@/theme/theme';

export const ItemCell = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));

export const ItemLink = styled(Link)({
  color: tokens.text,
  textDecoration: 'none',
  fontWeight: 600,

  '&:hover': { color: tokens.accent },
});

export const Muted = styled('span')({
  color: tokens.muted,
});

export const Footer = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  marginTop: theme.spacing(2),
}));
