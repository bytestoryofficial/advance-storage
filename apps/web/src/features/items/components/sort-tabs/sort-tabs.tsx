'use client';

import { useId, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import type { TItemSort } from '@advance-storage/shared/schemas/item-sort';

import { Tab, TabsRoot, Underline } from './sort-tabs.styles';

// ============================================ CONSTANTS ============================================

/** Display order. `price` holds its place but can't be picked until prices exist. */
const SORT_TABS: readonly TItemSort[] = ['recommended', 'rarity', 'newest'];

// ============================================ TYPES ============================================

interface ISortTabsProps {
  value: TItemSort;
  onChange: (sort: TItemSort) => void;
}

// ============================================ COMPONENT ============================================

/**
 * The catalog's order as a row of text tabs; the underline slides to the active one.
 */
export const SortTabs = ({ value, onChange }: ISortTabsProps) => {
  const t = useTranslations('catalog.sort');
  const underlineId: string = `sort-underline-${useId()}`;

  const tabs: ReactNode = SORT_TABS.map((tab: TItemSort) => {
    const isActive: boolean = tab === value;

    return (
      <Tab key={tab} type="button" aria-pressed={isActive} onClick={() => onChange(tab)}>
        {t(tab)}
        {isActive && <Underline layoutId={underlineId} aria-hidden />}
      </Tab>
    );
  });

  return (
    <TabsRoot role="group" aria-label={t('label')}>
      {tabs}
    </TabsRoot>
  );
};
