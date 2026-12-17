'use client';

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { DURATION_MS, EASE_OUT } from '@/theme/theme.motion';

// ============================================ CONSTANTS ============================================

const COUNT_UP_SECONDS: number = (DURATION_MS.entrance * 1.5) / 1000;

// ============================================ HOOK ============================================

/**
 * A number that counts up to `target` with the app's ease-out (fast start, slow last digits).
 * The first run waits `delaySeconds`. Later changes (e.g. a new filter) count straight from the
 * current value to the new one, with no delay. With reduced motion it simply shows the target.
 *
 * @param target - Where to count to. `null` while unknown: stays at 0.
 * @param isActive - Start only once this is `true` (the page is visible).
 * @param delaySeconds - Delay before the first count.
 * @returns The whole number to render right now.
 */
export const useCountUp = (
  target: number | null,
  isActive: boolean,
  delaySeconds: number,
): number => {
  const value = useMotionValue(0);
  const [display, setDisplay] = useState<number>(0);
  const hasPlayedRef = useRef<boolean>(false);
  const shouldReduceMotion: boolean | null = useReducedMotion();

  useMotionValueEvent(value, 'change', (latest: number) => setDisplay(Math.round(latest)));

  useEffect(() => {
    if (target === null || !isActive) return;

    if (shouldReduceMotion) {
      value.set(target);
      return;
    }

    const controls = animate(value, target, {
      duration: COUNT_UP_SECONDS,
      ease: EASE_OUT,
      delay: hasPlayedRef.current ? 0 : delaySeconds,
      onComplete: () => {
        hasPlayedRef.current = true;
      },
    });

    return () => controls.stop();
  }, [target, isActive, delaySeconds, shouldReduceMotion, value]);

  return display;
};
