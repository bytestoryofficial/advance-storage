import Chip from '@mui/material/Chip';
import { styled } from '@mui/material/styles';
import Link from 'next/link';

export const BackLink = styled(Link)(({ theme }) => ({
  display: 'inline-block',
  marginBottom: theme.spacing(2),
  color: theme.vars.palette.text.secondary,
  fontSize: 13,
  textDecoration: 'none',

  '&:hover': { color: theme.vars.palette.accentText },
}));

export const Header = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(0.5),
}));

export const Title = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
}));

export const KindChip = styled(Chip)({});

export const Subtitle = styled('p')(({ theme }) => ({
  margin: theme.spacing(0, 0, 3),
  color: theme.vars.palette.text.secondary,
  fontSize: 13,
}));

export const EditionTabsWrap = styled('div')(({ theme }) => ({
  marginBottom: theme.spacing(2),
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
}));
