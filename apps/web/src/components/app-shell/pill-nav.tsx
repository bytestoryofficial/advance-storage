'use client';

import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { NAV_LINKS, type INavLink } from './app-shell.constants';

import { Indicator, NavLabel, NavLink, NavRoot, SoonBadge, SoonItem } from './pill-nav.styles';

// ============================================ HELPERS ============================================

/**
 * Whether `pathname` is `prefix` itself or a page inside it.
 */
const isWithin = (pathname: string, prefix: string): boolean =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/** `/` is active only on the home page itself; any other link also covers its sub-pages and `matches`. */
const isActiveLink = (link: INavLink, pathname: string): boolean => {
  if (link.href === null) return false;

  const isOwnSection: boolean =
    link.href === '/' ? pathname === '/' : isWithin(pathname, link.href);

  return isOwnSection || (link.matches ?? []).some((prefix) => isWithin(pathname, prefix));
};

// ============================================ COMPONENT ============================================

/**
 * The main navigation: a pill with one highlighted section.
 * The highlight slides to the new link on navigation (Motion `layoutId`).
 */
export const PillNav = () => {
  const pathname: string = usePathname();
  const t = useTranslations('nav');

  const indicatorLayoutId: string = `nav-indicator-${useId()}`;

  const items = NAV_LINKS.map((link: INavLink) => {
    const label: string = t(link.labelKey);

    if (link.href === null) {
      return (
        <SoonItem key={link.labelKey} title={t('comingSoon')}>
          {label}
          <SoonBadge>{t('soonBadge')}</SoonBadge>
        </SoonItem>
      );
    }

    const isActive: boolean = isActiveLink(link, pathname);
    const indicator = isActive && <Indicator layoutId={indicatorLayoutId} aria-hidden />;

    return (
      <NavLink key={link.labelKey} href={link.href} aria-current={isActive ? 'page' : undefined}>
        {indicator}
        <NavLabel>{label}</NavLabel>
      </NavLink>
    );
  });

  return (
    <NavRoot aria-label={t('label')} layout layoutRoot>
      {items}
    </NavRoot>
  );
};
