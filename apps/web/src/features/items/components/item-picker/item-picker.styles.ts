import { styled } from '@mui/material/styles';

import { tokens } from '@/theme/theme';

export const Option = styled('li')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
}));

export const OptionMeta = styled('span')({
  display: 'block',
  color: tokens.muted,
  fontSize: 12,
});
