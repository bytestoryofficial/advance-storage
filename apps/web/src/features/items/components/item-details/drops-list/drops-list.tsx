'use client';

import { useTranslations } from 'next-intl';

import { formatChance } from '@/lib/format';

import type { TItemDrop } from '../../../items.types';

import { SectionLabel } from '../item-panel/item-panel.styles';

import {
  CaseName,
  Chance,
  DropsRoot,
  Edition,
  Empty,
  Fill,
  Row,
  RowHead,
  Rows,
  Track,
} from './drops-list.styles';

// ============================================ TYPES ============================================

interface IDropsListProps {
  drops: readonly TItemDrop[];
}

// ============================================ HELPERS ============================================

/**
 * A bar's width, relative to the best chance among the item's drops: small chances
 * (2.5%) would be invisible on a 0–100 scale. An unknown chance has no bar.
 */
const barWidth = (percent: number | null, best: number): string =>
  percent === null || best === 0 ? '0%' : `${(percent / best) * 100}%`;

// ============================================ COMPONENT ============================================

/** The cases the item drops from, with each chance as a number and as a bar. */
export const DropsList = ({ drops }: IDropsListProps) => {
  const t = useTranslations('itemPage.drops');

  const best: number = Math.max(0, ...drops.map((drop: TItemDrop) => drop.dropChancePercent ?? 0));

  const rows = drops.map((drop: TItemDrop) => (
    <Row key={`${drop.collectionSlug}-${drop.editionNo}-${drop.slotOrder}`}>
      <RowHead>
        <span>
          <CaseName>{drop.collectionNameRu ?? drop.collectionSlug}</CaseName>
          <Edition> · {t('edition', { number: drop.editionNo })}</Edition>
        </span>
        <Chance>{formatChance(drop.dropChancePercent)}</Chance>
      </RowHead>
      <Track aria-hidden>
        <Fill style={{ width: barWidth(drop.dropChancePercent, best) }} />
      </Track>
    </Row>
  ));

  const content = drops.length > 0 ? <Rows>{rows}</Rows> : <Empty>{t('none')}</Empty>;

  return (
    <DropsRoot aria-labelledby="item-drops-title">
      <SectionLabel id="item-drops-title">{t('title')}</SectionLabel>
      {content}
    </DropsRoot>
  );
};
