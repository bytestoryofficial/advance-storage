'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode } from 'react';
import { List } from '@mui/material';

import { Main, ShellRoot, Sidebar, TagLine } from './app-shell.styles';
import { UserPanel } from './user-panel';
import { NavItem } from './nav-item';

import { INavLink, NAV_LINKS } from './app-shell.constants';
import { Logo } from '../logo/logo';

// ============================================ HELPERS ============================================

const isActiveLink = (link: INavLink, pathname: string): boolean => {
  const prefixes: readonly string[] = link.href === '/' ? [] : [link.href];
  const isOwnPage: boolean = link.href === '/' ? pathname === '/' : false;

  return (
    isOwnPage ||
    [...prefixes, ...(link.matches ?? [])].some((prefix: string) => pathname.startsWith(prefix))
  );
};

// ============================================ COMPONENT ============================================

interface IAppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: IAppShellProps) => {
  const pathname: string = usePathname();

  const navItems = NAV_LINKS.map((link: INavLink) => (
    <NavItem key={link.href} link={link} active={isActiveLink(link, pathname)} />
  ));

  return (
    <ShellRoot>
      <Sidebar>
        <Logo />
        <TagLine>Inventory & Clan Market</TagLine>

        <List disablePadding component="nav" aria-label="Main">
          {navItems}
        </List>

        <UserPanel />
      </Sidebar>

      <Main>{children}</Main>
    </ShellRoot>
  );
};
