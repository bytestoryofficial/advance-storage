import { styled } from '@mui/material/styles';

import { rarityText } from '@/theme/theme.rarity';

// ============================================ NAMED ============================================

export const Cards = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
}));

/** A soft wash of the rarity colour from the top left, over the card surface. */
export const Card = styled('article')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  padding: theme.spacing(2.5, 2.75),
  borderRadius: 18,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.card,
  backgroundImage:
    'linear-gradient(120deg, color-mix(in srgb, var(--rarity) 12%, transparent), transparent 65%)',
}));

export const CardHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));

/** The bolt in a soft square of the rarity colour. */
export const CardIcon = styled('span')({
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: 36,
  height: 36,
  borderRadius: 10,
  color: 'var(--rarity)',
  backgroundColor: 'color-mix(in srgb, var(--rarity) 16%, transparent)',

  '& svg': { fontSize: 20 },
});

/** The name in the rarity colour; Prismatic gets its gradient through the letters. */
export const CardName = styled('h3')(({ theme }) => ({
  margin: 0,
  fontSize: 20,
  fontWeight: 700,
  letterSpacing: '-0.02em',
  ...rarityText(theme),
}));

/** Lines break as in the game; the numbers inside are bold and brighter, see `highlightNumbers`. */
export const CardBody = styled('p')(({ theme }) => ({
  margin: 0,
  // whiteSpace: 'pre-line',
  maxWidth: 560,
  fontSize: 14,
  lineHeight: 1.65,
  color: theme.vars.palette.text.secondary,

  '& strong': { fontWeight: 700, color: theme.vars.palette.text.primary },
}));

// ============================================ UNNAMED ============================================

export const Bullets = styled('ul')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.75),
  margin: 0,
  padding: 0,
  listStyle: 'none',
}));

/** A small square bullet in the rarity colour, like the game's markers. */
export const Bullet = styled('li')(({ theme }) => ({
  position: 'relative',
  paddingLeft: theme.spacing(2.25),
  fontSize: 15,
  whiteSpace: 'pre-line',
  lineHeight: 1.5,

  '&::before': {
    content: '""',
    position: 'absolute',
    left: 2,
    top: '0.6em',
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: 'var(--rarity)',
  },
}));
