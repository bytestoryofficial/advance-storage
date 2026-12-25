'use client';

import Skeleton from '@mui/material/Skeleton';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { ErrorState } from '@/components/error-state/error-state';

import { itemQueries } from '../../items.queries';
import type { TItemDrop } from '../../items.types';

import { ItemBreadcrumbs } from './item-breadcrumbs/item-breadcrumbs';
import { ItemLore } from './item-lore/item-lore';
import { ItemPanel } from './item-panel/item-panel';
import { ItemStage } from './item-stage/item-stage';
import { RelatedItems } from './related-items/related-items';
import {
  DetailsRoot,
  Hero,
  LoadingHero,
  PanelSkeleton,
  StageSkeleton,
} from './item-details.styles';

// ============================================ TYPES ============================================

interface IItemDetailsProps {
  id: string;
}

// ============================================ COMPONENT ============================================

/**
 * The item page: a big 3D stage beside the item's facts, its lore under them,
 * then more items from its case.
 * While loading, skeletons keep the layout's shape, so nothing jumps when the data arrives.
 */
export const ItemDetails = ({ id }: IItemDetailsProps) => {
  const t = useTranslations('itemPage');
  const { data: item, error, refetch } = useQuery(itemQueries.detail(id));

  if (error && !item) {
    return (
      <ErrorState error={error} notFoundMessage={t('notFound')} onRetry={() => void refetch()} />
    );
  }

  if (!item) {
    return (
      <LoadingHero aria-busy>
        <StageSkeleton variant="rounded" />
        <PanelSkeleton>
          <Skeleton width="40%" />
          <Skeleton variant="rounded" height={112} />
          <Skeleton variant="rounded" height={160} />
        </PanelSkeleton>
      </LoadingHero>
    );
  }

  // The first case it drops from: the one «More from this case» shows
  const mainDrop: TItemDrop | undefined = item.drops[0];

  return (
    <DetailsRoot data-rarity={item.rarity}>
      <ItemBreadcrumbs item={item} />

      <Hero>
        <ItemStage item={item} />
        <ItemPanel item={item} />
      </Hero>

      <ItemLore item={item} />

      {mainDrop && (
        <RelatedItems
          caseSlug={mainDrop.collectionSlug}
          caseName={mainDrop.collectionNameRu ?? mainDrop.collectionSlug}
          excludeId={item.id}
        />
      )}
    </DetailsRoot>
  );
};
