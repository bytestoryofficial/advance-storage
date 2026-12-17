'use client';

import type { ReactNode } from 'react';

import { LOGIN_ROUTE } from '@/lib/routes';

import { PageShell } from '../page-shell/page-shell';
import { PageHero } from '../page-hero/page-hero';

import { FormSlot } from './auth-layout.styles';

// ============================================ TYPES ============================================

interface IAuthLayoutProps {
  /** Small label above the title. */
  eyebrow: string;
  /** First title line. */
  title: string;
  /** Second title line, in the accent colour. */
  titleAccent: string;
  /** One sentence under the title. */
  subtitle: string;
  /** The form. */
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * Sign-in and registration: the standard page frame, the big title, and the form under it.
 * The texts come already translated from the page, so the layout never decides what a page says.
 */
export const AuthLayout = ({ children, ...hero }: IAuthLayoutProps) => (
  <PageShell logoHref={LOGIN_ROUTE}>
    <PageHero {...hero} />
    <FormSlot>{children}</FormSlot>
  </PageShell>
);
