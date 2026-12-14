'use client';

import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import { IconButton, Tooltip } from '@mui/material';
import type { ReactNode } from 'react';

import { type TResolveMode, useThemeMode } from '@/hooks/use-theme-mode';

// ============================================ TYPES ============================================

interface IModeToggleView {
  label: string;
  icon: ReactNode;
}

// ============================================ CONSTANTS ============================================

const MODE_TOGGLE: Record<TResolveMode, IModeToggleView> = {
  dark: { label: 'Switch to light theme', icon: <LightModeOutlined fontSize="small" /> },
  light: { label: 'Switch to dark theme', icon: <DarkModeOutlined fontSize="small" /> },
};

// ============================================ COMPONENT ============================================

/**
 * Icon button that switches between the light and dark theme
 *
 * Until the mode is known -> renders a disabled placeholder with the same size
 * and `visibility: hidden` for icon
 */
export const ThemeModeToggle = () => {
  const { resolvedMode, toggle } = useThemeMode();

  if (!resolvedMode)
    return (
      <IconButton size="small" disabled aria-hidden tabIndex={-1}>
        <DarkModeOutlined fontSize="small" sx={{ visibility: 'hidden' }} />
      </IconButton>
    );

  const { label, icon } = MODE_TOGGLE[resolvedMode];

  return (
    <Tooltip title={label}>
      <IconButton size="small" onClick={toggle} aria-label={label}>
        {icon}
      </IconButton>
    </Tooltip>
  );
};
