import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { LOGIN_ROUTE } from '@/lib/routes';
import { api, request } from '@/lib/api';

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
    mutationFn: (input: ILoginInput) => request(() => api.api.v1.auth.login.$post({ json: input })),
    onSuccess: ({ user }) => {
      queryClient.clear();
      queryClient.setQueryData(authQueries.me().queryKey, user);
    },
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
    mutationFn: () => request(() => api.api.v1.auth.logout.$post()),
    onSettled: () => {
      queryClient.clear();
      router.replace(LOGIN_ROUTE);
    },
  });
};
