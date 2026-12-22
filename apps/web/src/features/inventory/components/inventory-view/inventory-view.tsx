'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { PageTitle } from '@/components/page-title/page-title';
import {
  ColumnsRoot,
  MainColumn,
  PanelSideColumn,
} from '@/components/page-columns/page-columns.styles';

import { isSaleStatus, MIN_SEARCH_LENGTH } from '../../constants/inventory.constants';
import { inventoryQueries } from '../../inventory.queries';
import type { IInventoryFilters, TInventoryItem, TSaleStatus } from '../../inventory.types';

import { InventoryToolbar } from '../inventory-toolbar/inventory-toolbar';
import { InventoryGrid } from '../inventory-grid/inventory-grid';
import { InventoryInspect } from '../inventory-inspect/inventory-inspect';
import { DeleteItemDialog } from '../delete-item-dialog/delete-item-dialog';
import { useDeleteInventoryItem, useUpdateInventoryItem } from '../../use-inventory-mutations';

// ============================================ TYPES ============================================

type TInventoryParam = 'q' | 'status';

// ============================================ COMPONENT ============================================

/**
 * The inventory page's content: title, search + status tabs and cards on the left,
 * the inspect panel for the active copy on the right.
 *
 * The filters live in the URL (`?q=bow&status=for_sale`): shareable, kept on reload,
 * undone by Back. The selection stays local state: a selected card isn't worth a link.
 */
export const InventoryView = () => {
  const t = useTranslations('inventory');
  const pathname: string = usePathname();
  const searchParams = useSearchParams();
  const { data: summary } = useQuery(inventoryQueries.summary());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const update = useUpdateInventoryItem();
  const remove = useDeleteInventoryItem();

  // The copy waiting for confirmation. `isRemoveOpen` is separate, so the dialog keeps its
  // text while it fades out after closing
  const [removeTarget, setRemoveTarget] = useState<TInventoryItem | null>(null);
  const [isRemoveOpen, setIsRemoveOpen] = useState<boolean>(false);

  const statusParam: string | null = searchParams.get('status');
  const search: string = searchParams.get('q') ?? '';
  const status: TSaleStatus = isSaleStatus(statusParam) ? statusParam : 'all';
  const query: string = search.trim();

  const filters: IInventoryFilters = {
    // Shorter text isn't sent: the API would answer 400
    q: query.length >= MIN_SEARCH_LENGTH ? query : '',
    status,
  };

  // Same cache entry as the grid: no extra request
  const { data: list } = useInfiniteQuery(inventoryQueries.list(filters));
  const entries: TInventoryItem[] = list?.pages.flatMap((page) => page.items) ?? [];

  // The selected copy while it's in the list (it can be filtered out or removed), else the first one
  const activeEntry: TInventoryItem | null =
    entries.find((entry) => entry.id === selectedId) ?? entries[0] ?? null;

  /** Sets one URL parameter (removes it when empty) without a server round-trip. */
  const setParam = (name: TInventoryParam, value: string): void => {
    const next = new URLSearchParams(searchParams.toString());

    if (value) next.set(name, value);
    else next.delete(name);

    const queryString: string = next.toString();

    // Native history API: since Next.js 14.1 it syncs with `useSearchParams`, with no server request
    window.history.replaceState(null, '', queryString ? `${pathname}?${queryString}` : pathname);
  };

  // ====== ACTIONS ======

  const handleToggleSale = (entry: TInventoryItem): void => {
    update.mutate({ id: entry.id, patch: { forSale: !entry.forSale } });
  };

  const handleRemoveRequest = (entry: TInventoryItem): void => {
    setRemoveTarget(entry);
    setIsRemoveOpen(true);
  };

  const handleRemoveConfirm = (entry: TInventoryItem): void => {
    setIsRemoveOpen(false);
    // Optimistic: the card leaves at once, and the panel falls back to the first copy
    remove.mutate(entry.id);
  };

  /** Only a change to *this* copy blocks its toggle; other copies stay clickable. */
  const isSavingActive: boolean = update.isPending && update.variables?.id === activeEntry?.id;

  /**
   * An error belongs to the copy it happened on: selecting another copy hides it.
   * (A failed removal rolls the copy back, so it can be the active one again.)
   */
  const hasActiveError: boolean =
    (update.isError && update.variables?.id === activeEntry?.id) ||
    (remove.isError && remove.variables === activeEntry?.id);

  return (
    <ColumnsRoot>
      <MainColumn>
        <PageTitle
          eyebrow={t('eyebrow')}
          title={t('title')}
          titleAccent={t('titleAccent')}
          count={summary?.total ?? null}
        />

        <InventoryToolbar
          search={search}
          status={status}
          onSearchChange={(value: string) => setParam('q', value)}
          onStatusChange={(value: TSaleStatus) => setParam('status', value === 'all' ? '' : value)}
        />

        <InventoryGrid
          filters={filters}
          activeId={activeEntry?.id ?? null}
          onSelect={setSelectedId}
          onClearFilters={() => {
            setParam('q', '');
            setParam('status', '');
          }}
        />
      </MainColumn>

      <PanelSideColumn>
        <InventoryInspect
          entry={activeEntry}
          onToggleSale={handleToggleSale}
          onRemove={handleRemoveRequest}
          isSaving={isSavingActive}
          hasError={hasActiveError}
        />
      </PanelSideColumn>

      <DeleteItemDialog
        open={isRemoveOpen}
        entry={removeTarget}
        onCancel={() => setIsRemoveOpen(false)}
        onConfirm={handleRemoveConfirm}
      />
    </ColumnsRoot>
  );
};
