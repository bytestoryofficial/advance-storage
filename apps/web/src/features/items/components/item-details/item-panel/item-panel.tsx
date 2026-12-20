'use client';

import { useTranslations } from 'next-intl';

import {
  itemDisplayName,
  kindGroupIconUrl,
  kindGroupOf,
  type TItemKindGroup,
} from '../../../constants/items.constants';
import type { TItemDetails, TItemDrop } from '../../../items.types';
import { CATALOG_PARAMS } from '../../../hooks/use-catalog-filters';

import { DropsList } from '../drops-list/drops-list';
import { ItemFacts } from '../item-facts/item-facts';
import { ItemName } from '../item-name/item-name';
import { OwnedCard } from '../owned-card/owned-card';
import { RarityMeter } from '../rarity-meter/rarity-meter';

import {
  CaseName,
  Eyebrow,
  KindIcon,
  KindLink,
  Meta,
  PanelRoot,
  Title,
  TitleBlock,
} from './item-panel.styles';

// ============================================ TYPES ============================================

interface IItemPanelProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/** Everything next to the stage: name, type and case, rarity, owned copies, drops, facts. */
export const ItemPanel = ({ item }: IItemPanelProps) => {
  const t = useTranslations('itemPage');
  const tKind = useTranslations('item.kind');

  const group: TItemKindGroup = kindGroupOf(item.kind);
  const mainDrop: TItemDrop | undefined = item.drops[0];

  const fromCase = mainDrop && (
    <>
      <span>{t('from')}</span>
      <CaseName>{mainDrop.collectionNameRu ?? mainDrop.collectionSlug}</CaseName>
    </>
  );

  return (
    <PanelRoot aria-labelledby="item-title">
      <TitleBlock>
        <Eyebrow>{t('eyebrow')}</Eyebrow>
        <Title id="item-title" lang="ru">
          <ItemName name={itemDisplayName(item)} nameStyle={item.nameStyle} />
        </Title>

        <Meta>
          <KindLink href={`/?${CATALOG_PARAMS.type}=${group}`}>
            <KindIcon src={kindGroupIconUrl(group)} alt="" width={16} height={16} />
            {tKind(item.kind)}
          </KindLink>

          {fromCase}
        </Meta>
      </TitleBlock>

      <RarityMeter rarity={item.rarity} />
      <OwnedCard item={item} />
      <DropsList drops={item.drops} />
      <ItemFacts item={item} />
    </PanelRoot>
  );
};
