'use client';

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import TableContainer from '@mui/material/TableContainer';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import { useState } from 'react';

import { ErrorState } from '@/components/error-state/error-state';
import { errorMessage } from '@/lib/error-message';

import { inventoryQueries } from '../../inventory.queries';
import type { IInventoryFilters, TInventoryAction, TInventoryItem } from '../../inventory.types';
import { useDeleteInventoryItem, useUpdateInventoryItem } from '../../use-inventory-mutations';

import { DeleteItemDialog } from '../delete-item-dialog/delete-item-dialog';
import { EditItemDialog } from '../edit-item-dialog/edit-item-dialog';
import { SaleDialog } from '../sale-dialog/sale-dialog';

import { InventoryRow } from './inventory-row';
import { Footer, Muted, VisuallyHidden } from './inventory-table.styles';

// ============================================ CONSTANTS ============================================

const NOTICE_DURATION_MS: number = 4000;

// ============================================ TYPES ============================================

type TDialogAction = Exclude<TInventoryAction, 'unlist'>;

/** `open: false` keeps the entry while the dialog fades out. */
interface IDialogState {
  action: TDialogAction;
  entry: TInventoryItem;
  open: boolean;
}

interface IInventoryTableProps {
  filters: IInventoryFilters;
}

// ============================================ COMPONENT ============================================

/**
 * The member's items with their actions. One instance of each dialog serves every row,
 * instead of one dialog per row.
 */
export const InventoryTable = ({ filters }: IInventoryTableProps) => {
  const {
    data,
    error,
    isPending,
    isPlaceholderData,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    ...inventoryQueries.list(filters),
    // Keep the old rows visible while a new filter loads, instead of flashing a skeleton
    placeholderData: keepPreviousData,
  });

  const update = useUpdateInventoryItem();
  const remove = useDeleteInventoryItem();

  const [dialog, setDialog] = useState<IDialogState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const dialogEntry = (action: TDialogAction): TInventoryItem | null =>
    dialog?.action === action ? dialog.entry : null;

  const closeDialog = (): void => {
    setDialog((current: IDialogState | null) => (current ? { ...current, open: false } : null));
  };

  // Unlisting is one click and optimistic: no dialog, the chip changes at once
  const unlist = (entry: TInventoryItem): void => {
    update.mutate(
      { id: entry.id, patch: { forSale: false } },
      {
        onSuccess: () => setNotice('Removed from the market'),
        onError: (mutationError: unknown) => setNotice(errorMessage(mutationError)),
      },
    );
  };

  const handleAction = (action: TInventoryAction, entry: TInventoryItem): void => {
    if (action === 'unlist') unlist(entry);
    else setDialog({ action, entry, open: true });
  };

  // Deleting is optimistic too: the row disappears at once and comes back if the server refuses
  const handleDelete = (entry: TInventoryItem): void => {
    closeDialog();
    remove.mutate(entry.id, {
      onSuccess: () => setNotice('Item deleted'),
      onError: (mutationError: unknown) => setNotice(errorMessage(mutationError)),
    });
  };

  const isFiltered: boolean = filters.q !== '' || filters.status !== 'all';

  let content;

  if (isPending) {
    content = <Skeleton variant="rectangular" height={320} sx={{ borderRadius: 2 }} />;
  } else if (error) {
    content = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else {
    const entries: TInventoryItem[] = data.pages.flatMap((page) => page.items);

    const emptyText: string = isFiltered
      ? 'No items match these filters.'
      : 'Your inventory is empty. Add the first item to start tracking.';

    const loadMore = hasNextPage ? (
      <Footer>
        <Button
          variant="outlined"
          onClick={() => void fetchNextPage()}
          loading={isFetchingNextPage}
        >
          Load more
        </Button>
      </Footer>
    ) : null;

    content =
      entries.length === 0 ? (
        <Muted>{emptyText}</Muted>
      ) : (
        <>
          <TableContainer
            component={Paper}
            aria-busy={isPlaceholderData}
            style={{ opacity: isPlaceholderData ? 0.6 : 1 }}
          >
            <Table size="small" aria-label="My inventory">
              <TableHead>
                <TableRow>
                  <TableCell>Item</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Bought for</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Acquired</TableCell>
                  <TableCell>
                    <VisuallyHidden>Actions</VisuallyHidden>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {entries.map((entry: TInventoryItem) => (
                  <InventoryRow key={entry.id} entry={entry} onAction={handleAction} />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {loadMore}
        </>
      );
  }

  return (
    <>
      {content}

      <EditItemDialog
        open={dialog?.action === 'edit' && dialog.open}
        entry={dialogEntry('edit')}
        onClose={closeDialog}
        onSaved={() => setNotice('Changes saved')}
      />
      <SaleDialog
        open={dialog?.action === 'sell' && dialog.open}
        entry={dialogEntry('sell')}
        onClose={closeDialog}
        onListed={() => setNotice('Listed on the market')}
      />
      <DeleteItemDialog
        open={dialog?.action === 'delete' && dialog.open}
        entry={dialogEntry('delete')}
        onCancel={closeDialog}
        onConfirm={handleDelete}
      />

      <Snackbar
        open={notice !== null}
        autoHideDuration={NOTICE_DURATION_MS}
        onClose={() => setNotice(null)}
        message={notice}
      />
    </>
  );
};
