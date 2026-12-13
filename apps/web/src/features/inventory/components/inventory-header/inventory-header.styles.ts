import { styled } from '@mui/material/styles';

/** Title left, action right; the button wraps under the title on narrow screens. */
export const Header = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: theme.spacing(2),
  marginBottom: theme.spacing(3),
}));
