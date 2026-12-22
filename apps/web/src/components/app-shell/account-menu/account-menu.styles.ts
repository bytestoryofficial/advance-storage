import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import Menu from '@mui/material/Menu';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const AVATAR_SIZE_PX: number = 40;

// ============================================ BUTTON ============================================

export const AvatarButton = styled(ButtonBase)(({ theme }) => ({
  width: AVATAR_SIZE_PX,
  height: AVATAR_SIZE_PX,
  borderRadius: '50%',
  backgroundColor: theme.vars.palette.primary.main,
  color: theme.vars.palette.primary.contrastText,
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: '0.02em',
  outline: '2px solid transparent',
  outlineOffset: 2,
  transition: `outline-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover, &[aria-expanded="true"]': { outlineColor: 'none' },
  '&.Mui-focusVisible': { outlineColor: theme.vars.palette.accentText },
}));

// ============================================ MENU ============================================

export const AccountMenuRoot = styled(Menu)(({ theme }) => ({
  '& .MuiPaper-root': {
    minWidth: 230,
    marginTop: theme.spacing(1),
    borderRadius: 14,
    border: `1px solid ${theme.vars.palette.divider}`,
    backgroundColor: theme.vars.palette.surface.panel,
    backgroundImage: 'none',
  },
}));

export const MenuHeader = styled('li')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  padding: theme.spacing(1, 2, 1.5),
}));

export const MenuOverline = styled('span')(({ theme }) => ({
  ...theme.typography.overline,
  fontSize: '0.6rem',
  letterSpacing: '0.05em',
  color: theme.vars.palette.text.secondary,
}));

export const MenuUser = styled('span')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  minWidth: 0,
  fontWeight: 600,
}));

export const UserName = styled('span')({
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
