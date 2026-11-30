'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode } from 'react';
import { List } from '@mui/material';

import { Brand, Main, ShellRoot, Sidebar, TagLine } from './app-shell.styles';
import { UserPanel } from './user-panel';
import { NavItem } from './nav-item';

import { INavLink, NAV_LINKS } from './app-shell.constants';

// ============================================ HELPERS ============================================

const isActiveLink = (href: string, pathname: string): boolean =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);

// ============================================ COMPONENT ============================================

interface IAppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: IAppShellProps) => {
  const pathname: string = usePathname();

  const navItems = NAV_LINKS.map((link: INavLink) => (
    <NavItem key={link.href} link={link} active={isActiveLink(link.href, pathname)} />
  ));

  return (
    <ShellRoot>
      <Sidebar>
        <Brand>Advance Storage</Brand>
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
