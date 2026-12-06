'use client';

import { Alert, Button, Link, TextField } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ReactNode, useEffect } from 'react';

import { errorMessage } from '../../lib/error-message';
import { applyFieldErrors } from '@/lib/form-errors';
import { REGISTER_ROUTE } from '@/lib/routes';
import { ApiError } from '@/lib/api';

import {
  IRegisterFormValues,
  REGISTER_API_FIELDS,
  registerFormSchema,
} from '../../schemas/register-form.schema';

import { Form, Hint } from '../auth-form.styles';

import { useRegister } from '../../use-auth-mutations';

// ============================================ СONSTANTS ===========================================

const DEFAULT_VALUES: IRegisterFormValues = {
  code: '',
  username: '',
  password: '',
  confirmPassword: '',
};

// ============================================ COMPONENT ============================================

export const RegisterForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registerMutation = useRegister();

  const codeFromLink: string = searchParams.get('code') ?? '';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<IRegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      code: codeFromLink,
    },
  });

  useEffect(() => {
    if (codeFromLink) router.replace(REGISTER_ROUTE, { scroll: false });
  }, [codeFromLink, router]);

  const onSubmit = ({ code, username, password }: IRegisterFormValues): void => {
    if (registerMutation.isPending) return;

    registerMutation.mutate(
      { code, username, password },
      {
        onSuccess: () => router.replace('/'),
        onError: (error: unknown) => {
          if (error instanceof ApiError) {
            if (applyFieldErrors(error, setError, REGISTER_API_FIELDS)) return;

            if (error.status === 409) {
              setError('username', { message: 'This username is already taken' });
              return;
            }

            if (error.status === 400) {
              setError('code', { message: 'This invite code is invalid, used or expired' });
              return;
            }
          }

          setError('root', { message: errorMessage(error) });
        },
      },
    );
  };

  // REFS -------------------
  const { ref: codeRef, ...codeField } = register('code');
  const { ref: usernameRef, ...usernameField } = register('username');
  const { ref: passwordRef, ...passwordField } = register('password');
  const { ref: confirmRef, ...confirmField } = register('confirmPassword');

  const serverError: string | undefined = errors.root?.message;
  const formError: ReactNode = serverError && <Alert severity="error">{serverError}</Alert>;

  return (
    <Form onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        {...codeField}
        inputRef={codeRef}
        label="Invite code"
        autoComplete="off"
        spellCheck={false}
        autoFocus={!codeFromLink}
        error={Boolean(errors.code)}
        helperText={errors.code?.message ?? 'The code an admin sent you'}
      />
      <TextField
        {...usernameField}
        inputRef={usernameRef}
        label="Minecraft nickname"
        autoComplete="username"
        autoFocus={Boolean(codeFromLink)}
        error={Boolean(errors.username)}
        helperText={errors.username?.message ?? 'Your exact in-game name'}
      />
      <TextField
        {...passwordField}
        inputRef={passwordRef}
        type="password"
        label="Password"
        autoComplete="new-password"
        error={Boolean(errors.password)}
        helperText={errors.password?.message ?? 'At least 12 characters; a long phrase works best'}
      />
      <TextField
        {...confirmField}
        inputRef={confirmRef}
        type="password"
        label="Repeat password"
        autoComplete="new-password"
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword?.message}
      />
      {formError}

      <Button type="submit" variant="contained" size="large" loading={registerMutation.isPending}>
        Create account
      </Button>

      <Hint>
        Already have an account? <Link href="/login">Log in</Link>
      </Hint>
    </Form>
  );
};
