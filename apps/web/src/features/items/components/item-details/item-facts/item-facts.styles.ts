import { styled } from '@mui/material/styles';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';

import { ITEM_ENTRANCE_SLOT } from '../item-details.constants';

// ============================================ FACTS ============================================

/** Label and value pairs: a two-column grid that stays aligned whatever the label length. */
export const FactsRoot = styled('dl')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  gap: theme.spacing(1.25, 2.5),
  margin: 0,
  fontSize: 13,
  ...pageEntrance(rise, ITEM_ENTRANCE_SLOT.facts),

  '& dt': { color: theme.vars.palette.text.secondary },
  '& dd': { margin: 0, display: 'flex', flexWrap: 'wrap', gap: theme.spacing(0.5) },
}));

export const Code = styled('code')({
  fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  fontSize: 13,
  overflowWrap: 'anywhere',
});
