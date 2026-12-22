'use client';

import { keyframes } from '@emotion/react';
import { styled } from '@mui/material/styles';

import { DURATION_MS, EASE_OUT_CSS } from './theme.motion';

// ============================================ CONSTANTS ============================================

/** Class on both icons, so theme hover and focus rules can target the box from the Checkbox root. */
export const CHECKBOX_BOX_CLASS: string = 'checkbox-box';

// ============================================ ANIMATION ============================================

/** A small bounce when the box fills: confirms the click without being loud. */
const pop = keyframes`
  0%   { transform: scale(0.8); }
  60%  { transform: scale(1.08); }
  100% { transform: scale(1); }
`;

/** Draws the tick from its first point to its last, like a pen stroke. */
const draw = keyframes`
  to { stroke-dashoffset: 0; }
`;

// ============================================ STYLES ============================================

const Box = styled('span')(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 18,
  height: 18,
  borderRadius: 5,
  border: `1.5px solid ${theme.vars.palette.fieldLine}`,
  transition: [
    `border-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
    `outline-color ${DURATION_MS.hover}ms ${EASE_OUT_CSS}`,
  ].join(', '),
  outline: '2px solid transparent',
  outlineOffset: 2,

  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}));

const CheckedBox = styled(Box)(({ theme }) => ({
  borderColor: theme.vars.palette.primary.main,
  backgroundColor: theme.vars.palette.primary.main,
  color: theme.vars.palette.primary.contrastText,
  animation: `${pop} ${DURATION_MS.state}ms ${EASE_OUT_CSS}`,

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}));

const Tick = styled('path')({
  strokeDasharray: 1,
  strokeDashoffset: 1,
  animation: `${draw} ${DURATION_MS.state}ms ${EASE_OUT_CSS} 80ms forwards`,

  '@media (prefers-reduced-motion: reduce)': { animation: 'none', strokeDashoffset: 0 },
});

// ============================================ ICONS ============================================

/** Unchecked: an empty rounded box with a thin line. */
export const CheckboxIcon = () => <Box className={CHECKBOX_BOX_CLASS} />;

/** Checked: a gold box with a dark tick that draws itself in. */
export const CheckboxCheckedIcon = () => (
  <CheckedBox className={CHECKBOX_BOX_CLASS}>
    <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden focusable="false">
      <Tick
        d="M2.5 6.2 5 8.6 9.5 3.4"
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </CheckedBox>
);
