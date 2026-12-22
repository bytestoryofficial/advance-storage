import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { LoginForm } from '@/features/auth';

import { AuthLayout } from '@/components/auth-layout';

/** `useSearchParams` (for `?next=`) needs a Suspense boundary in the App Router. */
const LoginPage = async () => {
  const t = await getTranslations('auth.login');

  return (
    <AuthLayout
      eyebrow={t('eyebrow')}
      title={t('title')}
      titleAccent={t('titleAccent')}
      subtitle={t('subtitle')}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
};

export default LoginPage;
