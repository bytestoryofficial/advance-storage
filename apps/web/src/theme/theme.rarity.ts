import type { Theme } from '@mui/material/styles';

import type { IRarityTokens } from './theme.types';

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
