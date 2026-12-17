'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { Box, Checkbox, FormControlLabel } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import TextField from '@mui/material/TextField';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { useForm } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import type { ReactNode } from 'react';
import Link from 'next/link';

import { type ILoginBody, loginBodySchema } from '@advance-storage/shared/schemas/auth';

import { PasswordField } from '@/components/password-field/password-field';

import { usePageTransition } from '@/providers/page-transition-provider';
import { useValidationMessage } from '@/hooks/use-validation-message';
import { useCountdown } from '@/hooks/use-countdown';

import { safeRedirectPath } from '@/lib/safe-redirect';
import { errorMessage } from '@/lib/error-message';
import { formatCountdown } from '@/lib/format';
import { REGISTER_ROUTE } from '@/lib/routes';
import { ApiError } from '@/lib/api';

import { PASSWORD_PLACEHOLDER, STATIC_LABEL_PROPS } from '../auth-form.constants';
import { Form, FormMeta, Hint } from '../auth-form.styles';
import { useLogin } from '../../use-auth-mutations';

// ============================================ CONSTANTS ============================================

const DEFAULT_VALUES: ILoginBody = { username: '', password: '', remember: false };

/** Used if the API rate-limits without a `Retry-After` header: better a guess than no lock at all. */
const FALLBACK_LOCK_SECONDS: number = 60;

// ============================================ COMPONENT ============================================

/**
 * The sign-in form.
 *
 * After a 429, the form locks until the API's `Retry-After` runs out: the submit button is
 * disabled and a countdown shows. The lock is only a courtesy, the API enforces the real limit,
 * so reloading the page doesn't get around it.
 */
export const LoginForm = () => {
  const t = useTranslations('auth.login');
  const translateError = useValidationMessage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const { play } = usePageTransition();

  const { secondsLeft, start: startLock } = useCountdown();
  const isLocked: boolean = secondsLeft > 0;

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    resetField,
    formState: { errors },
  } = useForm<ILoginBody>({
    resolver: zodResolver(loginBodySchema),
    defaultValues: DEFAULT_VALUES,
  });

  /** Turns a failed login into the right message, or into a lock for a 429. */
  const handleLoginError = (error: unknown): void => {
    resetField('password');

    if (error instanceof ApiError && error.status === 429) {
      clearErrors('root.server');
      startLock(error.retryAfterSeconds ?? FALLBACK_LOCK_SECONDS);

      return;
    }

    const message: string =
      error instanceof ApiError && error.status === 401
        ? t('invalidCredentials')
        : errorMessage(error, { 503: t('unavailable') });

    setError('root.server', { message });
  };

  const onSubmit = (values: ILoginBody): void => {
    if (login.isPending || isLocked) return;

    login.mutate(values, {
      onSuccess: () =>
        play({
          variant: 'drop',
          onCovered: () => router.replace(safeRedirectPath(searchParams.get('next'))),
          holdUntilReleased: true,
        }),
      onError: handleLoginError,
    });
  };

  // REFS -------------------
  const { ref: usernameRef, ...usernameField } = register('username');
  const { ref: passwordRef, ...passwordField } = register('password');
  const { ref: rememberRef, ...rememberField } = register('remember');

  // RENDER -----------------
  const serverError: string | undefined = errors.root?.server?.message;

  const formError: ReactNode = serverError && !isLocked && (
    <Alert severity="error">{serverError}</Alert>
  );

  const lockNotice: ReactNode = isLocked && (
    <Alert severity="error">
      {t('locked')} <time aria-hidden>{formatCountdown(secondsLeft)}</time>
    </Alert>
  );

  return (
    <Form onSubmit={handleSubmit(onSubmit)} noValidate>
      {formError}
      {lockNotice}

      <TextField
        {...usernameField}
        inputRef={usernameRef}
        variant="standard"
        label={t('username')}
        placeholder={t('usernamePlaceholder')}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="username"
        fullWidth
        error={Boolean(errors.username)}
        helperText={translateError(errors.username?.message)}
      />

      <PasswordField
        {...passwordField}
        inputRef={passwordRef}
        variant="standard"
        label={t('password')}
        placeholder={PASSWORD_PLACEHOLDER}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="current-password"
        fullWidth
        error={Boolean(errors.password)}
        helperText={translateError(errors.password?.message)}
      />

      <FormMeta>
        <FormControlLabel
          control={<Checkbox {...rememberField} slotProps={{ input: { ref: rememberRef } }} />}
          label={t('rememberMe')}
        />
        <span>{t('forgotPassword')}</span>
      </FormMeta>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Button
          type="submit"
          variant="pill"
          fullWidth
          disabled={isLocked}
          loading={login.isPending}
          endIcon={<ArrowForwardRounded />}
        >
          {t('submit')}
        </Button>

        <Hint>
          {t('noAccount')} <Link href={REGISTER_ROUTE}>{t('createAccount')}</Link>
        </Hint>
      </Box>
    </Form>
  );
};
