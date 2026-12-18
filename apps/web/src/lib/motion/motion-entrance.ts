import { keyframes } from '@emotion/react';

import { DURATION_MS, EASE_OUT_CSS } from '@/theme/theme.motion';

// ============================================ KEYFRAMES ============================================

/** Fades in while rising: the default entrance for blocks of content. */
export const rise = keyframes`
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: none; }
`;

/** Slides a title line up from behind its mask: the "text appearing from a slot" effect. */
export const reveal = keyframes`
  from { transform: translateY(105%); }
  to   { transform: none; }
`;

/** A plain fade: for full-width strips, where rising would look like the layout moving. */
export const fade = keyframes`
  from { opacity: 0; }
`;

export const grow = keyframes`
  from { transform: scaleX(0); }
`;

// ============================================ TIMING ============================================

/**
 * The n-th element in the entrance order (0, 1, 2…), turned into its start delay.
 *
 * @param index - Position in the entrance order.
 */
export const step = (index: number): number => index * DURATION_MS.stagger;

/**
 * Like `step`, for content uncovered by a lifting curtain: waits until the curtain
 * is a third of the way up, then staggers.
 *
 * @param index - Position in the entrance order.
 */
export const afterCurtainStep = (index: number): number => DURATION_MS.curtain * 0.3 + step(index);

// ============================================ ANIMATION ============================================

/**
 * One entrance animation, started by CSS as soon as its rule applies: no JavaScript needed.
 * `both` keeps the element in its "from" state during the delay, so nothing flashes first.
 *
 * @param name - The keyframes to run.
 * @param delayMs - Start delay, used to stagger elements one after another.
 */
export const entrance = (name: ReturnType<typeof keyframes>, delayMs: number) => ({
  animation: `${name} ${DURATION_MS.entrance}ms ${EASE_OUT_CSS} ${delayMs}ms both`,

  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
