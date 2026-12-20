import ButtonBase from '@mui/material/ButtonBase';
import { keyframes, styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ CONSTANTS ============================================

/** One fixed height for every item, whatever the panel beside it holds. */
export const STAGE_HEIGHT_PX: number = 640;

/** One square of the floor grid. */
const FLOOR_CELL_PX: number = 56;

/** One breath of the glow, out and back. */
const GLOW_MS: number = 2400;

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

const breathe = keyframes({
  from: { opacity: 0.7 },
  to: { opacity: 1 },
});

// ============================================ STAGE ============================================

/**
 * The stage. On wide screens it is sticky: it stays in view while the panel beside it scrolls,
 * and stops at the bottom of the row, so it ends level with the panel and leaves no gap
 * above «More from». It is never taller than the visible area under the app header.
 */
export const StageRoot = styled('div')(({ theme }) => ({
  position: 'relative',
  flex: '999 1 560px',
  minWidth: 0,
  height: STAGE_HEIGHT_PX,
  overflow: 'hidden',
  borderRadius: 28,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.card,
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.stage),

  [theme.breakpoints.up('md')]: {
    position: 'sticky',
    top: `calc(var(--app-header-height, 0px) + ${theme.spacing(3)})`,
    height: `min(${STAGE_HEIGHT_PX}px, calc(100dvh - var(--app-header-height, 0px) - ${theme.spacing(6)}))`,
  },

  '&:fullscreen': { height: '100%', borderRadius: 0, border: 0 },
}));

// ============================================ SCENERY ============================================

/** A slow breathing light in the item's rarity colour, behind the model. */
export const Glow = styled('div')({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  background:
    'radial-gradient(circle at 50% 44%, color-mix(in srgb, var(--rarity) 34%, transparent) 0%, transparent 58%)',
  animation: `${breathe} ${GLOW_MS}ms ease-in-out infinite alternate`,

  [reducedMotion]: { animation: 'none' },
});

/** A grid floor in perspective, fading out towards the edges. */
export const Floor = styled('div')(({ theme }) => ({
  position: 'absolute',
  left: '-20%',
  right: '-20%',
  bottom: '-8%',
  height: '46%',
  pointerEvents: 'none',
  backgroundImage: [
    `linear-gradient(${theme.vars.palette.divider} 1px, transparent 1px)`,
    `linear-gradient(90deg, ${theme.vars.palette.divider} 1px, transparent 1px)`,
  ].join(', '),
  backgroundSize: `${FLOOR_CELL_PX}px ${FLOOR_CELL_PX}px`,
  transform: 'perspective(520px) rotateX(64deg)',
  transformOrigin: '50% 100%',
  maskImage: 'radial-gradient(ellipse at 50% 30%, #000 0%, transparent 62%)',
}));

/** A soft contact shadow under the model, so it stands on the floor. */
export const FloorShadow = styled('div')(({ theme }) => ({
  position: 'absolute',
  left: '50%',
  bottom: '13%',
  width: 260,
  height: 28,
  borderRadius: '50%',
  transform: 'translateX(-50%)',
  pointerEvents: 'none',
  background: `radial-gradient(ellipse, color-mix(in srgb, ${theme.vars.palette.text.primary} 30%, transparent) 0%, transparent 70%)`,
}));

// ============================================ OVERLAYS ============================================

export const Badges = styled('div')(({ theme }) => ({
  position: 'absolute',
  top: 20,
  left: 20,
  zIndex: 1,
  display: 'flex',
  gap: theme.spacing(1),
}));

export const Hint = styled('p')(({ theme }) => ({
  position: 'absolute',
  right: 20,
  bottom: 18,
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  margin: 0,
  padding: theme.spacing(1, 1.75),
  borderRadius: 18,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.background.default,
  fontSize: 12,
  fontWeight: 600,
  color: theme.vars.palette.text.secondary,
  pointerEvents: 'none',

  '& svg': { fontSize: 16 },

  [theme.breakpoints.down('sm')]: { display: 'none' },
}));

/** No model in the pack: the plain icon, large, with a short note. */
export const NoModel = styled('div')(({ theme }) => ({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeContent: 'center',
  justifyItems: 'center',
  gap: theme.spacing(2),
  color: theme.vars.palette.text.secondary,
}));

// ============================================ FULL SCREEN ============================================

export const ToolButton = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 1,
  width: 44,
  height: 44,
  borderRadius: '50%',
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.background.default,
  color: theme.vars.palette.text.primary,
  transition: `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '& svg': { fontSize: 20 },

  '&:hover': { borderColor: theme.vars.palette.accentText },

  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));
