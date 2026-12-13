import { styled } from '@mui/material/styles';
import { ListItemText } from '@mui/material';
import { m } from 'motion/react';

export const ActiveMarker = styled(m.span)(({ theme }) => ({
  position: 'absolute',
  inset: -1,
  borderRadius: 8,
  border: `1px solid rgba(${theme.vars.palette.primary.mainChannel} / 0.35)`,
}));

export const NavText = styled(ListItemText)({
  position: 'relative',

  '& .MuiListItemText-secondary': {
    fontSize: 11,
  },
});
