'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { useTranslations } from 'next-intl';

import {
  Body,
  CardLink,
  Footer,
  GoDot,
  IconArea,
  Meta,
  Name,
  RarityLine,
  TagSlot,
} from './item-card.styles';
import { ItemIcon } from '@/components/item-icon/item-icon';
import { RarityTag } from '../rarity-tag/rarity-tag';

import { itemDisplayName } from '../../constants/items.constants';
import { TItemListEntry } from '../../items.types';

// ============================================ CONSTANTS ============================================

const ICON_SIZE_PX: number = 64;

// ============================================ TYPES ============================================

interface IItemCardProps {
  item: TItemListEntry;
}

// ============================================ COMPONENT ============================================

export const ItemCard = ({ item }: IItemCardProps) => {
  const t = useTranslations('item');

  const name: string = itemDisplayName(item);
  const meta: string = [t(`kind.${item.kind}`), item.modelKind === 'three_d' && t('model3d')]
    .filter(Boolean)
    .join(' · ');

  return (
    <CardLink href={`/items/${item.id}`} data-rarity={item.rarity}>
      <IconArea>
        <TagSlot>
          <RarityTag rarity={item.rarity} />
        </TagSlot>

        <ItemIcon file={item.asset?.iconFile ?? null} size={ICON_SIZE_PX} framed={false} />
        <RarityLine aria-hidden />
      </IconArea>

      <Body>
        <Name title={name}>{name}</Name>

        <Footer>
          <Meta>{meta}</Meta>

          <GoDot aria-hidden>
            <ArrowForwardRounded />
          </GoDot>
        </Footer>
      </Body>
    </CardLink>
  );
};
