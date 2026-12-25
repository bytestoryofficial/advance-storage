'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';

import type { TItemEnchantment } from '@advance-storage/shared/schemas/item-lore';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';
import { useEnchantmentName } from '../item-lore/use-enchantment-name';

import { EnchantmentRow } from './enchantment-row';
import { Rows } from './lore-enchantments.styles';

// ============================================ TYPES ============================================

interface ILoreEnchantmentsProps {
  enchantments: readonly TItemEnchantment[];
}

// ============================================ COMPONENT ============================================

/** The item's enchantments in its own order, each against vanilla's highest level. */
export const LoreEnchantments = ({ enchantments }: ILoreEnchantmentsProps) => {
  const t = useTranslations('itemPage.lore');
  const labelId: string = useId();
  const nameOf = useEnchantmentName();

  const rows = enchantments.map((enchantment: TItemEnchantment) => (
    <EnchantmentRow key={enchantment.id} enchantment={enchantment} name={nameOf(enchantment.id)} />
  ));

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{t('enchantments')}</SectionLabel>
      <Rows>{rows}</Rows>
    </LoreSection>
  );
};
