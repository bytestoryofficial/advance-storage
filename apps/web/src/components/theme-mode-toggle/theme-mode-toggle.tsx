'use client';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import { useTranslations } from 'next-intl';
import { Tooltip } from '@mui/material';
import type { ReactNode } from 'react';

import { useSavePreference } from '@/features/settings';

import { type TResolveMode, useThemeMode } from '@/hooks/use-theme-mode';
import { ModeButton } from './theme-mode-toggle.styles';

// ============================================ TYPES ============================================

interface IModeToggleView {
  labelKey: 'toLight' | 'toDark';
  icon: ReactNode;
}

// ============================================ CONSTANTS ============================================

const MODE_TOGGLE: Record<TResolveMode, IModeToggleView> = {
  dark: { labelKey: 'toLight', icon: <LightModeOutlined fontSize="small" /> },
  light: { labelKey: 'toDark', icon: <DarkModeOutlined fontSize="small" /> },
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
  const savePreference = useSavePreference();
  const t = useTranslations('theme');

  const handleClick = (): void => savePreference({ theme: toggle() });

  if (!resolvedMode)
    return (
      <ModeButton size="small" disabled aria-hidden tabIndex={-1}>
        <DarkModeOutlined fontSize="small" sx={{ visibility: 'hidden' }} />
      </ModeButton>
    );

  const { labelKey, icon } = MODE_TOGGLE[resolvedMode];
  const label = t(labelKey);

  return (
    <Tooltip title={label}>
      <ModeButton onClick={handleClick} aria-label={label} disableRipple>
        {icon}
      </ModeButton>
    </Tooltip>
  );
};
