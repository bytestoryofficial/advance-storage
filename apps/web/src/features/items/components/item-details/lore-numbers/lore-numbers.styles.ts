import { styled } from '@mui/material/styles';

// ============================================ SECTION ============================================

export const Intro = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: 12,
  lineHeight: 1.55,
  color: theme.vars.palette.text.secondary,
}));

export const Cards = styled('ul')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  margin: 0,
  padding: 0,
  listStyle: 'none',
}));

// ============================================ CARD ============================================

/** A soft gold wash from the corner when the item beats vanilla. */
export const Card = styled('li')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.25),
  padding: theme.spacing(2, 2.25),
  borderRadius: 16,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.card,

  '&[data-above="true"]': {
    backgroundImage: `radial-gradient(circle at 100% 0%, color-mix(in srgb, ${theme.vars.palette.accentText} 12%, transparent), transparent 60%)`,
  },
}));

export const Head = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
}));

export const Titles = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  minWidth: 0,
});

export const Title = styled('h3')({
  margin: 0,
  fontSize: 15,
  fontWeight: 700,
  letterSpacing: '-0.01em',
});

export const Tags = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
});

/** «Острота VIII», or the comparison in gold. */
export const Tag = styled('span')(({ theme }) => ({
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 400,
  color: theme.vars.palette.text.secondary,
  backgroundColor: theme.vars.palette.action.hover,

  '&[data-tone="gold"]': {
    color: theme.vars.palette.accentText,
    backgroundColor: `color-mix(in srgb, ${theme.vars.palette.accentText} 14%, transparent)`,
  },
}));

export const BigValue = styled('span')(({ theme }) => ({
  flexShrink: 0,
  fontSize: 26,
  fontWeight: 700,
  lineHeight: 1,
  letterSpacing: '-0.03em',
  fontVariantNumeric: 'tabular-nums',

  '&[data-above="true"]': { color: theme.vars.palette.accentText },
}));

export const Explain = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: 13,
  lineHeight: 1.55,
  color: theme.vars.palette.text.secondary,
}));

// ============================================ BARS ============================================

/** Two rows, «This item» over «Vanilla max», sharing one scale. */
export const Bars = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  alignItems: 'center',
  columnGap: theme.spacing(1.5),
  rowGap: theme.spacing(0.75),
  paddingTop: theme.spacing(0.5),
}));

export const BarLabel = styled('span')(({ theme }) => ({
  fontSize: 11,
  color: theme.vars.palette.text.secondary,
  whiteSpace: 'nowrap',
}));

export const Track = styled('span')(({ theme }) => ({
  position: 'relative',
  height: 6,
  borderRadius: 3,
  overflow: 'hidden',
  backgroundColor: theme.vars.palette.action.hover,
}));

/** Width comes from `--fill`; gold for the item when it beats vanilla. */
export const Fill = styled('span')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  width: 'var(--fill)',
  borderRadius: 3,
  backgroundColor: theme.vars.palette.text.secondary,

  '&[data-tone="item"]': { backgroundColor: theme.vars.palette.text.primary },
  '&[data-tone="gold"]': { backgroundColor: theme.vars.palette.accentText },
}));

export const BarValue = styled('span')({
  fontSize: 12,
  fontWeight: 600,
  textAlign: 'right',
  fontVariantNumeric: 'tabular-nums',
});
