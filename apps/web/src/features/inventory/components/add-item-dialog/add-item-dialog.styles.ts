import { styled } from '@mui/material/styles';

/** Fields stacked evenly. The top padding gives the first field's floating label room. */
export const Fields = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2.5),
  paddingTop: theme.spacing(1),
}));

/** The two parts of one price, side by side. */
export const PriceRow = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: theme.spacing(2),
}));
