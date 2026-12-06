import { domMax, Variants } from 'motion/react';

/** A list whose children appear one after another. */
export const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.03 } },
};

/** One child of `staggerList`: fades in and rises a few pixels. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
};

export default domMax;
