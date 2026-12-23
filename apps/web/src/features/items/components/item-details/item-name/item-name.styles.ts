import { styled } from '@mui/material/styles';

import { rarityText } from '@/theme/theme.rarity';

// ============================================ SEGMENT ============================================

/**
 * One run of the in-game name in its own colour (`--name-color`, set inline).
 * Dark theme: the game's colour with the game's text shadow, the same colour at a quarter
 * brightness. Light theme: the colour darkened, so pale golds and blues stay readable.
 */
export const Segment = styled('span')(({ theme }) => ({
  color: 'var(--name-color, inherit)',
  textShadow: '0.05em 0.05em 0 color-mix(in srgb, var(--name-color, currentColor) 25%, black)',

  ...theme.applyStyles('light', {
    color: 'color-mix(in oklab, var(--name-color, currentColor) 62%, black)',
    textShadow: 'none',
  }),

  '&[data-italic="true"]': { fontStyle: 'italic' },
  '&[data-underlined="true"]': { textDecorationLine: 'underline' },
  '&[data-strikethrough="true"]': { textDecorationLine: 'line-through' },
  '&[data-underlined="true"][data-strikethrough="true"]': {
    textDecorationLine: 'underline line-through',
  },
}));

/** The plain name for screen readers, which may spell out a name split into one span per letter. */
export const SpokenName = styled('span')({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
});

/** The fallback for names without in-game colours: the last word in the rarity colour. */
export const Accent = styled('span')(({ theme }) => rarityText(theme));
