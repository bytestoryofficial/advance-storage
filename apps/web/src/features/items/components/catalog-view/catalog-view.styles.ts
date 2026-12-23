import { styled } from '@mui/material/styles';

export const ChipsRow = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  marginTop: theme.spacing(2.75),

  '& > :first-of-type': { flex: '1 1 auto', minWidth: 0 },
}));
