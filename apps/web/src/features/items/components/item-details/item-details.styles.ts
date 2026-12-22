import Skeleton from '@mui/material/Skeleton';
import { styled } from '@mui/material/styles';

import { delayedAppear } from '@/components/card-grid/card-grid.styles';
import { STAGE_HEIGHT_PX } from './item-stage/item-stage.styles';

import { rarityVariables } from '@/theme/theme.rarity';

// ============================================ LAYOUT ============================================

/** The page. Sets `--rarity` from `data-rarity`, so every block below can use the item's colour. */
export const DetailsRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3.5),
  ...rarityVariables(theme),
}));

/**
 * The stage and the panel side by side; the panel wraps under the stage on narrow screens.
 * Top-aligned, so a long panel doesn't stretch the stage.
 */
export const Hero = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: theme.spacing(4),
}));

export const LoadingHero = styled(Hero)(delayedAppear);

// ============================================ LOADING ============================================

export const StageSkeleton = styled(Skeleton)({
  flex: '999 1 560px',
  height: STAGE_HEIGHT_PX,
  borderRadius: 28,
  transform: 'none',
});

export const PanelSkeleton = styled('div')(({ theme }) => ({
  flex: '1 1 340px',
  maxWidth: 460,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
}));
