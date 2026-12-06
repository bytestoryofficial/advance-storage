import { Suspense } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { RegisterForm } from '@/features/auth';

const RegisterPage = () => (
  <AuthLayout title="Join the clan" subtitle="Create your account with an invite code">
    <Suspense>
      <RegisterForm />
    </Suspense>
  </AuthLayout>
);

export default RegisterPage;
