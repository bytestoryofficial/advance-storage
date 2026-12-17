'use client';

import { keyframes } from '@emotion/react';
import { createContext, use, useState } from 'react';

import { afterCurtainClearsTopStep, AppRevealContext } from './app-reveal';
import { entrance, step } from './motion-entrance';

// ============================================ CONSTANTS ============================================

/** reveal: mounted under the preloader, waits for the curtain. navigate: mounted on a page change, starts at once. */
export type TPageEntrance = 'reveal' | 'navigate';

export const PAGE_ENTRANCE_ATTRIBUTE = 'data-page-entrance' as const;

/** Header items take entrance slots 0–4 and the ticker slot 5, so page content starts at 6. */
const FIRST_PAGE_SLOT: number = 6;

// ============================================ STYLES ============================================

/**
 * A page element's entrance, in both modes. Spread it into a `styled` object:
 * `...pageEntrance(rise, 0)` for the first element, `1` for the next, and so on.
 *
 * @param name - The keyframes to run.
 * @param index - Position in the page's own entrance order.
 */
export const pageEntrance = (name: ReturnType<typeof keyframes>, index: number) => ({
  [`[data-app-revealed="true"] [${PAGE_ENTRANCE_ATTRIBUTE}="reveal"] &`]: entrance(
    name,
    afterCurtainClearsTopStep(FIRST_PAGE_SLOT + index),
  ),

  [`[${PAGE_ENTRANCE_ATTRIBUTE}="navigate"] &`]: entrance(name, step(index)),
});

export const PageEntranceContext = createContext<TPageEntrance>('navigate');

// ============================================ HOOK ============================================

/**
 * Which entrance this page plays, decided once, when it mounts:
 * still under the preloader -> `reveal`, already visible -> `navigate`.
 * Read once (lazy state), so the mode doesn't flip when the preloader leaves mid-page.
 */
export const usePageEntrance = (): TPageEntrance => {
  const isAppRevealed: boolean = use(AppRevealContext);
  const [mode] = useState<TPageEntrance>(() => (isAppRevealed ? 'navigate' : 'reveal'));

  return mode;
};

// ============================================ MOTION ============================================

interface IPageEntranceMotion {
  /** `false` while the preloader still covers the page: keep everything in its hidden state. */
  isVisible: boolean;
  delayOf: (index: number) => number;
}

/**
 * The page entrance for Motion-driven elements: the same timing as `pageEntrance()` in CSS,
 * so CSS- and Motion-animated parts of one page stay in one rhythm.
 */
export const usePageEntranceMotion = (): IPageEntranceMotion => {
  const mode: TPageEntrance = use(PageEntranceContext);
  const isAppRevealed: boolean = use(AppRevealContext);

  const delayOf = (index: number): number =>
    (mode === 'reveal' ? afterCurtainClearsTopStep(FIRST_PAGE_SLOT + index) : step(index)) / 1000;

  return { isVisible: isAppRevealed, delayOf };
};
