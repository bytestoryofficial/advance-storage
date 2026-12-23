import { styled } from '@mui/material/styles';

import type { IRarityTokens } from '@/theme/theme.types';
import { rarityFill } from '@/theme/theme.rarity';

import { TagRoot } from '@/components/tag/tag.styles';

// ============================================ STYLES ============================================

/**
 * The shared tag, coloured by `data-rarity`. The rules are generated from the theme's
 * rarity tokens, so a new rarity in the palette gets its tag colour automatically.
 * `color-mix()` makes the 14% tint from any colour, including a CSS variable.
 */
export const RarityTagRoot = styled(TagRoot)(({ theme }) => ({
  ...Object.fromEntries(
    (Object.keys(theme.palette.rarity) as (keyof IRarityTokens)[]).map((rarity) => {
      const color: string = theme.vars.palette.rarity[rarity];

      return [
        `&[data-rarity="${rarity}"]`,
        { color, backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)` },
      ];
    }),
  ),

  '&[data-rarity="prismatic"]': {
    ...rarityFill(theme),
    color: '#2A1F3D',
    ...theme.applyStyles('light', { color: '#FFFFFF' }),
  },
}));
