'use client';

import { type MouseEvent, useId, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { LOCALES, TLocale } from '@advance-storage/shared/schemas/settings';

import { useSavePreference } from '@/features/settings';

import { Group, Indicator, Label, Option } from './locale-switcher.styles';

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

  const indicatorLayoutId: string = `locale-indicator-${useId()}`;

  const handleChange = (_event: MouseEvent<HTMLElement>, next: TLocale | null): void => {
    if (!next || next === locale) return;

    startTransition(() => setLocale(next));
    savePreference({ locale: next });
  };

  const buttons = LOCALES.map((code: TLocale) => {
    const indicator = code === locale && <Indicator layoutId={indicatorLayoutId} aria-hidden />;

    return (
      <Option key={code} value={code} aria-label={LOCALE_META[code].native} lang={code}>
        {indicator}
        <Label>{LOCALE_META[code].short}</Label>
      </Option>
    );
  });

  return (
    <Group
      value={locale}
      exclusive
      onChange={handleChange}
      disabled={isPending}
      aria-label={t('label')}
    >
      {buttons}
    </Group>
  );
};
