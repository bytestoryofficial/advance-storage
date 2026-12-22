'use client';

import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';

// ============================================ CONSTANTS ============================================

/** Start loading this far *before* the sentinel scrolls into view, so the user rarely sees the wait. */
const PRELOAD_MARGIN: string = '600px 0px';

// ============================================ HOOK ============================================

/**
 * Calls `onReach` when the returned ref's element comes near the viewport: the classic
 * infinite-scroll "sentinel" at the end of a list.
 *
 * @param onReach - What to do when the sentinel is near (load the next page).
 * @param isEnabled - Only observe while there's more to load and nothing is loading.
 */
export const useInfiniteSentinel = <T extends Element>(
  onReach: () => void,
  isEnabled: boolean,
): RefObject<T | null> => {
  const ref = useRef<T>(null);

  const reach = useEffectEvent((): void => onReach());

  useEffect(() => {
    const node: T | null = ref.current;
    if (!node || !isEnabled) return;

    const observer = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => {
        if (entries.some((entry) => entry.isIntersecting)) reach();
      },
      { rootMargin: PRELOAD_MARGIN },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [isEnabled]);

  return ref;
};
