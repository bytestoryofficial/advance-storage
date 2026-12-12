import { styled } from '@mui/material/styles';

import { tokens } from '@/theme/theme';

export const Frame = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  padding: 4,
  borderRadius: 4,
  border: `1px solid ${tokens.line}`,
  backgroundColor: tokens.panelHover,
});

/** Scales pixel art by repeating pixels instead of smoothing them. */
export const PixelImage = styled('img')({
  display: 'block',
  imageRendering: 'pixelated',
});

/** Stands in for a missing icon */
export const Placeholder = styled('span')({
  display: 'block',
  borderRadius: 2,
  border: `1px dashed ${tokens.line}`,
});
