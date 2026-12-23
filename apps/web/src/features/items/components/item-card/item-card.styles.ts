import { styled } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import Link from 'next/link';

import { prismaticFrame, rarityFill, rarityVariables } from '@/theme/theme.rarity';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CARD ============================================

export const CardRoot = styled('article')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflow: 'hidden',
  borderRadius: 14,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.card,
  transition: [
    `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': {
    transform: 'translateY(-6px)',
    borderColor: theme.vars.palette.accentText,
  },

  // Keyboard focus anywhere inside (the name or the + button) outlines the whole card
  '&:has(:focus-visible)': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  // Selected (inventory): outlined and glowing in its own rarity colour
  '&:has(button[aria-pressed="true"])': {
    borderColor: 'var(--rarity)',
    boxShadow: '0 0 0 1px var(--rarity), 0 12px 32px -14px var(--rarity)',
  },

  ...rarityVariables(theme),
  ...prismaticFrame(theme),

  '@media (prefers-reduced-motion: reduce)': {
    transition: `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    '&:hover': { transform: 'none' },
  },
}));

/** The card's name, stretched over the whole card by `::after`. Shared by the link and the button. */
const stretchedName = {
  overflow: 'hidden',
  color: 'inherit',
  fontSize: 14,
  fontWeight: 500,
  letterSpacing: '-0.01em',
  lineHeight: 1.3,
  textDecoration: 'none',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',

  '&::after': { content: '""', position: 'absolute', inset: 0 },
  '&:focus-visible': { outline: 'none' },
} as const;

/** The catalog card's name: a link to the item page, covering the whole card. */
export const NameLink = styled(Link)(stretchedName);

export const NameText = styled('span')({
  ...stretchedName,
  '&::after': { content: 'none' },
});

/** The inventory card's name: a button that selects the card, covering the whole card. */
export const NameButton = styled('button')({
  ...stretchedName,
  padding: 0,
  border: 0,
  background: 'none',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
});

export const AddButton = styled(ButtonBase)(({ theme }) => ({
  position: 'relative',
  zIndex: 1,
  flexShrink: 0,
  width: 30,
  height: 30,
  borderRadius: '50%',
  backgroundColor: theme.vars.palette.primary.main,
  color: theme.vars.palette.primary.contrastText,
  opacity: 0,
  transform: 'scale(0.6)',
  transition: [
    `opacity ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  'article:hover &': { opacity: 1, transform: 'none' },
  '@media (hover: none)': { opacity: 1, transform: 'none' },

  '&:active': { transform: 'scale(0.9)' },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },

  '& svg': { fontSize: 18 },
}));

export const OwnedBadge = styled('span')(({ theme }) => ({
  position: 'absolute',
  top: 10,
  right: 10,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 2,
  height: 20,
  padding: theme.spacing(0, 0.75),
  borderRadius: 10,
  fontSize: 11,
  fontWeight: 700,
  color: theme.vars.palette.success.main,
  backgroundColor: `color-mix(in srgb, ${theme.vars.palette.success.main} 16%, transparent)`,

  '& svg': { fontSize: 13 },
}));

/** Top-right corner: a small yellow price tag on copies listed for sale (inventory). */
export const ForSaleMark = styled('span')(({ theme }) => ({
  position: 'absolute',
  top: 10,
  right: 10,
  display: 'grid',
  placeItems: 'center',
  width: 22,
  height: 22,
  borderRadius: '50%',
  backgroundColor: theme.vars.palette.primary.main,
  color: theme.vars.palette.primary.contrastText,

  '& svg': { fontSize: 13 },
}));

export const CaseName = styled('span')(({ theme }) => ({
  overflow: 'hidden',
  fontSize: 12,
  lineHeight: 1.3,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: theme.vars.palette.text.secondary,
}));

export const MoreCases = styled('span')(({ theme }) => ({
  marginLeft: 4,
  color: theme.vars.palette.text.disabled,
}));

// ============================================ ICON AREA ============================================

export const IconArea = styled('div')({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  height: 124,
});

export const TagSlot = styled('div')({
  position: 'absolute',
  top: 10,
  left: 10,
});

export const RarityLine = styled('span')(({ theme }) => ({
  position: 'absolute',
  insetInline: 12,
  bottom: 0,
  height: 2,
  borderRadius: 2,

  ...rarityFill(theme),
}));

// ============================================ BODY ============================================

export const Body = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  padding: theme.spacing(1.5, 1.75, 1.75),
}));

export const Footer = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  minHeight: 30,
});

export const Meta = styled('span')(({ theme }) => ({
  fontSize: 12,
  color: theme.vars.palette.text.secondary,
}));
