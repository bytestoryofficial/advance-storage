'use client';

import { useSyncExternalStore } from 'react';

// ============================================ TYPES ============================================

export interface IFullscreen {
  /** Something on the page is full screen. */
  isFullscreen: boolean;
  /** `false` on the server and in browsers without element full screen (iPhone Safari). */
  isSupported: boolean;
  /** Puts the element full screen, or leaves full screen if anything is in it. */
  toggle: (element: HTMLElement | null) => void;
}

// ============================================ STORE ============================================

const subscribe = (onChange: () => void): (() => void) => {
  document.addEventListener('fullscreenchange', onChange);

  return () => document.removeEventListener('fullscreenchange', onChange);
};

/** Support never changes while the page is open, so there is nothing to listen to. */
const subscribeNever = (): (() => void) => () => {};

// ============================================ HOOK ============================================

/**
 * The Fullscreen API as React state. `useSyncExternalStore` keeps it in sync with the browser
 * (Esc also leaves full screen) and gives the server a fixed answer, so hydration matches.
 */
export const useFullscreen = (): IFullscreen => {
  const isFullscreen: boolean = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );
  const isSupported: boolean = useSyncExternalStore(
    subscribeNever,
    () => document.fullscreenEnabled,
    () => false,
  );

  const toggle = (element: HTMLElement | null): void => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }

    // Rejected when the browser refuses (no user gesture, an iframe without permission)
    void element?.requestFullscreen().catch(() => {});
  };

  return { isFullscreen, isSupported, toggle };
};
