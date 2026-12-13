'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import TableContainer from '@mui/material/TableContainer';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import { useState } from 'react';

import { ItemPicker } from '@/features/items';

import { ErrorState } from '@/components/error-state/error-state';
import { InventoryRow } from './inventory-row';

import { inventoryQueries } from '../../inventory.queries';

import { TItemListEntry } from '@/features/items/items.types';
import type { TInventoryItem } from '../../inventory.types';

import { Footer, Muted } from './inventory-table.styles';

export const InventoryTable = () => {
  const { data, error, isPending, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery(inventoryQueries.list());

  const [picked, setPicked] = useState<TItemListEntry | null>(null);

  if (isPending) return <Skeleton variant="rectangular" height={320} sx={{ borderRadius: 2 }} />;

  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;

  const entries: TInventoryItem[] = data.pages.flatMap((page) => page.items);

  if (entries.length === 0)
    return <Muted>Your inventory is empty. Add the first item to start tracking.</Muted>;

  const loadMore = hasNextPage ? (
    <Footer>
      <Button variant="outlined" onClick={() => void fetchNextPage()} loading={isFetchingNextPage}>
        Load more
      </Button>
    </Footer>
  ) : null;

  return (
    <>
      <TableContainer component={Paper}>
        <ItemPicker value={picked} onChange={setPicked} />

        <Table size="small" aria-label="My inventory">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Bought for</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Acquired</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {entries.map((entry: TInventoryItem) => (
              <InventoryRow key={entry.id} entry={entry} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {loadMore}
    </>
  );
};
