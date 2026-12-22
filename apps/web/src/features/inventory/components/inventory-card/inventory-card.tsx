'use client';

import LocalOfferRounded from '@mui/icons-material/LocalOfferRounded';
import { useTranslations } from 'next-intl';

import { itemDisplayName } from '@/features/items/constants/items.constants';
import { RarityTag } from '@/features/items/components/rarity-tag/rarity-tag';
import {
  Body,
  CardRoot,
  Footer,
  ForSaleMark,
  IconArea,
  Meta,
  NameButton,
  RarityLine,
  TagSlot,
} from '@/features/items/components/item-card/item-card.styles';

import { ItemIcon } from '@/components/item-icon/item-icon';

import type { TInventoryItem } from '../../inventory.types';

// ============================================ CONSTANTS ============================================

const ICON_SIZE_PX: number = 64;

// ============================================ TYPES ============================================

interface IInventoryCardProps {
  entry: TInventoryItem;
  isSelected: boolean;
  onSelect: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * One owned copy: the catalog card's look, but a click selects it (for the inspect panel)
 * instead of opening the item page. Listed copies carry a small price-tag mark.
 */
export const InventoryCard = ({ entry, isSelected, onSelect }: IInventoryCardProps) => {
  const t = useTranslations('inventory');
  const tItem = useTranslations('item');
  const { item, edition } = entry;

  const name: string = itemDisplayName({ ...item, primaryAlias: item.aliases[0]?.alias ?? null });

  const meta: string = edition
    ? t('edition', {
        case: edition.collection.nameRu ?? edition.collection.slug,
        edition: edition.editionNo,
      })
    : tItem(`kind.${item.kind}`);

  const forSaleMark = entry.forSale && (
    <ForSaleMark role="img" aria-label={t('forSale')}>
      <LocalOfferRounded aria-hidden />
    </ForSaleMark>
  );

  return (
    <CardRoot data-rarity={item.rarity}>
      <IconArea>
        <TagSlot>
          <RarityTag rarity={item.rarity} />
        </TagSlot>
        {forSaleMark}
        <ItemIcon file={item.asset?.iconFile ?? null} size={ICON_SIZE_PX} framed={false} />
        <RarityLine aria-hidden />
      </IconArea>

      <Body>
        <NameButton type="button" aria-pressed={isSelected} onClick={onSelect} title={name}>
          {name}
        </NameButton>
        <Footer>
          <Meta>{meta}</Meta>
        </Footer>
      </Body>
    </CardRoot>
  );
};
