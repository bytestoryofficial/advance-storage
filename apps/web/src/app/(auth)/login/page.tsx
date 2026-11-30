import { Suspense } from 'react';

import { LoginForm } from '@/features/auth';

import { AuthLayout } from '@/components/auth-layout';

/** `useSearchParams` (for `?next=`) needs a Suspense boundary in the App Router. */
const LoginPage = () => (
  <AuthLayout title="Welcome back" subtitle="Log in to your clan inventory">
    <Suspense>
      <LoginForm />
    </Suspense>
  </AuthLayout>
);

export default LoginPage;
