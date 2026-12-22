'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { itemQueries } from '@/features/items/items.queries';

import { APP_SIGNATURE } from '@/lib/app-info';

import { ThemeModeToggle } from '../theme-mode-toggle/theme-mode-toggle';
import { LocaleSwitcher } from '../locale-switcher/locale-switcher';
import { ItemMarquee } from '../item-marquee/item-marquee';
import { Logo } from '../logo/logo';

import {
  HeaderControls,
  ShellFooter,
  ShellHeader,
  ShellMain,
  ShellRoot,
} from './page-shell.styles';

// ============================================ CONSTANTS ============================================

/** Row tilts in degrees: slightly opposite, so the two rows frame the content. */
const TOP_TILT_DEG: number = -1.5;
const BOTTOM_TILT_DEG: number = 1.5;

// ============================================ TYPES ============================================

interface IPageShellProps {
  /** Where the logo links to: `/login` on auth pages, `/` elsewhere. */
  logoHref: string;
  /** The page's own content, centred between the two marquee rows. */
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * The frame for full-screen pages outside the app shell (sign-in, registration, 404):
 * header with the logo and the language and theme switchers, two drifting rows of
 * item icons, the content in the middle, and a footer.
 */
export const PageShell = ({ logoHref, children }: IPageShellProps) => {
  const t = useTranslations('common');
  const { data: showcase } = useQuery(itemQueries.showcase());

  // A copy: `reverse()` mutates, and `showcase.items` is TanStack Query's cached data
  const reversedItems = showcase?.items ? [...showcase.items].reverse() : undefined;

  return (
    <ShellRoot>
      <ShellHeader>
        <Logo href={logoHref} />
        <HeaderControls>
          <LocaleSwitcher />
          <ThemeModeToggle />
        </HeaderControls>
      </ShellHeader>

      <ItemMarquee items={showcase?.items} tilt={TOP_TILT_DEG} />
      <ShellMain>{children}</ShellMain>
      <ItemMarquee items={reversedItems} tilt={BOTTOM_TILT_DEG} isReversed />

      <ShellFooter>
        <span>{APP_SIGNATURE}</span>
        <span>{t('footer')}</span>
      </ShellFooter>
    </ShellRoot>
  );
};
