import { styled } from '@mui/material/styles';

// ============================================ STYLES ============================================

export const Chips = styled('ul')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
  margin: 0,
  padding: 0,
  listStyle: 'none',
}));

/** Tinted with its effect's colour, set as `--effect`. */
export const Chip = styled('li')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  height: 34,
  padding: theme.spacing(0, 1.5, 0, 1.25),
  borderRadius: 17,
  fontSize: 13,
  fontWeight: 400,
  color: theme.vars.palette.text.primary,
  backgroundColor: 'color-mix(in srgb, var(--effect) 14%, transparent)',
}));

export const Swatch = styled('span')({
  width: 12,
  height: 12,
  borderRadius: 3,
  backgroundColor: 'var(--effect)',
  boxShadow: 'inset 0 -2px 0 rgb(0 0 0 / 0.18)',
});
