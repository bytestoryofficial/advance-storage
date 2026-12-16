'use client';

import { useEffect, useState } from 'react';

// ============================================ CONSTANTS ============================================

const TICK_MS: number = 1000;

// ============================================ TYPES ============================================

interface ICountdown {
  /** Whole seconds left. `0` before `start` and after the countdown ends. */
  secondsLeft: number;
  /** Starts (or restarts) the countdown*/
  start: (seconds: number) => void;
}

/** One countdown run. An object, so starting again with the same seconds still restarts the effect. */
interface IRun {
  seconds: number;
}

// ============================================ HOOK ============================================

/**
 * A countdown in whole seconds.
 *
 * The clock is read only inside the effect, never during render: render stays pure.
 *
 * Counts against a fixed end time, not by subtracting 1 per tick.
 * Comparing with `Date.now()` is right again as soon as the tab is visible.
 *
 * @example
 * const { secondsLeft, start } = useCountdown();
 * onError: (error) => start(error.retryAfterSeconds ?? 60)
 */
export const useCountdown = (): ICountdown => {
  const [run, setRun] = useState<IRun | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!run) return;

    const endsAt: number = Date.now() + run.seconds * 1000;

    const timer = setInterval(() => {
      const left: number = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);

      if (left === 0) clearInterval(timer);
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [run]);

  const start = (seconds: number): void => {
    setSecondsLeft(seconds);
    setRun({ seconds });
  };

  return { secondsLeft, start };
};
