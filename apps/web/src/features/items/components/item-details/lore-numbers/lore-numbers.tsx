'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';
import { useEnchantmentName } from '../item-lore/use-enchantment-name';

import type { IEnchantmentEffect } from './enchantment-effects';
import { EffectCard } from './effect-card';
import { Cards, Intro } from './lore-numbers.styles';

// ============================================ TYPES ============================================

interface ILoreNumbersProps {
  // Already worked out by `enchantmentEffects`, never empty here
  effects: readonly IEnchantmentEffect[];
}

// ============================================ COMPONENT ============================================

/**
 * What the enchantments do, in numbers: one card per enchantment,
 * each said in words and set against vanilla's best level.
 */
export const LoreNumbers = ({ effects }: ILoreNumbersProps) => {
  const t = useTranslations('itemPage.lore.numbers');
  const labelId: string = useId();
  const nameOf = useEnchantmentName();

  const cards = effects.map((effect: IEnchantmentEffect) => (
    <EffectCard key={effect.id} effect={effect} name={nameOf(effect.id)} />
  ));

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{t('title')}</SectionLabel>

      <Intro>{t('intro')}</Intro>
      <Cards>{cards}</Cards>
    </LoreSection>
  );
};
