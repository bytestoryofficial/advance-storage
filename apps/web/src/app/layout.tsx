import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { InitColorSchemeScript } from '@mui/material';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { Providers } from '@/providers/providers';

import { COLOR_SCHEME_ATTRIBUTE, DEFAULT_MODE, MODE_STORAGE_KEY } from '@/theme/theme.constants';
import { fontVariables } from '@/theme/fonts';

// ============================================ METADATA ============================================

export const metadata: Metadata = {
  title: 'Advance Storage',
  description: 'Inventory & Clan Market',
};

// ============================================ TYPES ============================================

interface IRootLayoutProps {
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * The document shell shared by every page.
 *
 * `suppressHydrationWarning` on `<html>`: InitColorSchemeScript adds `data-light`/`data-dark`
 * before React hydrates.
 */
const RootLayout = ({ children }: IRootLayoutProps) => (
  <html lang="ru" className={fontVariables} suppressHydrationWarning>
    <body>
      <InitColorSchemeScript
        attribute={COLOR_SCHEME_ATTRIBUTE}
        defaultMode={DEFAULT_MODE}
        modeStorageKey={MODE_STORAGE_KEY}
      />
      <AppRouterCacheProvider>
        <Providers>{children}</Providers>
      </AppRouterCacheProvider>
    </body>
  </html>
);

export default RootLayout;
