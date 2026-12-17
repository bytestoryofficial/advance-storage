import { styled } from '@mui/material/styles';

import { entrance, rise, step } from '../page-hero/page-hero.styles';

// ============================================ STYLES ============================================

/** The button row, rising in after the subtitle (fifth in the entrance order, like the auth forms). */
export const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'center',
  ...entrance(rise, step(4)),
});
