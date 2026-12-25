import { styled } from '@mui/material/styles';

// ============================================ LIST ============================================

export const Rows = styled('ul')({
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

/** Name on the left, level bars and the status on the right, a line between rows. */
export const Row = styled('li')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto 124px',
  alignItems: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(1.5, 0),
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
}));

export const Name = styled('span')({
  overflow: 'hidden',
  fontSize: 14,
  fontWeight: 400,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const Level = styled('span')(({ theme }) => ({
  marginLeft: theme.spacing(0.75),
  fontWeight: 500,
  color: theme.vars.palette.text.secondary,
}));

// ============================================ BARS ============================================

export const Bars = styled('span')({
  display: 'flex',
  gap: 4,
});

/** One level: filled up to the item's level, gold past vanilla's max, dim above it. */
export const Bar = styled('span')(({ theme }) => ({
  width: 14,
  height: 4,
  borderRadius: 2,
  backgroundColor: theme.vars.palette.divider,

  '&[data-state="on"]': { backgroundColor: theme.vars.palette.text.primary },
  '&[data-state="over"]': { backgroundColor: theme.vars.palette.accentText },
}));

/** MAX LEVEL, +2 OVER MAX or 3 / 5, right-aligned under one width so the bars line up. */
export const Status = styled('span')(({ theme }) => ({
  justifySelf: 'end',
  fontSize: 10,
  fontWeight: 400,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  color: theme.vars.palette.text.secondary,

  '&[data-kind="over"]': { color: theme.vars.palette.accentText },
}));
