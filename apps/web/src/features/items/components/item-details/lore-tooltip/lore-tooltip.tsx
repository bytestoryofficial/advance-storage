'use client';

import { useId, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';

import type { TItemEnchantment } from '@advance-storage/shared/schemas/item-lore';

import { itemDisplayName } from '../../../constants/items.constants';
import type { TItemDetails } from '../../../items.types';

import { ItemName } from '../item-name/item-name';
import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';
import { toRoman } from '../item-lore/lore.constants';
import { useEnchantmentName } from '../item-lore/use-enchantment-name';

import { Line, Run, Title, Tooltip } from './lore-tooltip.styles';

// ============================================ TYPES ============================================

type TLoreLine = NonNullable<TItemDetails['loreLines']>[number];
type TLoreRun = TLoreLine[number];

interface ILoreTooltipProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/**
 * «In game»: the item's tooltip as the game draws it.
 * Name in its colours, enchantments in grey, then every lore line with its own colours.
 */
export const LoreTooltip = ({ item }: ILoreTooltipProps) => {
  const t = useTranslations('itemPage.lore');
  const labelId: string = useId();
  const nameOf = useEnchantmentName();

  // ====== VIEW ======

  const enchantmentLines = (item.enchantments ?? []).map((enchantment: TItemEnchantment) => (
    <Line key={enchantment.id}>
      {nameOf(enchantment.id)} {toRoman(enchantment.level)}
    </Line>
  ));

  const loreLines = (item.loreLines ?? []).map((line: TLoreLine, lineIndex: number) => (
    <Line key={lineIndex}>
      {line.map((run: TLoreRun, runIndex: number) => (
        <Run
          key={runIndex}
          data-bold={run.bold}
          data-italic={run.italic}
          data-underlined={run.underlined}
          data-strikethrough={run.strikethrough}
          style={{ '--run-color': run.color ?? undefined } as CSSProperties}
        >
          {run.text}
        </Run>
      ))}
    </Line>
  ));

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{t('inGame')}</SectionLabel>

      <Tooltip lang="ru">
        <Title>
          <ItemName name={itemDisplayName(item)} nameStyle={item.nameStyle} />
        </Title>
        {enchantmentLines}
        {loreLines}
      </Tooltip>
    </LoreSection>
  );
};
