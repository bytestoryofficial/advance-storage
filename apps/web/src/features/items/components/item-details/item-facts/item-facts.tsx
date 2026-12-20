'use client';

import { useTranslations } from 'next-intl';

import { Tag } from '@/components/tag/tag';

import type { TItemDetails } from '../../../items.types';

import { Code, FactsRoot } from './item-facts.styles';

// ============================================ TYPES ============================================

interface IItemFactsProps {
  item: TItemDetails;
}

// ============================================ HELPERS ============================================

const shortAlias = (alias: string): string => alias.split('#')[0] ?? alias;

// ============================================ COMPONENT ============================================

/** The technical side: pack IDs, how the item is drawn, and its other names. */
export const ItemFacts = ({ item }: IItemFactsProps) => {
  const t = useTranslations('itemPage');

  const none: string = t('facts.none');

  const shortAliases: string[] = [...new Set(item.aliases.map(shortAlias))];

  const aliases =
    shortAliases.length > 0
      ? shortAliases.map((alias: string) => <Tag key={alias}>{alias}</Tag>)
      : none;

  return (
    <FactsRoot>
      <dt>{t('facts.eiId')}</dt>
      <dd>{item.eiId ? <Code>{item.eiId}</Code> : none}</dd>
      <dt>{t('facts.aliases')}</dt>
      <dd>{aliases}</dd>
    </FactsRoot>
  );
};
