/**
 * Three places for color-scheme:
 * - `theme.ts` -> `cssVariables.colorSchemeSelector`
 * - `layout.tsx` -> `InitColorSchemeScript`
 * - `providers.tsx` -> `ThemeProvider`
 */

// ============================================ COLOR SCHEME ============================================

/** The active scheme is an attribute on `<html>`: `data-light` or `data-dark`. */
export const COLOR_SCHEME_ATTRIBUTE = 'data' as const;

/** Mode for first visit: follow the operation system's settings */
export const DEFAULT_MODE = 'system' as const;

/** localStorage key for the mode */
export const MODE_STORAGE_KEY: string = 'advance-storage:mode';
