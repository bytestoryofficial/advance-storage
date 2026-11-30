'use client';

import type { ReactNode } from 'react';

import { AuthCard, AuthRoot, AuthSubtitle, AuthTitle } from './auth-layout.styles';

interface IAuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export const AuthLayout = ({ title, subtitle, children }: IAuthLayoutProps) => (
  <AuthRoot>
    <AuthCard>
      <AuthTitle>{title}</AuthTitle>
      <AuthSubtitle>{subtitle}</AuthSubtitle>
      {children}
    </AuthCard>
  </AuthRoot>
);
