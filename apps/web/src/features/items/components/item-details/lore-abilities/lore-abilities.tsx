'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';

import type { TItemAbility } from '@advance-storage/shared/schemas/item-lore';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';

import { AbilityCard } from './ability-card';
import { Bullet, Bullets, Cards } from './lore-abilities.styles';

// ============================================ TYPES ============================================

interface ILoreAbilitiesProps {
  abilities: readonly TItemAbility[];
}

// ============================================ COMPONENT ============================================

/**
 * The item's abilities. Named ones (`Способность: …`) are cards;
 * unnamed ones (`Способности:` bullets) are a plain list under them.
 */
export const LoreAbilities = ({ abilities }: ILoreAbilitiesProps) => {
  const t = useTranslations('itemPage.lore');
  const labelId: string = useId();

  const named: TItemAbility[] = abilities.filter((ability: TItemAbility) => ability.name);
  const unnamed: TItemAbility[] = abilities.filter((ability: TItemAbility) => !ability.name);

  // ====== VIEW ======

  const cards = named.length > 0 && (
    <Cards>
      {named.map((ability: TItemAbility, index: number) => (
        <AbilityCard key={`${ability.name}-${index}`} ability={ability} />
      ))}
    </Cards>
  );

  const bullets = unnamed.length > 0 && (
    <Bullets>
      {unnamed.map((ability: TItemAbility, index: number) => (
        <Bullet key={index} lang="ru">
          {ability.text}
        </Bullet>
      ))}
    </Bullets>
  );

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{t('abilities')}</SectionLabel>
      {cards}
      {bullets}
    </LoreSection>
  );
};
