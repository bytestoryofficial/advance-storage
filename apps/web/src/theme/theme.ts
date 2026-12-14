'use client';

import { PaletteOptions } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';

import { COLOR_SCHEME_ATTRIBUTE } from './theme.constants';
import { darkTokens, lightTokens } from './theme.modes';
import { IColorTokens } from './theme.types';

// ============================================ PALETTE ============================================

/** Maps our tokens onto MUI's slots, so MUI components pick them up without extra styling. */
const toPalette = (tokens: IColorTokens): PaletteOptions => ({
  primary: { main: tokens.accent, contrastText: tokens.onAccent },
  error: { main: tokens.danger },
  background: { default: tokens.bg, paper: tokens.card },
  text: { primary: tokens.text, secondary: tokens.muted, disabled: tokens.subtle },
  divider: tokens.line,
  action: { hover: tokens.hover },
  surface: { panel: tokens.panel, hover: tokens.hover },
  fieldLine: tokens.fieldLine,
  accentText: tokens.accentText,
  currency: { sapphire: tokens.sapphire, matix: tokens.matix },
  rarity: tokens.rarity,
});

// ============================================ THEME ============================================

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE },
  colorSchemes: {
    light: { palette: toPalette(lightTokens) },
    dark: { palette: toPalette(darkTokens) },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'var(--font-dm-sans), var(--font-onest), system-ui, sans-serif',
    fontSize: 14,
    h1: {
      fontSize: 'clamp(2.5rem, 4.4vw, 3.75rem)',
      fontWeight: 700,
      letterSpacing: '-0.04em',
      lineHeight: 1,
    },
    h2: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.05 },
    h3: { fontSize: '1.125rem', fontWeight: 600, letterSpacing: '-0.01em' },
    overline: { fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.16em', lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.01em' },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          border: `1px solid ${theme.vars.palette.divider}`,
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          position: 'relative',
          border: `1px solid ${theme.vars.palette.divider}`,
          borderRadius: 8,
          marginBottom: 8,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'transparent' },
        }),
      },
    },
    MuiCssBaseline: {
      styleOverrides: { body: { fontVariantNumeric: 'tabular-nums' } },
    },
  },
});
