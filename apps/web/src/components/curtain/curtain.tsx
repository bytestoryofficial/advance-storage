'use client';

import { type AnimationEvent, useEffect, useEffectEvent, useState } from 'react';
import { useReducedMotion } from 'motion/react';

import { CurtainMark, CurtainPanel } from './curtain.styles';

// ============================================ TYPES ============================================

/**
 * cover: rising over the screen -> logo: covered, logo fading -> hold: covered, waiting
 * for release -> lift: leaving through the top.
 */
type TCurtainPhase = 'cover' | 'logo' | 'hold' | 'lift';

interface ICurtainProps {
  // the screen is fully hidden and the logo is gone
  onCovered: () => void;
  // The curtain has left the screen: unmount it here
  onFinished: () => void;
  // `false` – keeps the screen covered after `onCovered` until it turns `true`
  isReleased?: boolean;
}

// ============================================ COMPONENT ============================================

/**
 * A full-screen yellow transition: it covers the screen, logo fades inm and it lifts away.
 * Used after the boot preloader and when moving from the preloader into the catalog.
 */
export const Curtain = ({ onCovered, onFinished, isReleased = true }: ICurtainProps) => {
  const [phase, setPhase] = useState<TCurtainPhase>('cover');
  const shouldReduceMotion: boolean | null = useReducedMotion();

  const visiblePhase: TCurtainPhase = phase === 'hold' && isReleased ? 'lift' : phase;

  const coverInstantly = useEffectEvent((): void => onCovered());
  const finishInstantly = useEffectEvent((): void => onFinished());

  useEffect(() => {
    if (shouldReduceMotion) coverInstantly();
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion && isReleased) finishInstantly();
  }, [shouldReduceMotion, isReleased]);

  const handlePanelAnimationEnd = (event: AnimationEvent<HTMLDivElement>): void => {
    if (event.target !== event.currentTarget) return;

    if (visiblePhase === 'cover') setPhase('logo');
    if (visiblePhase === 'lift') onFinished();
  };

  const handleMarkAnimationEnd = (): void => {
    onCovered();
    setPhase('hold');
  };

  if (shouldReduceMotion) return null;

  return (
    <CurtainPanel data-phase={visiblePhase} aria-hidden onAnimationEnd={handlePanelAnimationEnd}>
      <CurtainMark viewBox="0 0 24 24" onAnimationEnd={handleMarkAnimationEnd}>
        <path d="M12 1.2 20.66 6.2 12 11.2 3.34 6.2Z" fill="currentColor" />
        <path d="M3.34 8.6 12 13.6V23.6L3.34 18.6Z" fill="currentColor" opacity={0.85} />
        <path d="M20.66 8.6 12 13.6V23.6L20.66 18.6Z" fill="currentColor" opacity={0.6} />
      </CurtainMark>
    </CurtainPanel>
  );
};
