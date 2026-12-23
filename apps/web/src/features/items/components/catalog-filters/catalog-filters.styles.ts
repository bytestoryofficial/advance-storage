import { styled } from '@mui/material/styles';
import type { MenuProps } from '@mui/material/Menu';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ STYLES ============================================

export const FiltersRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: theme.spacing(3),
  marginTop: theme.spacing(4),
  ...pageEntrance(rise, 4),

  '& > :first-of-type': { flex: '1 1 280px' },
  '& > :nth-of-type(2)': { minWidth: 220 },

  '& .MuiSelect-icon': { transition: `transform ${DURATION_MS.state}ms ${EASE_OUT_CSS}` },
  '& .MuiSelect-iconOpen': { transform: 'rotate(180deg)' },
}));

// ============================================ CASE MENU ============================================

export const CaseOption = styled('span')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  width: '100%',
  paddingLeft: 26,

  '& > svg': {
    position: 'absolute',
    left: 0,
    fontSize: 14,
    color: theme.vars.palette.accentText,
  },
}));

export const CaseCount = styled('span')(({ theme }) => ({
  marginLeft: 'auto',
  paddingLeft: theme.spacing(2),
  fontSize: 12,
  fontVariantNumeric: 'tabular-nums',
  color: theme.vars.palette.text.secondary,
}));

export const CASE_MENU_PROPS: Partial<MenuProps> = {
  anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
  transformOrigin: { vertical: 'top', horizontal: 'left' },
  slotProps: {
    paper: {
      sx: (theme) => ({
        marginTop: 1,
        minWidth: 280,
        maxHeight: 420,
        borderRadius: '10px',
        border: `1px solid ${theme.vars.palette.divider}`,
        boxShadow: '0 16px 40px -20px rgb(0 0 0 / 0.35)',
        '& .MuiList-root': { padding: theme.spacing(0.75) },
        '& .MuiMenuItem-root': {
          borderRadius: '8px',
          fontSize: 14,
          minHeight: 38,
          margin: '2px 0',
        },
        '& .MuiMenuItem-root.Mui-selected': { backgroundColor: theme.vars.palette.surface.hover },
      }),
    },
  },
};
