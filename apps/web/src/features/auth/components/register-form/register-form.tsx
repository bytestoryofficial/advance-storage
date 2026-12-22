'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { Alert, Button, Link, TextField } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ReactNode, useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { LOGIN_ROUTE, REGISTER_ROUTE } from '@/lib/routes';
import { applyFieldErrors } from '@/lib/form-errors';
import { errorMessage } from '@/lib/error-message';
import { ApiError } from '@/lib/api';

import { PasswordLengthMeter } from '../password-length-meter/password-length-meter';
import { PasswordField } from '@/components/password-field/password-field';
import { usePageTransition } from '@/providers/page-transition-provider';
import { useValidationMessage } from '@/hooks/use-validation-message';

import {
  IRegisterFormValues,
  REGISTER_API_FIELDS,
  registerFormSchema,
} from '../../schemas/register-form.schema';

import { PASSWORD_PLACEHOLDER, STATIC_LABEL_PROPS } from '../auth-form.constants';

import { useRegister } from '../../use-auth-mutations';

import { Form, Hint } from '../auth-form.styles';

// ============================================ СONSTANTS ===========================================

const DEFAULT_VALUES: IRegisterFormValues = {
  code: '',
  username: '',
  password: '',
  confirmPassword: '',
};

// ============================================ COMPONENT ============================================

export const RegisterForm = () => {
  const t = useTranslations('auth.register');
  const translateError = useValidationMessage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const registerMutation = useRegister();
  const { play } = usePageTransition();

  const codeFromLink: string = searchParams.get('code') ?? '';

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<IRegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      code: codeFromLink,
    },
  });

  const password: string = useWatch({ control, name: 'password' });

  useEffect(() => {
    if (codeFromLink) router.replace(REGISTER_ROUTE, { scroll: false });
  }, [codeFromLink, router]);

  // handlers ----------------------------

  const handleRegisterError = (error: unknown): void => {
    if (error instanceof ApiError) {
      if (applyFieldErrors(error, setError, REGISTER_API_FIELDS)) return;

      if (error.status === 409) {
        setError('username', { message: t('usernameTaken') });
        return;
      }

      if (error.status === 400) {
        setError('code', { message: t('codeInvalid') });
        return;
      }
    }

    setError('root.server', { message: errorMessage(error) });
  };

  const onSubmit = ({ code, username, password: newPassword }: IRegisterFormValues): void => {
    if (registerMutation.isPending) return;

    registerMutation.mutate(
      { code, username, password: newPassword },
      {
        onSuccess: () =>
          play({ variant: 'drop', onCovered: () => router.replace('/'), holdUntilReleased: true }),
        onError: handleRegisterError,
      },
    );
  };

  // REFS -------------------

  const { ref: codeRef, ...codeField } = register('code');
  const { ref: usernameRef, ...usernameField } = register('username');
  const { ref: passwordRef, ...passwordField } = register('password');
  const { ref: confirmRef, ...confirmField } = register('confirmPassword');

  // Renders -------------------

  const serverError: string | undefined = errors.root?.server?.message;
  const formError: ReactNode = serverError && <Alert severity="error">{serverError}</Alert>;

  const codeHelper: string = codeFromLink ? t('codeFromLink') : t('codeHint');
  const passwordHelper: ReactNode = translateError(errors.password?.message) ?? (
    <PasswordLengthMeter password={password} />
  );

  return (
    <Form onSubmit={handleSubmit(onSubmit)} noValidate>
      {formError}

      <TextField
        {...codeField}
        inputRef={codeRef}
        variant="standard"
        label={t('code')}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="off"
        spellCheck={false}
        autoFocus={!codeFromLink}
        fullWidth
        error={Boolean(errors.code)}
        helperText={translateError(errors.code?.message) ?? codeHelper}
      />

      <TextField
        {...usernameField}
        inputRef={usernameRef}
        variant="standard"
        label={t('username')}
        placeholder={t('usernamePlaceholder')}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="username"
        autoFocus={Boolean(codeFromLink)}
        fullWidth
        error={Boolean(errors.username)}
        helperText={translateError(errors.username?.message) ?? t('usernameHint')}
      />

      <PasswordField
        {...passwordField}
        inputRef={passwordRef}
        variant="standard"
        label={t('password')}
        placeholder={PASSWORD_PLACEHOLDER}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="new-password"
        fullWidth
        error={Boolean(errors.password)}
        helperText={passwordHelper}
      />

      <PasswordField
        {...confirmField}
        inputRef={confirmRef}
        variant="standard"
        label={t('confirmPassword')}
        placeholder={PASSWORD_PLACEHOLDER}
        slotProps={STATIC_LABEL_PROPS}
        autoComplete="new-password"
        fullWidth
        error={Boolean(errors.confirmPassword)}
        helperText={translateError(errors.confirmPassword?.message)}
      />

      <Button
        type="submit"
        variant="pill"
        fullWidth
        loading={registerMutation.isPending}
        endIcon={<ArrowForwardRounded />}
      >
        {t('submit')}
      </Button>

      <Hint>
        {t('hasAccount')} <Link href={LOGIN_ROUTE}>{t('signIn')}</Link>
      </Hint>
    </Form>
  );
};
