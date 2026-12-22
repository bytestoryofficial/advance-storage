'use client';

import RefreshRounded from '@mui/icons-material/RefreshRounded';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';

import { LOGIN_ROUTE } from '@/lib/routes';

import { HeroActions } from '../page-hero/page-hero.styles';
import { PageShell } from '../page-shell/page-shell';
import { PageHero } from '../page-hero/page-hero';

// ============================================ TYPES ============================================

interface IBootErrorProps {
  /** A retry is in flight: the button shows it and can't be pressed again. */
  isRetrying: boolean;
  onRetry: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * Shown when the session check fails for a reason other than "not signed in"
 * (server down, no network).
 */
export const BootError = ({ isRetrying, onRetry }: IBootErrorProps) => {
  const t = useTranslations('preloader.error');

  return (
    <PageShell logoHref={LOGIN_ROUTE}>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleAccent={t('titleAccent')}
        subtitle={t('subtitle')}
      />

      <HeroActions>
        <Button variant="pill" disabled={isRetrying} endIcon={<RefreshRounded />} onClick={onRetry}>
          {isRetrying ? t('retrying') : t('retry')}
        </Button>
      </HeroActions>
    </PageShell>
  );
};
