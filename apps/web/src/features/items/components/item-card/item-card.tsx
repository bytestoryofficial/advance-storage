'use client';

import CheckRounded from '@mui/icons-material/CheckRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { ItemIcon } from '@/components/item-icon/item-icon';
import { RarityTag } from '../rarity-tag/rarity-tag';

import { ITEM_PAGE_ENABLED, itemDisplayName } from '../../constants/items.constants';
import type { TItemListEntry } from '../../items.types';
import { itemQueries } from '../../items.queries';

import {
  AddButton,
  Body,
  CardRoot,
  CaseName,
  Footer,
  IconArea,
  Meta,
  MoreCases,
  NameLink,
  NameText,
  OwnedBadge,
  RarityLine,
  TagSlot,
} from './item-card.styles';

// ============================================ CONSTANTS ============================================

const ICON_SIZE_PX: number = 64;

// ============================================ TYPES ============================================

interface IItemCardProps {
  item: TItemListEntry;
  // Copies in the member's inventory; 0 = not owned.
  ownedCount: number;
  // Adds one copy.
  onAdd: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * One catalog item: icon with rarity, name (the link to its page), category, owned badge,
 * and the + button that adds a copy.
 */
export const ItemCard = ({ item, ownedCount, onAdd }: IItemCardProps) => {
  const t = useTranslations('item');
  const tCatalog = useTranslations('catalog');
  const queryClient = useQueryClient();

  const name: string = itemDisplayName(item);
  const meta: string = [t(`kind.${item.kind}`), item.modelKind === 'three_d' && t('model3d')]
    .filter(Boolean)
    .join(' · ');

  const prefetchDetails = (): void => {
    void queryClient.prefetchQuery(itemQueries.detail(item.id));
  };

  const ownedBadge = ownedCount > 0 && (
    <OwnedBadge aria-label={tCatalog('owned', { count: ownedCount })}>
      <CheckRounded aria-hidden />
      {ownedCount > 1 && `×${ownedCount}`}
    </OwnedBadge>
  );

  const nameElement = ITEM_PAGE_ENABLED ? (
    <NameLink
      href={`/items/${item.id}`}
      title={name}
      onMouseEnter={prefetchDetails}
      onFocus={prefetchDetails}
    >
      {name}
    </NameLink>
  ) : (
    <NameText title={name}>{name}</NameText>
  );

  const caseLine = item.caseName && (
    <CaseName title={item.caseName}>
      {item.caseName}
      {item.moreCases > 0 && <MoreCases>+{item.moreCases}</MoreCases>}
    </CaseName>
  );

  return (
    <CardRoot data-rarity={item.rarity}>
      <IconArea>
        <TagSlot>
          <RarityTag rarity={item.rarity} />
        </TagSlot>

        {ownedBadge}

        <ItemIcon file={item.asset?.iconFile ?? null} size={ICON_SIZE_PX} framed={false} />
        <RarityLine aria-hidden />
      </IconArea>

      <Body>
        {nameElement}
        {caseLine}

        <Footer>
          <Meta>{meta}</Meta>

          <AddButton aria-label={tCatalog('add', { name })} onClick={onAdd}>
            <AddRounded aria-hidden />
          </AddButton>
        </Footer>
      </Body>
    </CardRoot>
  );
};
