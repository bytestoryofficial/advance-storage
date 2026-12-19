import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import * as m from 'motion/react-m';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { rarityVariables } from '@/theme/theme.rarity';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const STAGE_HEIGHT_PX: number = 300;

// ============================================ PANEL ============================================

export const PanelRoot = styled('aside')(({ theme }) => ({
  overflow: 'hidden',
  borderRadius: 14,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.panel,
  // Next to the first cards: title 0–3, toolbar 4
  ...pageEntrance(rise, 5),
  ...rarityVariables(theme),
}));

// ============================================ STAGE ============================================

/** The preview area: the model (or the big icon) on a glow in the item's rarity colour. */
export const Stage = styled('div')({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  height: STAGE_HEIGHT_PX,
  background:
    'radial-gradient(circle at 50% 60%, color-mix(in srgb, var(--rarity) 24%, transparent) 0%, transparent 65%)',
});

export const StageTag = styled('div')({
  position: 'absolute',
  top: 16,
  left: 16,
  zIndex: 1,
});

export const StageKind = styled('span')(({ theme }) => ({
  ...theme.typography.overline,
  position: 'absolute',
  top: 18,
  right: 16,
  zIndex: 1,
  fontSize: '0.6rem',
  color: theme.vars.palette.text.secondary,
}));

export const StageLine = styled('span')({
  position: 'absolute',
  insetInline: 0,
  bottom: 0,
  height: 3,
  backgroundColor: 'var(--rarity)',
});

// ============================================ DETAILS ============================================

/** Re-keyed per item, so every new selection fades and rises in. */
export const Details = styled(m.div)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2.5),
  padding: theme.spacing(2.75, 3, 3),
}));

export const Name = styled('h2')(({ theme }) => ({
  ...theme.typography.h2,
  margin: 0,
  fontSize: 26,
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
  overflowWrap: 'anywhere',
}));

export const Where = styled('p')(({ theme }) => ({
  margin: theme.spacing(0.75, 0, 0),
  color: theme.vars.palette.text.secondary,
}));

export const Facts = styled('dl')({ margin: 0 });

export const Fact = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  padding: theme.spacing(1.25, 0),
  borderTop: `1px solid ${theme.vars.palette.divider}`,

  '&:last-of-type': { borderBottom: `1px solid ${theme.vars.palette.divider}` },

  '& dt': { color: theme.vars.palette.text.secondary },
  '& dd': { margin: 0, fontWeight: 600, textAlign: 'right' },
  '& dd[data-for-sale="true"]': { color: theme.vars.palette.accentText },
}));

export const Empty = styled('p')(({ theme }) => ({
  margin: 0,
  padding: theme.spacing(6, 3),
  textAlign: 'center',
  color: theme.vars.palette.text.secondary,
}));

// ============================================ ACTIONS ============================================

export const Actions = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1),

  '& > .MuiButton-root': { flex: '1 1 auto' },
}));

/** The round red remove button: quiet until hovered, so it never competes with the main action. */
export const RemoveButton = styled(IconButton)(({ theme }) => ({
  width: 46,
  height: 46,
  border: `1px solid ${theme.vars.palette.divider}`,
  color: theme.vars.palette.error.main,
  transition: [
    `background-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),

  '&:hover': {
    borderColor: theme.vars.palette.error.main,
    backgroundColor: `color-mix(in srgb, ${theme.vars.palette.error.main} 12%, transparent)`,
  },
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));

export const ActionError = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: 13,
  color: theme.vars.palette.error.main,
}));
