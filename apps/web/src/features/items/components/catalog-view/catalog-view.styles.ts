import { styled } from '@mui/material/styles';

export const ViewRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: theme.spacing(5),
}));

export const MainColumn = styled('section')({
  flex: '999 1 560px',
  minWidth: 0,
});

export const SideColumn = styled('div')({
  flex: '1 1 280px',
  maxWidth: 340,
});
