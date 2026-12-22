import { styled } from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import * as m from 'motion/react-m';
import Link from 'next/link';

export const CardItem = styled(m.li)({});

export const CardLink = styled(Link)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  height: '100%',
  padding: theme.spacing(2),
  border: `1px solid ${theme.vars.palette.divider}`,
  borderRadius: 8,
  backgroundColor: theme.vars.palette.surface.panel,
  color: theme.vars.palette.text.primary,
  textDecoration: 'none',
  transition: 'border-color 120ms ease, background-color 120ms ease',

  '&:hover': {
    borderColor: theme.vars.palette.primary.main,
    backgroundColor: theme.vars.palette.surface.hover,
  },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

export const KindChip = styled(Chip)({
  alignSelf: 'flex-start',
});

export const CardTitle = styled('h2')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
}));

export const CardMeta = styled('p')(({ theme }) => ({
  margin: 0,
  marginTop: 'auto',
  color: theme.vars.palette.text.secondary,
  fontSize: 12,
}));
