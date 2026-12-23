import { type CSSObject, keyframes, type Theme } from '@mui/material/styles';

import type { IRarityTokens } from './theme.types';

/** =============================== PRISMATIC GENERATE =========================================== */

const LOOP_S: number = 10;

const GRADIENT_SCALE: number = 4;

const LOOP_END: string = `${(100 * GRADIENT_SCALE) / (2 * (GRADIENT_SCALE - 1))}%`;
const GRADIENT_SIZE: string = `${GRADIENT_SCALE * 100}% 100%`;

/** Matches the element itself or anything inside a prismatic root. */
const PRISMATIC: string =
  '&[data-rarity="prismatic"], [data-rarity="prismatic"] &:not([data-rarity])';

const shift = keyframes({
  from: { backgroundPosition: '0% 50%' },
  to: { backgroundPosition: `${LOOP_END} 50%` },
});

const shiftBorder = keyframes({
  from: { backgroundPosition: '0 0, 0% 50%' },
  to: { backgroundPosition: `0 0, ${LOOP_END} 50%` },
});

const sweep = keyframes({
  '0%': { transform: 'translateX(-120%)' },
  '60%, 100%': { transform: 'translateX(120%)' },
});

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const gradientFill = (theme: Theme, animated: boolean): CSSObject => ({
  backgroundImage: theme.vars.palette.prismatic,
  backgroundSize: GRADIENT_SIZE,
  ...(animated && {
    animation: `${shift} ${LOOP_S}s linear infinite`,
    [REDUCED_MOTION]: { animation: 'none' },
  }),
});

/**
 * A solid rarity fill: bars, lines, active chips. Prismatic gets the moving gradient.
 */
export const rarityFill = (theme: Theme, animated: boolean = true): CSSObject => ({
  backgroundColor: 'var(--rarity)',
  [PRISMATIC]: gradientFill(theme, animated),
});

/** Text in the rarity colour. Prismatic text shows the gradient through the letters. */
export const rarityText = (theme: Theme): CSSObject => ({
  color: 'var(--rarity)',
  [PRISMATIC]: {
    ...gradientFill(theme, true),
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  },
});

/** Prismatic card: gradient border (same 1px width, so no layout shift), rainbow glow, a light sweep. */
export const prismaticFrame = (theme: Theme): CSSObject => ({
  '&[data-rarity="prismatic"]': {
    borderColor: 'transparent',
    backgroundImage: `linear-gradient(${theme.vars.palette.surface.card}, ${theme.vars.palette.surface.card}), ${theme.vars.palette.prismatic}`,
    backgroundOrigin: 'border-box',
    backgroundClip: 'padding-box, border-box',
    backgroundSize: `100% 100%, ${GRADIENT_SIZE}`,
    animation: `${shiftBorder} ${LOOP_S}s linear infinite`,
    boxShadow: '0 14px 34px -18px var(--rarity)',

    '&:hover': { borderColor: 'transparent' },

    ...theme.applyStyles('light', {
      boxShadow: '0 16px 36px -16px rgb(124 58 237 / 0.35), 0 0 0 1px rgb(124 58 237 / 0.06)',
      backgroundImage: `linear-gradient(color-mix(in srgb, ${theme.vars.palette.surface.card} 94%, #B39DFF), ${theme.vars.palette.surface.card}), ${theme.vars.palette.prismatic}`,
    }),

    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background:
        'linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.14) 50%, transparent 65%)',
      animation: `${sweep} 3.2s ease-in-out infinite`,

      ...theme.applyStyles('light', {
        background:
          'linear-gradient(115deg, transparent 35%, rgb(167 139 250 / 0.16) 50%, transparent 65%)',
      }),
    },

    [REDUCED_MOTION]: { animation: 'none', '&::after': { animation: 'none', opacity: 0 } },
  },
});

/**
 * `&[data-rarity="epic"] { --rarity: <epic colour> }` for every rarity in the palette.
 * Spread it into any `styled` root that carries `data-rarity`; children then use `var(--rarity)`.
 * Generated from the palette's keys, so a new rarity in the theme works everywhere at once.
 *
 * @param theme - The MUI theme.
 */
export const rarityVariables = (theme: Theme) =>
  Object.fromEntries(
    (Object.keys(theme.palette.rarity) as (keyof IRarityTokens)[]).map((rarity) => [
      `&[data-rarity="${rarity}"]`,
      { '--rarity': theme.vars.palette.rarity[rarity] },
    ]),
  );
