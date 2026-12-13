import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { DM_Sans, Onest } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { Providers } from '@/providers/providers';

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  adjustFontFallback: false,
});

const onest = Onest({ subsets: ['latin', 'cyrillic'], variable: '--font-onest' });

export const metadata: Metadata = {
  title: 'Advance Storage',
  description: 'Inventory & Clan Market',
};

interface IRootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: IRootLayoutProps) => (
  <html lang="ru" className={`${dmSans.variable} ${onest.variable}`}>
    <body>
      <AppRouterCacheProvider>
        <Providers>{children}</Providers>
      </AppRouterCacheProvider>
    </body>
  </html>
);

export default RootLayout;
