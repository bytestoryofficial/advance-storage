'use client';

import { useColorScheme } from '@mui/material/styles';

// ============================================ TYPES ============================================

export type TResolveMode = 'light' | 'dark';

interface IThemeMode {
  // `undefined` until the first client render
  resolvedMode: TResolveMode | undefined;
  // switch function for saves mode choice
  toggle: () => void;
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

  const toggle = (): void => setMode(resolvedMode === 'dark' ? 'light' : 'dark');

  return { resolvedMode, toggle };
};
