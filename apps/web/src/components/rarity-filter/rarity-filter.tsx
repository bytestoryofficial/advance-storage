'use client';

import { useTranslations } from 'next-intl';

import { ITEM_RARITIES } from '@/features/items/constants/items.constants';
import { TItemRarity } from '@/features/items/items.types';

import { Chip, Chips, Eyebrow, FilterRoot } from './rarity-filter.styles';

// ============================================ TYPES ============================================

interface IRarityFilterProps {
  active: TItemRarity | '';
  onChange: (rarity: TItemRarity | '') => void;
}

// ============================================ COMPONENT ============================================

/**
 * The catalog's rarity filter: one chip per rarity, a single choice.
 * Clicking the active chip clears it, the same way as the case rows in Your collection.
 * `aria-pressed` tells screen readers which chip is on.
 */
export const RarityFilter = ({ active, onChange }: IRarityFilterProps) => {
  const t = useTranslations('rarityFilter');
  const tRarity = useTranslations('item.rarity');

  const chips = ITEM_RARITIES.map((rarity: TItemRarity) => {
    const isActive: boolean = rarity === active;

    return (
      <Chip
        key={rarity}
        data-rarity={rarity}
        data-active={isActive}
        aria-pressed={isActive}
        onClick={() => onChange(isActive ? '' : rarity)}
      >
        {tRarity(rarity)}
      </Chip>
    );
  });

  return (
    <FilterRoot aria-labelledby="rarity-filter-title">
      <Eyebrow id="rarity-filter-title">{t('eyebrow')}</Eyebrow>
      <Chips role="group" aria-label={t('label')} data-has-active={active !== ''}>
        {chips}
      </Chips>
    </FilterRoot>
  );
};
