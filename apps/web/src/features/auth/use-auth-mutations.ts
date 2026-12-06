import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { IRegisterBody } from '@advance-storage/shared/schemas/auth';

import { apiRouter, request } from '@/lib/api';
import { LOGIN_ROUTE } from '@/lib/routes';

import { authQueries } from './auth.queries';

// ============================================ TYPES ============================================

export interface ILoginInput {
  username: string;
  password: string;
}

// ============================================ HOOKS ============================================

/** Logs in and puts the user straight into the `me` cache: no extra `/me` request. */
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ILoginInput) => request(() => apiRouter.auth.login.$post({ json: input })),
    onSuccess: ({ user }) => {
      queryClient.clear();
      queryClient.setQueryData(authQueries.me().queryKey, user);
    },
  });
};

/** Registers with an invite code; the API logs the new member in right away. */
export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: IRegisterBody) =>
      request(() => apiRouter.auth.register.$post({ json: input })),
    onSuccess: ({ user }) => queryClient.setQueryData(authQueries.me().queryKey, user),
  });
};

/**
 * Logs out, then drops EVERY cached query: the next person on this browser
 * must not see the previous user's inventory, even for a moment.
 */
export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => request(() => apiRouter.auth.logout.$post()),
    onSettled: () => {
      queryClient.clear();
      router.replace(LOGIN_ROUTE);
    },
  });
};
