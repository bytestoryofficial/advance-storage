'use client';

import { useEffect, useRef, useState } from 'react';

// ============================================ CONSTANTS ============================================

/** The counter never passes this until the data has really arrived. */
const STALL_AT_PERCENT: number = 90;

/** How fast the counter creeps toward {@constant STALL_AT_PERCENT}, in ms */
const CREEP_TIME_MS: number = 1600;

/** How long the final run from the current value to 100 takes once the data is ready. */
const FINISH_MS: number = 700;

/** Minimum time on screen, so a fast response doesn't make the preloader flash. */
const MIN_VISIBLE_MS: number = 1600;

// ============================================ TYPES ============================================

export interface IBootProgress {
  //  whole number 0-100, reade to render
  percent: number;
  // `true` once the counter has reached 100
  isComplete: boolean;
}

// ============================================ HELPERS ============================================

/**
 * Cubic ease-out: fast start, soft landing. Close to the app's `EASE_OUT` curve,
 * but a plain formula, because a counter needs a value per frame.
 *
 * @param t - Progress of the run, 0–1.
 */
const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

// ============================================ HOOK ============================================

/**
 * A loading percentage for a wait we can't measure (one request, no progress events).
 *
 * The counter creeps toward 90% while `isReady` is false, then finishes to 100 once it's true
 * and the minimum time has passed.
 *
 * @param isReady - Whether the thing we're waiting for has arrived.
 * @param isStarted - Whether the counter runs yet. Pass `false` while something covers it
 * (the sign-in curtain), so the count starts from 0 in front of the user. Default: `true`.
 */
export const useBootProgress = (isReady: boolean, isStarted: boolean = true): IBootProgress => {
  const [percent, setPercent] = useState<number>(0);

  const isReadyRef = useRef<boolean>(isReady);

  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  useEffect(() => {
    if (!isStarted) return;

    let frameId: number = 0;
    let startedAt: number | null = null;
    let finish: { startedAt: number; from: number } | null = null;
    let value: number = 0;
    let rendered: number = 0;

    const tick = (now: number): void => {
      startedAt ??= now;
      const elapsed: number = now - startedAt;

      if (finish === null && isReadyRef.current && elapsed >= MIN_VISIBLE_MS)
        finish = { startedAt: now, from: value };

      if (finish === null) {
        value = STALL_AT_PERCENT * (1 - Math.exp(-elapsed / CREEP_TIME_MS));
      } else {
        const t: number = Math.min(1, (now - finish.startedAt) / FINISH_MS);
        value = finish.from + (100 - finish.from) * easeOutCubic(t);
      }

      const whole: number = Math.floor(value);

      if (whole !== rendered) {
        rendered = whole;
        setPercent(whole);
      }

      if (whole < 100) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isStarted]);

  return { percent, isComplete: percent === 100 };
};
