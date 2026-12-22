'use client';

import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { ScreenDrop } from '@/components/screen-drop/screen-drop';
import { Curtain } from '@/components/curtain/curtain';

// ============================================ CONSTANTS ============================================

/** Longest the curtain waits for `release()` before lifting anyway. */
const MAX_HOLD_MS: number = 8000;

// ============================================ TYPES ============================================

/** curtain: yellow, with the logo (default). drop: the quiet page-coloured slide, for sign-in. */
type TPageTransitionVariant = 'curtain' | 'drop';

interface IPageTransitionOptions {
  /** Which transition plays. Default: `'curtain'`. */
  variant?: TPageTransitionVariant;
  /** Runs once the screen is covered: navigate or swap content here. */
  onCovered: () => void;
  /**
   * Keep the screen covered after `onCovered` until the next screen calls `release()`.
   * Use it when navigating: the new route needs a moment to mount.
   */
  holdUntilReleased?: boolean;
}

interface IPageTransition {
  isActive: boolean;
  play: (options: IPageTransitionOptions) => void;
  release: () => void;
  /** The transition on screen right now (`drop` = after sign-in), or `null`. */
  activeVariant: TPageTransitionVariant | null;
}

interface IPageTransitionProviderProps {
  children: ReactNode;
}

// ============================================ CONTEXT ============================================

const PageTransitionContext = createContext<IPageTransition | null>(null);

// ============================================ PROVIDER ============================================

/**
 * One app-wide curtain. It lives above every layout, so it keeps playing while
 * the route changes underneath it (sign-in -> catalog).
 */
export const PageTransitionProvider = ({ children }: IPageTransitionProviderProps) => {
  const [current, setCurrent] = useState<IPageTransitionOptions | null>(null);
  const [isReleased, setIsReleased] = useState<boolean>(true);

  const release = (): void => setIsReleased(true);

  useEffect(() => {
    if (!current || isReleased) return;

    const timerId: number = window.setTimeout(release, MAX_HOLD_MS);

    return () => window.clearTimeout(timerId);
  }, [current, isReleased]);

  const play = (options: IPageTransitionOptions): void => {
    if (current) return;

    setIsReleased(!options.holdUntilReleased);
    setCurrent(options);
  };

  const TransitionScreen = current?.variant === 'drop' ? ScreenDrop : Curtain;

  const transition = current && (
    <TransitionScreen
      isReleased={isReleased}
      onCovered={current.onCovered}
      onFinished={() => setCurrent(null)}
    />
  );
  return (
    <PageTransitionContext
      value={{
        isActive: current !== null,
        activeVariant: current ? (current.variant ?? 'curtain') : null,
        play,
        release,
      }}
    >
      {children}
      {transition}
    </PageTransitionContext>
  );
};

// ============================================ HOOK ============================================

export const usePageTransition = (): IPageTransition => {
  const context: IPageTransition | null = use(PageTransitionContext);

  if (!context)
    throw new Error('usePageTransition() must be used inside <PageTransitionProvider>.');

  return context;
};
