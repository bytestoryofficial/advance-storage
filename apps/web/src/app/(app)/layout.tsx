import type { ReactNode } from 'react';

import { SettingSync } from '@/features/settings';

import { RequireAuth } from '@/components/require-auth';
import { AppShell } from '@/components/app-shell';

interface IAppLayoutProps {
  children: ReactNode;
}

const AppLayout = ({ children }: IAppLayoutProps) => (
  <RequireAuth>
    <SettingSync />
    <AppShell>{children}</AppShell>
  </RequireAuth>
);

export default AppLayout;
