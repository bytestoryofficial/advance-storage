import { staggerItem } from '@/lib/motion/motion-variants';
import { pluralize } from '@/lib/format';

import { CardItem, CardLink, CardMeta, CardTitle, KindChip } from './collection-card.styles';

import { COLLECTION_KIND_LABELS } from '../../constants/collections.constants';

import type { TCollectionEntry } from '../../collections.types';

interface ICollectionCardProps {
  collection: TCollectionEntry;
}

export const CollectionCard = ({ collection }: ICollectionCardProps) => (
  <CardItem variants={staggerItem}>
    <CardLink href={`/collections/${collection.slug}`}>
      <KindChip label={COLLECTION_KIND_LABELS[collection.kind]} size="small" variant="outlined" />
      <CardTitle>{collection.nameRu ?? collection.slug}</CardTitle>
      <CardMeta>{pluralize(collection.itemCount, 'item')}</CardMeta>
    </CardLink>
  </CardItem>
);
