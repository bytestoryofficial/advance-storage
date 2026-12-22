'use client';

import { useEffect, useRef, useTransition } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useColorScheme } from '@mui/material';
import { useLocale } from 'next-intl';

import { TLocale } from '@advance-storage/shared/schemas/settings';

import { setLocale } from '@/i18n/actions';

import { settingsQueries } from '../../settings.queries';

// ============================================ COMPONENT ============================================

/**
 * Applies the user's saved preference settings oncw, when the app first loads
 * (after sign-in / new tab).
 *
 * @returns `null` fields are skipped: the user never chose, so the device's own detection stays.
 */
export const SettingSync = () => {
  const { data: settings } = useQuery(settingsQueries.mine());
  const { setMode } = useColorScheme();
  const locale: TLocale = useLocale();
  const [, startTransition] = useTransition();
  const hasApplied = useRef<boolean>(false);

  useEffect(() => {
    if (!settings || hasApplied.current) return;

    hasApplied.current = true;

    if (settings.theme) setMode(settings.theme);

    if (settings.locale && settings.locale !== locale)
      startTransition(() => setLocale(settings.locale));
  }, [settings, locale, setMode]);

  return null;
};
