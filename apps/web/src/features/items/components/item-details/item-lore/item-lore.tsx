'use client';

import type { TItemDetails } from '../../../items.types';

import { LoreAbilities } from '../lore-abilities/lore-abilities';
import { LoreEffects } from '../lore-effects/lore-effects';
import { LoreEnchantments } from '../lore-enchantments/lore-enchantments';
import { enchantmentEffects, type IEnchantmentEffect } from '../lore-numbers/enchantment-effects';
import { LoreNumbers } from '../lore-numbers/lore-numbers';
import { LoreStory } from '../lore-story/lore-story';
import { LoreTip } from '../lore-tip/lore-tip';
import { LoreTooltip } from '../lore-tooltip/lore-tooltip';

import { Column, LoreRoot, Main, Side } from './item-lore.styles';

// ============================================ TYPES ============================================

interface IItemLoreProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/**
 * What the game says about the item, under the stage: the in-game tooltip on the left,
 * then story, abilities, effects, tip and enchantments; the enchantments as numbers
 * sit under the panel. Each block shows only with data.
 */
export const ItemLore = ({ item }: IItemLoreProps) => {
  const { lore, enchantments, loreLines } = item;

  const hasEnchantments: boolean = !!enchantments && enchantments.length > 0;
  const hasTooltip: boolean = !!loreLines;
  const enchantmentNumbers: IEnchantmentEffect[] = enchantmentEffects(
    enchantments ?? [],
    item.kind,
  );

  if (!lore && !hasEnchantments && !hasTooltip) return null;

  // ====== BLOCKS ======

  const tooltip = hasTooltip && <LoreTooltip item={item} />;

  const story = lore?.story && <LoreStory story={lore.story} />;

  const abilities = lore && lore.abilities.length > 0 && (
    <LoreAbilities abilities={lore.abilities} />
  );

  const effects = lore && lore.effects.length > 0 && (
    <LoreEffects effects={lore.effects} trigger={lore.effectsTrigger} />
  );

  const tip = lore?.tip && <LoreTip tip={lore.tip} />;

  const enchantmentList = enchantments && hasEnchantments && (
    <LoreEnchantments enchantments={enchantments} />
  );

  const numbers = enchantmentNumbers.length > 0 && <LoreNumbers effects={enchantmentNumbers} />;

  return (
    <LoreRoot>
      <Main data-with-tooltip={hasTooltip}>
        {tooltip}

        <Column>
          {story}
          {abilities}
          {effects}
          {tip}
          {enchantmentList}
        </Column>
      </Main>

      {/* Always there, even empty, so the lore stops where the stage does */}
      <Side data-empty={!numbers}>{numbers}</Side>
    </LoreRoot>
  );
};
