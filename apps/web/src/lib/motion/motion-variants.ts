import type { Variants } from 'motion/react';

import { EASE_OUT } from '@/theme/theme.motion';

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
