'use client';

import { Alert, ListItem, ListItemText } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { memo } from 'react';

import { collectionQueries } from '../../queries';

import { Rows, RowSkeleton } from './collection-list.styles';

// ============================================ CONSTANTS ============================================

const SKELETON_ROWS: number = 6;

// ============================================ COMPONENT ============================================

const CollectionListComponent = () => {
  const { data, error, isPending } = useQuery(collectionQueries.list());

  if (isPending)
    return Array.from({ length: SKELETON_ROWS }, (_, index: number) => <RowSkeleton key={index} />);

  if (error) return <Alert severity="error">{error.message}</Alert>;

  const rows = data.collections.map((collection) => (
    <ListItem key={collection.slug} divider>
      <ListItemText primary={collection.nameRu ?? collection.slug} secondary={collection.slug} />
    </ListItem>
  ));

  return <Rows>{rows}</Rows>;
};

export const CollectionList = memo(CollectionListComponent);
