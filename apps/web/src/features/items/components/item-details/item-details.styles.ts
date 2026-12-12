import { styled } from '@mui/material/styles';
import { Skeleton } from '@mui/material';
import Link from 'next/link';

import { tokens } from '@/theme/theme';

export const BackLink = styled(Link)(({ theme }) => ({
  display: 'inline-block',
  marginBottom: theme.spacing(2),
  color: tokens.muted,
  fontSize: 13,
  textDecoration: 'none',

  '&:hover': { color: tokens.accent },
}));

export const Header = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(2),
}));

export const Title = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
}));

/** Label/value pairs: a two-column grid that stays aligned whatever the label length. */
export const Facts = styled('dl')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  gap: theme.spacing(1, 3),
  margin: theme.spacing(0, 0, 4),

  '& dt': { color: tokens.muted },
  '& dd': { margin: 0, display: 'flex', flexWrap: 'wrap', gap: theme.spacing(0.5) },
}));

export const Code = styled('code')({
  fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  fontSize: 13,
});

export const SectionTitle = styled('h2')(({ theme }) => ({
  ...theme.typography.h2,
  margin: theme.spacing(0, 0, 1.5),
}));

export const MutedText = styled('p')({
  margin: 0,
  color: tokens.muted,
});

export const TableLink = styled(Link)({
  color: tokens.text,
  textDecoration: 'none',
  fontWeight: 600,

  '&:hover': { color: tokens.accent },
});

export const ViewerPlaceholder = styled(Skeleton)(({ theme }) => ({
  width: '100%',
  maxWidth: 360,
  height: 'auto',
  aspectRatio: '1 / 1',
  marginBottom: theme.spacing(4),
  borderRadius: 8,
  transform: 'none',
}));
