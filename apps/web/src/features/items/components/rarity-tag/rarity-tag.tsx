import { useTranslations } from 'next-intl';

import { RarityTagRoot } from './rarity-tag.styles';
import { TItemRarity } from '../../items.types';

// ============================================ TYPES ============================================

interface IRarityTagProps {
  rarity: TItemRarity;
}

// ============================================ COMPONENT ============================================

/** An item's rarity as a coloured label: "LEGENDARY", "UNKNOWN"… */
export const RarityTag = ({ rarity }: IRarityTagProps) => {
  const t = useTranslations('item.rarity');

  return <RarityTagRoot data-rarity={rarity}>{t(rarity)}</RarityTagRoot>;
};
