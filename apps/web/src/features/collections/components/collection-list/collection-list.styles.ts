import { List, Skeleton } from '@mui/material';
import { styled } from '@mui/material/styles';

export const RowSkeleton = styled(Skeleton)(({ theme }) => ({
  height: 56,
  marginBottom: theme.spacing(1),
}));

export const Rows = styled(List)({
  padding: 0,
});
