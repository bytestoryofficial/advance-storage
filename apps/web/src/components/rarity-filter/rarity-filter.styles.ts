import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';
import { rarityFill, rarityVariables } from '@/theme/theme.rarity';

// ============================================ LAYOUT ============================================

export const FilterRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  gap: theme.spacing(1.5),
  marginTop: '20px',
}));

export const Eyebrow = styled('h3')(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

export const Chips = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(0.75),
}));

// ============================================ CHIP ============================================

export const Chip = styled(ButtonBase)(({ theme }) => ({
  ...rarityVariables(theme),
  padding: theme.spacing(0.625, 1.5),
  borderRadius: 12,
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
  color: 'var(--rarity)',
  backgroundColor: 'color-mix(in srgb, var(--rarity) 14%, transparent)',
  transition: [
    `background-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `opacity ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': { backgroundColor: 'color-mix(in srgb, var(--rarity) 26%, transparent)' },

  '&[data-active="true"]': {
    color: theme.vars.palette.background.default,
    ...rarityFill(theme),
  },
  '&[data-active="true"][data-rarity="prismatic"]': {
    ...rarityFill(theme),
    color: '#2A1F3D',
    ...theme.applyStyles('light', { color: '#FFFFFF' }),
  },
  '[data-has-active="true"] > &:not([data-active="true"])': { opacity: 0.55 },
  '[data-has-active="true"] > &:not([data-active="true"]):hover': { opacity: 1 },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));
