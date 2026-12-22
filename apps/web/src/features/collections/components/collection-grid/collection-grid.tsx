'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';

import { collectionQueries } from '../../queries';

import { CardSkeleton, EmptyText, Grid } from './collection-grid.styles';
import { CollectionCard } from '../collection-card/collection-card';
import { ErrorState } from '@/components/error-state/error-state';

import { staggerList } from '@/lib/motion/motion-variants';

import { TCollectionEntry } from '../../collections.types';

import { isCollectionKind } from '../../constants/collections.constants';

// ============================================ CONSTANTS ============================================

const SKELETON_CARDS: number = 8;

// ============================================ COMPONENTS ============================================

export const CollectionGrid = () => {
  const searchParams = useSearchParams();

  const kindParam: string | null = searchParams.get('kind');
  const kind = isCollectionKind(kindParam) ? kindParam : undefined;

  const { data, error, isPlaceholderData, refetch } = useQuery({
    ...collectionQueries.list(kind),
    placeholderData: keepPreviousData,
  });

  let content;

  if (data) {
    content =
      data.collections.length === 0 ? (
        <EmptyText>No collections of this kind yet.</EmptyText>
      ) : (
        <Grid
          key={kind ?? 'all'}
          variants={staggerList}
          initial="hidden"
          animate="visible"
          aria-busy={isPlaceholderData}
          style={{ opacity: isPlaceholderData ? 0.6 : 1 }}
        >
          {data.collections.map((collection: TCollectionEntry) => (
            <CollectionCard key={collection.slug} collection={collection} />
          ))}
        </Grid>
      );
  } else if (error) {
    content = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else {
    content = (
      <Grid aria-busy="true">
        {Array.from({ length: SKELETON_CARDS }, (_, index: number) => (
          <li key={index} aria-hidden="true">
            <CardSkeleton variant="rectangular" />
          </li>
        ))}
      </Grid>
    );
  }

  return <>{content}</>;
};
