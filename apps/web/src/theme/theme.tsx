'use client';

import { PaletteOptions } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';

import { CHECKBOX_BOX_CLASS, CheckboxCheckedIcon, CheckboxIcon } from './theme.icons';
import { COLOR_SCHEME_ATTRIBUTE } from './theme.constants';
import { DURATION_MS, EASE_OUT_CSS } from './theme.motion';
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
  surface: { panel: tokens.panel, card: tokens.card, hover: tokens.hover },
  fieldLine: tokens.fieldLine,
  accentText: tokens.accentText,
  currency: { sapphire: tokens.sapphire, matix: tokens.matix },
  rarity: tokens.rarity,
  placeholder: tokens.placeholder,
  success: { main: tokens.success },
  prismatic: tokens.prismatic,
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
      styleOverrides: {
        root: ({ theme }) => ({
          fontWeight: 600,
          variants: [
            {
              props: { variant: 'pill' },
              style: {
                minHeight: 52,
                padding: theme.spacing(0, 0.75, 0, 2.75),
                borderRadius: 999,
                justifyContent: 'space-between',
                gap: theme.spacing(2),
                fontSize: '0.9375rem',
                backgroundColor: theme.vars.palette.primary.main,
                color: theme.vars.palette.primary.contrastText,

                '& .MuiButton-endIcon': {
                  margin: 0,
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  backgroundColor: theme.vars.palette.primary.contrastText,
                  color: theme.vars.palette.primary.main,
                  transition: `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
                },

                '&:hover': { backgroundColor: theme.vars.palette.primary.main },
                '&:hover .MuiButton-endIcon': { transform: 'translateX(6px)' },

                '&.Mui-focusVisible': {
                  outline: `2px solid ${theme.vars.palette.accentText}`,
                  outlineOffset: 3,
                },

                '&.Mui-disabled': {
                  backgroundColor: theme.vars.palette.action.disabledBackground,
                  color: theme.vars.palette.text.disabled,
                },

                '@media (prefers-reduced-motion: reduce)': {
                  '& .MuiButton-endIcon': { transition: 'none' },
                },
              },
            },
            {
              props: { variant: 'pill', color: 'inherit' },
              style: {
                backgroundColor: 'transparent',
                color: theme.vars.palette.text.primary,
                boxShadow: `inset 0 0 0 1px ${theme.vars.palette.divider}`,
                transition: `box-shadow ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

                '& .MuiButton-endIcon': {
                  backgroundColor: theme.vars.palette.text.primary,
                  color: theme.vars.palette.background.paper,
                },

                '&:hover': {
                  backgroundColor: 'transparent',
                  boxShadow: `inset 0 0 0 1px ${theme.vars.palette.text.primary}`,
                },
              },
            },
          ],
        }),
      },
    },

    MuiInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontSize: '1rem',
          paddingBlock: theme.spacing(0.5),

          '&::before': {
            borderBottomColor: theme.vars.palette.fieldLine,
            transition: `border-bottom-color ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
          },

          '&:hover:not(.Mui-disabled, .Mui-error)::before': {
            borderBottom: `1px solid ${theme.vars.palette.text.primary}`,
          },

          '&::after': {
            borderBottomColor: theme.vars.palette.accentText,
            transition: `transform ${DURATION_MS.state + 100}ms ${EASE_OUT_CSS}`,
          },

          '& input::placeholder': {
            color: theme.vars.palette.placeholder,
            opacity: 1,
          },
        }),
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        standard: ({ theme }) => ({
          ...theme.typography.overline,
          color: theme.vars.palette.text.secondary,
          fontSize: '0.75rem',
          '&.Mui-focused': { color: theme.vars.palette.accentText },
        }),
      },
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

    MuiCheckbox: {
      defaultProps: {
        icon: <CheckboxIcon />,
        checkedIcon: <CheckboxCheckedIcon />,
        disableRipple: true,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          '&:hover': { backgroundColor: 'transparent' },

          [`&:hover:not(.Mui-checked) .${CHECKBOX_BOX_CLASS}`]: {
            borderColor: theme.vars.palette.text.primary,
          },

          [`&.Mui-focusVisible .${CHECKBOX_BOX_CLASS}`]: {
            outlineColor: theme.vars.palette.accentText,
          },

          [`&.Mui-disabled .${CHECKBOX_BOX_CLASS}`]: { opacity: 0.5 },
        }),
      },
    },

    MuiFormControlLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          [`&:hover .MuiCheckbox-root:not(.Mui-checked) .${CHECKBOX_BOX_CLASS}`]: {
            borderColor: theme.vars.palette.text.primary,
          },
        }),
      },
    },
  },

  transitions: {
    easing: { easeInOut: EASE_OUT_CSS, easeOut: EASE_OUT_CSS },
    duration: {
      shortest: DURATION_MS.hover,
      shorter: DURATION_MS.hover,
      short: DURATION_MS.state,
      standard: DURATION_MS.state,
    },
  },
});
