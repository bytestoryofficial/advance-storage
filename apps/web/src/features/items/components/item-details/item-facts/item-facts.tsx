'use client';

import { useTranslations } from 'next-intl';

import { Tag } from '@/components/tag/tag';

import type { TItemDetails } from '../../../items.types';

import { Code, FactsRoot } from './item-facts.styles';

// ============================================ TYPES ============================================

interface IItemFactsProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/** The technical side: pack IDs, how the item is drawn, and its other names. */
export const ItemFacts = ({ item }: IItemFactsProps) => {
  const t = useTranslations('itemPage');

  const none: string = t('facts.none');

  // How the item is drawn: «3D model», «Flat icon · animated», or missing from the pack
  const describeRender = (): string => {
    if (!item.asset) return t('render.missing');

    const kind: string = t(`render.${item.asset.kind}`);

    return item.asset.animated ? t('render.animated', { render: kind }) : kind;
  };

  const aliases =
    item.aliases.length > 0
      ? item.aliases.map((alias: string) => <Tag key={alias}>{alias}</Tag>)
      : none;

  return (
    <FactsRoot>
      <dt>{t('facts.nexoId')}</dt>
      <dd>{item.nexoId ? <Code>{item.nexoId}</Code> : none}</dd>
      <dt>{t('facts.eiId')}</dt>
      <dd>{item.eiId ? <Code>{item.eiId}</Code> : none}</dd>
      <dt>{t('facts.render')}</dt>
      <dd>{describeRender()}</dd>
      <dt>{t('facts.aliases')}</dt>
      <dd>{aliases}</dd>
    </FactsRoot>
  );
};
