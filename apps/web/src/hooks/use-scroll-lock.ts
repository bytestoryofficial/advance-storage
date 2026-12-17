'use client';

import { useEffect } from 'react';

/**
 * Stops the page itself from scrolling while `isLocked` is true, e.g. under a full-screen overlay.
 * Restores whatever `overflow` the page had before, so two locks never fight.
 *
 * @param isLocked - Whether the page scroll is locked right now.
 */
export const useScrollLock = (isLocked: boolean): void => {
  useEffect(() => {
    if (!isLocked) return;

    const root: HTMLElement = document.documentElement;
    const previousOverflow: string = root.style.overflow;

    root.style.overflow = 'hidden';

    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [isLocked]);
};
