'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { APP_SIGNATURE } from '@/lib/app-info';

import { ThemeModeToggle } from '../theme-mode-toggle/theme-mode-toggle';
import { LocaleSwitcher } from '../locale-switcher/locale-switcher';
import { AccountMenu } from './account-menu/account-menu';
import { CaseTicker } from './case-ticker/case-ticker';
import { Logo } from '../logo/logo';

import {
  HeaderBar,
  HeaderEnd,
  ShellFooter,
  ShellHeader,
  ShellMain,
  ShellRoot,
} from './app-shell.styles';
import { PillNav } from './pill-nav';

// ============================================ TYPES ============================================

interface IAppShellProps {
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * The frame around every signed-in page: header (logo, sections, language, theme, account),
 * the page itself in a centred column, and a footer.
 */
export const AppShell = ({ children }: IAppShellProps) => {
  const t = useTranslations('common');

  return (
    <ShellRoot>
      <HeaderBar>
        <ShellHeader>
          <Logo />

          <PillNav />

          <HeaderEnd>
            <LocaleSwitcher />
            <ThemeModeToggle />
            <AccountMenu />
          </HeaderEnd>
        </ShellHeader>

        <CaseTicker />
      </HeaderBar>

      <ShellMain>{children}</ShellMain>

      <ShellFooter>
        <span>{APP_SIGNATURE}</span>
        <span>{t('footerSections')}</span>
      </ShellFooter>
    </ShellRoot>
  );
};
