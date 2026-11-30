'use client';

import { createTheme } from '@mui/material';

// ============================================ TOKENS ============================================

/** The 3D viewer prototype's palette: dark neutral surfaces with a gold accent. */
export const tokens = {
  bg: '#16161c',
  panel: '#22222b',
  panelHover: '#2c2c36',
  line: '#34343f',
  text: '#ecebf2',
  muted: '#9a99a8',
  accent: '#ffd36e',
  accentSoft: '#2c2a22',
} as const;

// ============================================ THEME ============================================

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'dark',
    primary: { main: tokens.accent, contrastText: tokens.bg },
    background: { default: tokens.bg, paper: tokens.panel },
    text: { primary: tokens.text, secondary: tokens.muted },
    divider: tokens.line,
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'var(--font-inter), system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontSize: 14,
    h1: { fontSize: '1.5rem', fontWeight: 600 },
    h2: { fontSize: '1.125rem', fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none', border: `1px solid ${tokens.line}` } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          position: 'relative',
          border: `1px solid ${tokens.line}`,
          borderRadius: 8,
          marginBottom: 8,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'transparent' },
        },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: tokens.line } } },
  },
});
