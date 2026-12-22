'use client';

import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { TCollectionProgress } from '../../inventory.types';
import { inventoryQueries } from '../../inventory.queries';

import {
  CaseName,
  Count,
  Empty,
  Eyebrow,
  Fill,
  List,
  ProgressRoot,
  Row,
  RowHead,
  Title,
  TitleAccent,
  Toggle,
  Track,
} from './collection-progress.styles';

// ============================================ CONSTANTS ============================================

/** Rows shown before "Show all": enough for the newest cases, short enough to keep Rarity in view. */
const VISIBLE_COLLECTIONS: number = 5;

// ============================================ TYPES ============================================

interface ICollectionProgressProps {
  // The case currently filtering the catalog: its row is highlighted.
  activeSlug: string;
  // A row was clicked: filter by its case, or clear the filter if it's the active one.
  onSelect: (slug: string) => void;
}

// ============================================ COMPONENT ============================================

/**
 * "Your collection": how much of each case's latest edition the member owns.
 * Refreshes with every inventory change, so the bars move right after a quick add.
 */
export const CollectionProgress = ({ activeSlug, onSelect }: ICollectionProgressProps) => {
  const t = useTranslations('progress');
  const { data: collections } = useQuery(inventoryQueries.progress());
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const all: TCollectionProgress[] = collections ?? [];
  const hasAny: boolean = all.some((entry) => entry.owned > 0);
  const hiddenCount: number = Math.max(all.length - VISIBLE_COLLECTIONS, 0);

  const visible: TCollectionProgress[] = isExpanded
    ? all
    : all.filter((entry, index) => index < VISIBLE_COLLECTIONS || entry.slug === activeSlug);

  const rows = visible.map((entry: TCollectionProgress) => {
    const name: string = entry.nameRu ?? entry.slug;
    const isActive: boolean = entry.slug === activeSlug;
    const ratio: number = entry.total > 0 ? entry.owned / entry.total : 0;

    return (
      <li key={entry.slug}>
        <Row
          aria-pressed={isActive}
          aria-label={t('filterBy', { name })}
          data-complete={entry.total > 0 && entry.owned === entry.total}
          onClick={() => onSelect(isActive ? '' : entry.slug)}
        >
          <RowHead>
            <CaseName>{name}</CaseName>
            <Count>
              {entry.owned}
              <span> / {entry.total}</span>
            </Count>
          </RowHead>

          <Track aria-hidden>
            <Fill style={{ transform: `scaleX(${ratio})` }} />
          </Track>
        </Row>
      </li>
    );
  });

  const empty = collections && !hasAny && <Empty>{t('empty')}</Empty>;

  const toggle = hiddenCount > 0 && (
    <Toggle
      aria-expanded={isExpanded}
      aria-controls="collection-progress-list"
      onClick={() => setIsExpanded((current: boolean) => !current)}
    >
      {isExpanded ? t('showLess') : t('showAll', { count: all.length })}
      <ExpandMoreRounded aria-hidden />
    </Toggle>
  );

  return (
    <ProgressRoot aria-labelledby="collection-progress-title">
      <Eyebrow>{t('eyebrow')}</Eyebrow>

      <Title id="collection-progress-title">
        {t('title')}
        <TitleAccent>{t('titleAccent')}</TitleAccent>
      </Title>

      {empty}

      <List id="collection-progress-list">{rows}</List>
      {toggle}
    </ProgressRoot>
  );
};
