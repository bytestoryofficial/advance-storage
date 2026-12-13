import { styled } from '@mui/material/styles';
import Link from 'next/link';

export const ItemLink = styled(Link)(({ theme }) => ({
  color: theme.vars.palette.text.primary,
  textDecoration: 'none',
  fontWeight: 600,

  '&:hover': { color: theme.vars.palette.accentText },
}));

export const MutedCell = styled('span')(({ theme }) => ({
  color: theme.vars.palette.text.secondary,
}));

export const ItemCell = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));
