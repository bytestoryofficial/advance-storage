import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { Providers } from '@/providers/providers';

import { AppShell } from '@/components/app-shell';

// Cyrillic subset: item and collection names are in Russian
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Advance Storage',
  description: 'Inventory & Clan Market',
};

interface IRootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: IRootLayoutProps) => (
  <html lang="ru" className={inter.variable}>
    <body>
      <AppRouterCacheProvider>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </AppRouterCacheProvider>
    </body>
  </html>
);

export default RootLayout;
