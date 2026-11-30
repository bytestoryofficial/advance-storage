import { styled } from '@mui/material/styles';
import { ListItemText } from '@mui/material';
import { m } from 'motion/react';

import { tokens } from '@/theme/theme';

export const ActiveMarker = styled(m.span)({
  position: 'absolute',
  inset: -1,
  borderRadius: 8,
  border: `1px solid ${tokens.accentSoft}`,
});

export const NavText = styled(ListItemText)({
  position: 'relative',

  '& .MuiListItemText-secondary': {
    fontSize: 11,
  },
});
