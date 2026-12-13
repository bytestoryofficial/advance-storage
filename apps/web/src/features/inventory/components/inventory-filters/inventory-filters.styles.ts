import { styled } from '@mui/material/styles';

/** Search and status side by side; they stack on narrow screens. */
export const Toolbar = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

export const SearchField = styled('div')({
  flex: '1 1 240px',
  maxWidth: 360,
});
