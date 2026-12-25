'use client';

import { useId, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';

import type { TEffectTrigger } from '@advance-storage/shared/schemas/item-lore';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';
import { capitalize, effectColor } from '../item-lore/lore.constants';

import { Chip, Chips, Swatch } from './lore-effects.styles';

// ============================================ TYPES ============================================

interface ILoreEffectsProps {
  // Effect names as the game writes them: «регенерация»
  effects: readonly string[];
  trigger: TEffectTrigger | null;
}

// ============================================ COMPONENT ============================================

/** Potion effects the item gives, as chips in each effect's colour. */
export const LoreEffects = ({ effects, trigger }: ILoreEffectsProps) => {
  const t = useTranslations('itemPage.lore');
  const labelId: string = useId();

  const label: string = trigger === 'wear' ? t('effectsWear') : t('effectsUse');

  const chips = effects.map((effect: string) => {
    const style = { '--effect': effectColor(effect) } as CSSProperties;

    return (
      <Chip key={effect} style={style} lang="ru">
        <Swatch aria-hidden />
        {capitalize(effect)}
      </Chip>
    );
  });

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{label}</SectionLabel>
      <Chips>{chips}</Chips>
    </LoreSection>
  );
};
