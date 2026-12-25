'use client';

import { useTranslations } from 'next-intl';

import {
  ENCHANTMENT_MAX_LEVEL,
  enchantmentStatus,
  type IEnchantmentStatus,
  type TItemEnchantment,
} from '@advance-storage/shared/schemas/item-lore';

import { toRoman } from '../item-lore/lore.constants';

import { Bar, Bars, Level, Name, Row, Status } from './lore-enchantments.styles';

// ============================================ CONSTANTS ============================================

/** More bars than this would stretch the row; such levels still show as a number. */
const MAX_BARS: number = 10;

// ============================================ TYPES ============================================

type TBarState = 'on' | 'over' | 'off';

interface IEnchantmentRowProps {
  enchantment: TItemEnchantment;
  // Already in the page's language
  name: string;
}

// ============================================ HELPERS ============================================

/**
 * One bar per level up to vanilla's max (or the item's level, if higher).
 * Levels the item has are `on`, levels past the max are `over`, the rest `off`.
 * Unknown enchantments get exactly their level in bars.
 */
const toBars = (enchantment: TItemEnchantment): TBarState[] => {
  const max: number = ENCHANTMENT_MAX_LEVEL[enchantment.id] ?? enchantment.level;
  const count: number = Math.min(Math.max(max, enchantment.level), MAX_BARS);

  return Array.from({ length: count }, (_, index: number): TBarState => {
    if (index >= enchantment.level) return 'off';

    return index >= max ? 'over' : 'on';
  });
};

// ============================================ COMPONENT ============================================

/** «Острота V» with its level as bars and MAX LEVEL, +2 OVER MAX or 3 / 5 beside it. */
export const EnchantmentRow = ({ enchantment, name }: IEnchantmentRowProps) => {
  const t = useTranslations('itemPage.lore');

  const status: IEnchantmentStatus = enchantmentStatus(enchantment);
  const max: number | undefined = ENCHANTMENT_MAX_LEVEL[enchantment.id];

  // ====== VIEW ======

  const statusText: string =
    status.kind === 'max'
      ? t('maxLevel')
      : status.kind === 'over'
        ? t('overMax', { count: status.over })
        : max !== undefined
          ? t('levelOf', { level: enchantment.level, max })
          : '';

  const bars = toBars(enchantment).map((state: TBarState, index: number) => (
    <Bar key={index} data-state={state} />
  ));

  return (
    <Row>
      <Name title={name}>
        {name}
        <Level>{toRoman(enchantment.level)}</Level>
      </Name>
      <Bars aria-hidden>{bars}</Bars>
      <Status data-kind={status.kind}>{statusText}</Status>
    </Row>
  );
};
