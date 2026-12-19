import { keyframes } from '@emotion/react';
import { createContext } from 'react';

import { entrance, step } from './motion-entrance';

import { DURATION_MS } from '@/theme/theme.motion';

/**
 * Set by `RequireAuth` on the app's wrapper: `"true"` once the boot preloader is gone
 * and the app is actually visible.
 */
export const APP_REVEALED_ATTRIBUTE = 'data-app-revealed' as const;

/**
 * A nested selector for styles that should only apply once the app is visible.
 */
export const WHEN_APP_REVEALED: string = `[${APP_REVEALED_ATTRIBUTE}="true"] &`;

/**
 * For content at the very top of the screen. The curtain lifts upwards, so it uncovers
 * the bottom first and the top last: wait until it has almost cleared the top edge,
 * or the entrance plays unseen behind it.
 *
 * @param index - Position in the entrance order.
 */
export const afterCurtainClearsTopStep = (index: number): number =>
  DURATION_MS.curtain * 0.85 + step(index);

/**
 * Whether the app is visible yet: `false` while the boot preloader covers it.
 * Default `true`: anything rendered outside `RequireAuth` has no preloader to wait for.
 */
export const AppRevealContext = createContext<boolean>(true);

// ============================================ APP ENTRANCE ============================================

/** curtain: the app appears from under the boot curtain (after sign-in). instant: a reload, no curtain. */
export type TAppEntrance = 'curtain' | 'instant';

export const APP_ENTRANCE_ATTRIBUTE = 'data-app-entrance' as const;

/**
 * The shell's entrance for one element (header items, ticker), in both modes.
 * - after sign-in it waits for the curtain to clear the top of the screen;
 * - after a reload it plays straight away with the normal stagger.
 *
 * @param name - The keyframes to run.
 * @param index - Position in the shell's entrance order.
 */
export const appEntrance = (name: ReturnType<typeof keyframes>, index: number) => ({
  [`[${APP_REVEALED_ATTRIBUTE}="true"][${APP_ENTRANCE_ATTRIBUTE}="curtain"] &`]: entrance(
    name,
    afterCurtainClearsTopStep(index),
  ),
  [`[${APP_ENTRANCE_ATTRIBUTE}="instant"] &`]: entrance(name, step(index)),
});
