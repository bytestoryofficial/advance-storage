import { styled } from '@mui/material/styles';

import { entrance, rise, step } from '../page-hero/page-hero.styles';

// ============================================ STYLES ============================================

/** The form, rising in after the title (fifth in the entrance order). */
export const FormSlot = styled('div')({
  width: '100%',
  maxWidth: 440,
  ...entrance(rise, step(4)),
});
