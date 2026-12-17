'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { authQueries } from '@/features/auth/auth.queries';

import { usePageTransition } from '@/providers/page-transition-provider';
import { useScrollLock } from '@/hooks/use-scroll-lock';

import { AppRevealContext } from '@/lib/motion/app-reveal';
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
 * Cold load (reload, new tab): the boot preloader covers the app while it renders underneath.
 */
export const RequireAuth = ({ children }: IRequireAuthProps) => {
  const { data: user, error, isFetching, isPending, refetch } = useQuery(authQueries.me());
  const router = useRouter();
  const { isActive, play, release } = usePageTransition();

  const [isPreloaderShown, setIsPreloaderShown] = useState<boolean>(true);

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

  useEffect(() => {
    if (user) release();
  }, [user, release]);

  if (error && !user) return <BootError isRetrying={isFetching} onRetry={handleRetry} />;

  // layers -----------------------

  const app = user && (
    <AppRevealContext value={!isPreloaderShown}>
      <AppLayer inert={isPreloaderShown} data-app-revealed={!isPreloaderShown}>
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
