'use client';

import { useTranslations } from 'next-intl';
import type { CSSProperties } from 'react';

import { ITEM_RARITIES } from '../../../constants/items.constants';
import type { TItemRarity } from '../../../items.types';

import { Bar, Bars, MeterHeader, MeterRoot, MeterValue } from './rarity-meter.styles';

// ============================================ TYPES ============================================

interface IRarityMeterProps {
  rarity: TItemRarity;
}

type TBarState = 'below' | 'current' | 'above';

// ============================================ COMPONENT ============================================

/**
 * Where the item's rarity sits among all eight tiers: «Elite · 5 / 8» and a bar per tier.
 * The bars only repeat the text, so they are hidden from screen readers.
 */
export const RarityMeter = ({ rarity }: IRarityMeterProps) => {
  const t = useTranslations('itemPage');
  const tRarity = useTranslations('item.rarity');

  const position: number = ITEM_RARITIES.indexOf(rarity);

  const bars = ITEM_RARITIES.map((tier: TItemRarity, index: number) => {
    const state: TBarState = index === position ? 'current' : index < position ? 'below' : 'above';
    const style = { '--step': index } as CSSProperties;

    return <Bar key={tier} data-rarity={tier} data-state={state} style={style} />;
  });

  return (
    <MeterRoot>
      <MeterHeader>
        <span>{t('rarity')}</span>
        <MeterValue>
          {tRarity(rarity)} ·{' '}
          {t('rarityTier', { position: position + 1, total: ITEM_RARITIES.length })}
        </MeterValue>
      </MeterHeader>
      <Bars aria-hidden>{bars}</Bars>
    </MeterRoot>
  );
};
