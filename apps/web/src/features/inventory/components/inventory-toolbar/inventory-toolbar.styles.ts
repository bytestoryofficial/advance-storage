import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import * as m from 'motion/react-m';

import { pageEntrance } from '@/lib/motion/page-entrance';
import { rise } from '@/lib/motion/motion-entrance';
import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ STYLES ============================================

export const ToolbarRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: theme.spacing(3),
  marginTop: theme.spacing(4),
  // After the title: eyebrow 0, words 1–2, count 3
  ...pageEntrance(rise, 4),

  '& > :first-of-type': { flex: '1 1 280px' },
}));

export const Tabs = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2.25),
  paddingBottom: theme.spacing(1),
}));

export const Tab = styled(ButtonBase)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(0.75, 0),
  fontSize: 13,
  fontWeight: 600,
  color: theme.vars.palette.text.secondary,
  transition: `color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,

  '&:hover, &[aria-pressed="true"]': { color: theme.vars.palette.text.primary },
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.vars.palette.accentText}`,
    outlineOffset: 2,
  },
}));

export const TabCount = styled('span')(({ theme }) => ({
  marginLeft: '0.5ch',
  fontWeight: 500,
  color: theme.vars.palette.text.secondary,
}));

/** The yellow underline. It slides between tabs through a shared `layoutId`. */
export const Underline = styled(m.span)(({ theme }) => ({
  position: 'absolute',
  insetInline: 0,
  bottom: -2,
  height: 2,
  borderRadius: 1,
  backgroundColor: theme.vars.palette.primary.main,
}));
