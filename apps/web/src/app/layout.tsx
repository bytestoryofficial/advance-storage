import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { InitColorSchemeScript } from '@mui/material';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import type { TLocale } from '@advance-storage/shared/schemas/settings';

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
 * `lang` comes from the request's locale (cookie or browser language with `i18n/request.ts`).
 *
 * `suppressHydrationWarning` on `<html>`: InitColorSchemeScript adds `data-light`/`data-dark`
 * before React hydrates.
 */
const RootLayout = async ({ children }: IRootLayoutProps) => {
  const locale: TLocale = await getLocale();

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript
          attribute={COLOR_SCHEME_ATTRIBUTE}
          defaultMode={DEFAULT_MODE}
          modeStorageKey={MODE_STORAGE_KEY}
        />
        <AppRouterCacheProvider>
          <NextIntlClientProvider>
            <Providers>{children}</Providers>
          </NextIntlClientProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
};

export default RootLayout;
