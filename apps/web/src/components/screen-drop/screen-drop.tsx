'use client';

import { type AnimationEvent, useEffect, useEffectEvent, useState } from 'react';
import { useReducedMotion } from 'motion/react';

import { DropPanel } from './screen-drop.styles';

// ============================================ TYPES ============================================

interface IScreenDropProps {
  /** The panel has landed and covers the screen: navigate here. */
  onCovered: () => void;
  /** Released while covered: unmount it here. */
  onFinished: () => void;
  /** `false` keeps the screen covered after `onCovered` until it turns `true`. Default: `true`. */
  isReleased?: boolean;
}

// ============================================ COMPONENT ============================================

/**
 * A quiet transition: the screen drops down from the top in the page colour, then simply
 * disappears once released.
 */
export const ScreenDrop = ({ onCovered, onFinished, isReleased = true }: IScreenDropProps) => {
  const [hasLanded, setHasLanded] = useState<boolean>(false);
  const shouldReduceMotion: boolean | null = useReducedMotion();

  const isCovered: boolean = hasLanded || Boolean(shouldReduceMotion);

  const coverInstantly = useEffectEvent((): void => onCovered());
  const finish = useEffectEvent((): void => onFinished());

  useEffect(() => {
    if (shouldReduceMotion) coverInstantly();
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (isCovered && isReleased) finish();
  }, [isCovered, isReleased]);

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>): void => {
    if (event.target !== event.currentTarget) return;

    setHasLanded(true);
    onCovered();
  };

  if (shouldReduceMotion) return null;

  return <DropPanel aria-hidden onAnimationEnd={handleAnimationEnd} />;
};
