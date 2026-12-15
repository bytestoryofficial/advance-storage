'use client';

import { useColorScheme } from '@mui/material/styles';

// ============================================ TYPES ============================================

export type TResolveMode = 'light' | 'dark';

interface IThemeMode {
  // `undefined` until the first client render
  resolvedMode: TResolveMode | undefined;
  // Switches to the opposite of what's on screen, saves it locally, and returns the new mode.
  toggle: () => TResolveMode;
}

// ============================================ HOOK ============================================

/**
 * Hook for active color scheme and a toggle for it.
 *
 * MUI tracks two values:
 * - `mode`: use choice: `light`, `dark` or `system`
 * - `systemMode`: what the OS uses
 *
 * `setMode` saves the choice in localStorage with @constant {MODE_STORAGE_KEY} and flips the
 * `data-light` / `data-dark` attribute on <html>
 *
 * No React re-renders
 *
 * @returns {TResolveMode}
 * @example const { resolvedMode, toggle } = useThemeMode()
 */
export const useThemeMode = (): IThemeMode => {
  const { mode, systemMode, setMode } = useColorScheme();

  const resolvedMode: TResolveMode | undefined = mode === 'system' ? systemMode : mode;

  const toggle = (): TResolveMode => {
    const next: TResolveMode = resolvedMode === 'dark' ? 'light' : 'dark';
    setMode(next);

    return next;
  };

  return { resolvedMode, toggle };
};
