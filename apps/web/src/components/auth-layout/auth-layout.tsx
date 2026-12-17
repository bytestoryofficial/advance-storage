'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { itemQueries } from '@/features/items/items.queries';

import { LOGIN_ROUTE } from '@/lib/routes';

import {
  AuthFooter,
  AuthHeader,
  AuthMain,
  AuthRoot,
  AuthSubtitle,
  AuthTitle,
  Eyebrow,
  FormSlot,
  HeaderControls,
  Hero,
  TitleAccent,
  TitleLine,
} from './auth-layout.styles';
import { ThemeModeToggle } from '../theme-mode-toggle/theme-mode-toggle';
import { LocaleSwitcher } from '../locale-switcher/locale-switcher';
import { Logo } from '../logo/logo';
import { ItemMarquee } from '../item-marquee/item-marquee';

// ============================================ TYPES ============================================

interface IAuthLayoutProps {
  // small label above the title
  eyebrow: string;
  title: string;
  // second title line in another color
  titleAccent: string;
  subtitle: string;
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * The frame shared by the sign-in and registration pages: header with logo,
 * the language and theme switcher, title and a footer
 *
 */
export const AuthLayout = ({
  eyebrow,
  title,
  titleAccent,
  subtitle,
  children,
}: IAuthLayoutProps) => {
  const t = useTranslations('auth');
  const { data: showcase } = useQuery(itemQueries.showcase());

  const reversedShowcase = showcase?.items ? [...showcase.items].reverse() : undefined;

  return (
    <AuthRoot>
      <AuthHeader>
        <Logo href={LOGIN_ROUTE} />
        <HeaderControls>
          <LocaleSwitcher />
          <ThemeModeToggle />
        </HeaderControls>
      </AuthHeader>

      <ItemMarquee items={showcase?.items} tilt={-1.5} />

      <AuthMain>
        <Hero>
          <Eyebrow>{eyebrow}</Eyebrow>
          <AuthTitle>
            <TitleLine>
              <span>{title}</span>
            </TitleLine>
            <TitleLine>
              <TitleAccent>{titleAccent}</TitleAccent>
            </TitleLine>
          </AuthTitle>
          <AuthSubtitle>{subtitle}</AuthSubtitle>
        </Hero>

        <FormSlot>{children}</FormSlot>
      </AuthMain>

      <ItemMarquee items={reversedShowcase} tilt={1.5} isReversed />

      <AuthFooter>
        <span>Advance Storage — v1.0</span>
        <span>{t('footer')}</span>
      </AuthFooter>
    </AuthRoot>
  );
};
