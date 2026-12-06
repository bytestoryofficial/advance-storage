import { styled } from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import * as m from 'motion/react-m';
import Link from 'next/link';

import { tokens } from '@/theme/theme';

export const CardItem = styled(m.li)({});

export const CardLink = styled(Link)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  height: '100%',
  padding: theme.spacing(2),
  border: `1px solid ${tokens.line}`,
  borderRadius: 8,
  backgroundColor: tokens.panel,
  color: tokens.text,
  textDecoration: 'none',
  transition: 'border-color 120ms ease, background-color 120ms ease',

  '&:hover': {
    borderColor: tokens.accent,
    backgroundColor: tokens.panelHover,
  },

  '&:focus-visible': {
    outline: `2px solid ${tokens.accent}`,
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

export const CardMeta = styled('p')({
  margin: 0,
  marginTop: 'auto',
  color: tokens.muted,
  fontSize: 12,
});
