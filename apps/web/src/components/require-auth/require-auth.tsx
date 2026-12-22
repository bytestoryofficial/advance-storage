'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { authQueries } from '@/features/auth/auth.queries';

import { usePageTransition } from '@/providers/page-transition-provider';
import { useScrollLock } from '@/hooks/use-scroll-lock';

import { AppRevealContext, type TAppEntrance } from '@/lib/motion/app-reveal';
import { LOGIN_ROUTE } from '@/lib/routes';

import { AppPreloader } from '../app-preloader/app-preloader';

import { AppLayer } from './require-auth.styles';
import { BootError } from './boot-error';

// ============================================ TYPES ============================================

interface IRequireAuthProps {
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * Renders its children only for a logged-in user. Catches what the proxy can't see:
 * a cookie that exists but that the API no longer accepts (expired, revoked).
 *
 * After sign-in or registration: the boot preloader (counter -> Ready -> curtain) welcomes the
 * user while the app renders underneath. A reload or a link opened in a new tab skips it and
 * goes straight into the app.
 */
export const RequireAuth = ({ children }: IRequireAuthProps) => {
  const { data: user, error, isFetching, isPending, refetch } = useQuery(authQueries.me());
  const router = useRouter();
  const { isActive, activeVariant, play, release } = usePageTransition();

  /**
   * Decided once, on mount (lazy state). Someone who just signed in or registered arrives behind
   * the quiet `drop` transition; a reload has no transition playing. Read once, because the drop
   * ends a second later and `activeVariant` goes back to `null`: reading it on every render would
   * make the preloader vanish mid-count.
   */
  const [appEntrance] = useState<TAppEntrance>(() =>
    activeVariant === 'drop' ? 'curtain' : 'instant',
  );
  const [isPreloaderShown, setIsPreloaderShown] = useState<boolean>(
    () => appEntrance === 'curtain',
  );

  useScrollLock(isPreloaderShown);

  // handlers ----------------------
  const handleOpen = (): void => play({ onCovered: () => setIsPreloaderShown(false) });

  const handleRetry = (): void => {
    void refetch();
  };

  // effects -----------------------

  useEffect(() => {
    if (isPending || user !== null) return;

    const { pathname, search } = window.location;
    router.replace(`${LOGIN_ROUTE}?next=${encodeURIComponent(`${pathname}${search}`)}`);
  }, [isPending, user, router]);

  // The app is on screen: a transition holding for us (the sign-in drop) can lift now
  useEffect(() => {
    if (user) release();
  }, [user, release]);

  if (error && !user) return <BootError isRetrying={isFetching} onRetry={handleRetry} />;

  // layers -----------------------

  const app = user && (
    <AppRevealContext value={!isPreloaderShown}>
      <AppLayer
        inert={isPreloaderShown}
        data-app-revealed={!isPreloaderShown}
        data-app-entrance={appEntrance}
      >
        {children}
      </AppLayer>
    </AppRevealContext>
  );

  const preloader = isPreloaderShown && (
    <AppPreloader username={user?.username ?? null} isPaused={isActive} onOpen={handleOpen} />
  );

  return (
    <>
      {app}
      {preloader}
    </>
  );
};
