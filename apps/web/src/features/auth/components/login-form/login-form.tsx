'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Button, TextField } from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { ReactNode } from 'react';
import Link from 'next/link';

import { type ILoginBody, loginBodySchema } from '@advance-storage/shared/schemas/auth';

import { Form, Hint } from '../auth-form.styles';

import { useLogin } from '../../use-auth-mutations';

import { safeRedirectPath } from '@/lib/safe-redirect';
import { errorMessage } from '../../lib/error-message';

// ============================================ СONSTANTS ============================================

const LOGIN_MESSAGES: Readonly<Record<number, string>> = {
  503: 'Login is temporarily unvailable. Try again later.',
};

const DEFAULT_VALUES: ILoginBody = { username: '', password: '' };

// ============================================ COMPONENT ============================================

export const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    resetField,
    setFocus,
    formState: { errors },
  } = useForm<ILoginBody>({
    resolver: zodResolver(loginBodySchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = (values: ILoginBody): void => {
    if (login.isPending) return;

    login.mutate(values, {
      onSuccess: () => router.replace(safeRedirectPath(searchParams.get('next'))),
      onError: (error: unknown): void => {
        setError('root.server', { message: errorMessage(error, LOGIN_MESSAGES) });
        resetField('password');
        setFocus('password');
      },
    });
  };

  // REFS -------------------
  const { ref: usernameRef, ...usernameField } = register('username');
  const { ref: passwordRef, ...passwordField } = register('password');

  const serverError: string | undefined = errors.root?.server?.message;
  const formError: ReactNode = serverError && <Alert severity="error">{serverError}</Alert>;

  return (
    <Form onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        {...usernameField}
        inputRef={usernameRef}
        label="Username"
        autoComplete="username"
        autoFocus
        error={Boolean(errors.username)}
        helperText={errors.username?.message}
      />
      <TextField
        {...passwordField}
        inputRef={passwordRef}
        type="password"
        label="Password"
        autoComplete="current-password"
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
      />
      {formError}
      <Button type="submit" variant="contained" size="large" loading={login.isPending}>
        Log in
      </Button>
      <Hint>
        Have an invite code? <Link href="/register">Create an account</Link>
      </Hint>
    </Form>
  );
};
