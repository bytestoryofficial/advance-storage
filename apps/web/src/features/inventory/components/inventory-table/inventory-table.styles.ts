import { styled } from '@mui/material/styles';
import Link from 'next/link';

export const ItemCell = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));

export const ItemLink = styled(Link)(({ theme }) => ({
  color: theme.vars.palette.text.primary,
  textDecoration: 'none',
  fontWeight: 600,

  '&:hover': { color: theme.vars.palette.accentText },
}));

export const Muted = styled('span')(({ theme }) => ({
  color: theme.vars.palette.text.secondary,
}));

export const Footer = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  marginTop: theme.spacing(2),
}));

/** Readable by screen readers, invisible on screen: a label for the actions column. */
export const VisuallyHidden = styled('span')({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
});
