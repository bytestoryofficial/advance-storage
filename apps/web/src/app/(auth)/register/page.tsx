import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { RegisterForm } from '@/features/auth';

const RegisterPage = async () => {
  const t = await getTranslations('auth.register');

  return (
    <AuthLayout
      eyebrow={t('eyebrow')}
      title={t('title')}
      titleAccent={t('titleAccent')}
      subtitle={t('subtitle')}
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
};

export default RegisterPage;
