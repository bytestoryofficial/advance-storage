'use client';

import { Alert, Button, CircularProgress } from '@mui/material';
import { useEffect, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { authQueries } from '@/features/auth/auth.queries';

import { Centered } from './require-auth.styles';

import { LOGIN_ROUTE } from '@/lib/routes';

interface IRequireAuthProps {
  children: ReactNode;
}

/**
 * Renders its children only for a logged-in user. Catches what the proxy can't see:
 * a cookie that exists but that the API no longer accepts (expired, revoked).
 */
export const RequireAuth = ({ children }: IRequireAuthProps) => {
  const { data: user, error, isFetching, isPending, refetch } = useQuery(authQueries.me());
  const router = useRouter();

  useEffect(() => {
    if (isPending || user !== null) return;

    const { pathname, search } = window.location;
    router.replace(`${LOGIN_ROUTE}?next=${encodeURIComponent(`${pathname}${search}`)}`);
  }, [isPending, user, router]);

  if (error && !user) {
    return (
      <Centered>
        <Alert
          severity="error"
          action={
            <Button disabled={isFetching} onClick={() => void refetch()}>
              {isFetching ? 'Retrying…' : 'Retry'}
            </Button>
          }
        >
          {error.message}
        </Alert>
      </Centered>
    );
  }

  if (isPending || !user) {
    return (
      <Centered>
        <CircularProgress aria-label="Checking your session" />
      </Centered>
    );
  }

  return children;
};
