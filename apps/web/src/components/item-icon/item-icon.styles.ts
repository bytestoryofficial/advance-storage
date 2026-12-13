import { styled } from '@mui/material/styles';

export const Frame = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  padding: 4,
  borderRadius: 4,
  border: `1px solid ${theme.vars.palette.divider}`,
  backgroundColor: theme.vars.palette.surface.hover,
}));

/** Scales pixel art by repeating pixels instead of smoothing them. */
export const PixelImage = styled('img')({
  display: 'block',
  imageRendering: 'pixelated',
});

/** Stands in for a missing icon */
export const Placeholder = styled('span')(({ theme }) => ({
  display: 'block',
  borderRadius: 2,
  border: `1px dashed ${theme.vars.palette.divider}`,
}));
