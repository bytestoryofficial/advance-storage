'use client';

import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { type MouseEvent, useTransition } from 'react';

import { LOCALES, TLocale } from '@advance-storage/shared/schemas/settings';

import { useSavePreference } from '@/features/settings';

import { LOCALE_META } from '@/i18n/config';
import { setLocale } from '@/i18n/actions';

// ============================================ COMPONENT ============================================

/**
 * Short name (UA / EN ...) buttons. The active language is pressed.
 *
 * The change runs in a transition: the buttons stay visible but disabled while the
 * server re-renders the page in the new language
 */
export const LocaleSwitcher = () => {
  const locale: TLocale = useLocale();
  const t = useTranslations('language');
  const savePreference = useSavePreference();
  const [isPending, startTransition] = useTransition();

  const handleChange = (_event: MouseEvent<HTMLElement>, next: TLocale | null): void => {
    if (!next || next === locale) return;

    startTransition(() => setLocale(next));
    savePreference({ locale: next });
  };

  const buttons = LOCALES.map((code: TLocale) => (
    <ToggleButton key={code} value={code} lang={code} aria-label={LOCALE_META[code].native}>
      {LOCALE_META[code].short}
    </ToggleButton>
  ));

  return (
    <ToggleButtonGroup
      value={locale}
      onChange={handleChange}
      disabled={isPending}
      size="small"
      aria-label={t('label')}
      exclusive
    >
      {buttons}
    </ToggleButtonGroup>
  );
};
