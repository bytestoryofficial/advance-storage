import type { Transition, Variants } from 'motion/react';

import { DURATION_MS, EASE_OUT } from '@/theme/theme.motion';

// ============================================ LISTS ============================================

/**
 * A list whose children appear one after another.
 * Lives apart from `motion-features.ts` on purpose: importing variants must never pull in
 * the animation engine, which `providers.tsx` loads lazily.
 */
export const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

/** One child of `staggerList`: fades in and rises a few pixels. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

/** Fades in while rising: Motion's twin of the CSS `rise` keyframes. */
export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

/** Slides up from behind a mask (`overflow: hidden` parent): the "text from a slot" effect. */
export const slotVariants: Variants = {
  hidden: { y: '105%' },
  visible: { y: '0%' },
};

/**
 * The standard entrance timing with a given delay.
 *
 * @param delaySeconds - When to start, from `usePageEntranceMotion().delayOf()`.
 */
export const entranceTransition = (delaySeconds: number): Transition => ({
  duration: DURATION_MS.entrance / 1000,
  ease: EASE_OUT,
  delay: delaySeconds,
});
