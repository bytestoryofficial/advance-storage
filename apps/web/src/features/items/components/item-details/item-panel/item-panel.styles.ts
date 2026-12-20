import { styled } from '@mui/material/styles';
import Link from 'next/link';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ PANEL ============================================

export const PanelRoot = styled('aside')(({ theme }) => ({
  flex: '1 1 340px',
  maxWidth: 460,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3.25),
}));

/** The small uppercase heading every panel section starts with. */
export const SectionLabel = styled('h2')(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

// ============================================ TITLE ============================================

export const TitleBlock = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.75),
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.title),
}));

export const Eyebrow = styled('p')(({ theme }) => ({
  ...theme.typography.overline,
  margin: 0,
  color: theme.vars.palette.text.secondary,
}));

/** Long names wrap anywhere instead of pushing the panel wider. */
export const Title = styled('h1')(({ theme }) => ({
  ...theme.typography.h1,
  margin: 0,
  fontSize: 'clamp(2.5rem, 4vw, 3.5rem)',
  lineHeight: 0.98,
  letterSpacing: '-0.04em',
  overflowWrap: 'anywhere',
}));

// ============================================ META ============================================

export const Meta = styled('p')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1),
  margin: 0,
  fontWeight: 500,
  color: theme.vars.palette.text.secondary,
}));

/** The item's type, linking to the catalog filtered by it. Looks like the catalog's type chip. */
export const KindLink = styled(Link)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  height: 28,
  padding: theme.spacing(0, 1.25, 0, 1),
  borderRadius: 14,
  border: `1px solid ${theme.vars.palette.divider}`,
  color: theme.vars.palette.text.primary,
  fontSize: 12,
  textDecoration: 'none',
  transition: `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover': { borderColor: theme.vars.palette.fieldLine },

  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));

/** 16 px pixel art, kept sharp. */
export const KindIcon = styled('img')({
  width: 16,
  height: 16,
  imageRendering: 'pixelated',
});

export const CaseName = styled('span')(({ theme }) => ({
  fontWeight: 600,
  color: theme.vars.palette.text.primary,
}));
