import { keyframes, styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

export const SLOT_PX: number = 44;

const SLOT_STAGGER_MS: number = 70;

const BOB_MS: number = 1600;

// ============================================ KEYFRAMES ============================================

const slotIn = keyframes({
  from: { opacity: 0, transform: 'scale(.6)' },
  to: { opacity: 1, transform: 'none' },
});

const textIn = keyframes({
  from: { opacity: 0, transform: 'translateY(12px)' },
  to: { opacity: 1, transform: 'none' },
});

const bob = keyframes({
  from: { transform: 'translateY(1px)' },
  to: { transform: 'translateY(-5px)' },
});

const shadowBreath = keyframes({
  from: { transform: 'translateX(-50%) scaleX(1)', opacity: 0.35 },
  to: { transform: 'translateX(-50%) scaleX(.6)', opacity: 0.15 },
});

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

// ============================================ LAYOUT ============================================

export const EmptyRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(8, 2),
  textAlign: 'center',

  '&[data-hold="true"] *': { animationPlayState: 'paused' },
}));

export const Hotbar = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(0.75),
  marginBottom: theme.spacing(3),
  maskImage: 'linear-gradient(90deg, transparent, #000 32%, #000 68%, transparent)',
}));

export const Slot = styled('span')(({ theme }) => ({
  position: 'relative',
  width: SLOT_PX,
  height: SLOT_PX,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 6,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.hover,
  animation: `${slotIn} ${DURATION_MS.entrance}ms ${EASE_OUT_CSS} both`,
  animationDelay: `calc(var(--entrance-base, 0ms) + var(--distance) * ${SLOT_STAGGER_MS}ms)`,

  '&[data-center="true"]': {
    borderColor: `color-mix(in srgb, ${theme.vars.palette.accentText} 55%, transparent)`,
    boxShadow: `0 0 28px color-mix(in srgb, ${theme.vars.palette.accentText} 22%, transparent)`,
  },

  [reducedMotion]: { animation: 'none' },
}));

export const FloatingIcon = styled('img')({
  width: 32,
  height: 32,
  imageRendering: 'pixelated',
  animation: `${bob} ${BOB_MS}ms ease-in-out infinite alternate`,

  [reducedMotion]: { animation: 'none' },
});

export const IconShadow = styled('span')(({ theme }) => ({
  position: 'absolute',
  left: '50%',
  bottom: 5,
  width: 18,
  height: 3,
  borderRadius: '50%',
  backgroundColor: theme.vars.palette.text.primary,
  animation: `${shadowBreath} ${BOB_MS}ms ease-in-out infinite alternate`,
  transform: 'translateX(-50%)',
  opacity: 0.25,

  [reducedMotion]: { animation: 'none' },
}));

// ============================================ TEXT ============================================

const textEntrance = (delayMs: number) => ({
  animation: `${textIn} ${DURATION_MS.entrance}ms ${EASE_OUT_CSS} both`,
  animationDelay: `calc(var(--entrance-base, 0ms) + ${delayMs}ms)`,
  [reducedMotion]: { animation: 'none' },
});

export const EmptyTitle = styled('p')(({ theme }) => ({
  ...theme.typography.h3,
  margin: 0,
  ...textEntrance(200),
}));

export const EmptyHint = styled('p')(({ theme }) => ({
  margin: 0,
  maxWidth: 420,
  color: theme.vars.palette.text.secondary,
  ...textEntrance(280),
}));

export const EmptyActions = styled('div')(({ theme }) => ({
  marginTop: theme.spacing(3),
  ...textEntrance(360),
}));
