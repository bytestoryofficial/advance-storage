'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { PageTitle } from '@/components/page-title/page-title';

import { isSaleStatus, MIN_SEARCH_LENGTH } from '../../constants/inventory.constants';
import { inventoryQueries } from '../../inventory.queries';
import type { IInventoryFilters, TSaleStatus } from '../../inventory.types';

import { InventoryToolbar } from '../inventory-toolbar/inventory-toolbar';
import { InventoryGrid } from '../inventory-grid/inventory-grid';

// ============================================ TYPES ============================================

type TInventoryParam = 'q' | 'status';

// ============================================ COMPONENT ============================================

/**
 * The inventory page's content: title with the total, search + status tabs, the cards.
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

  const statusParam: string | null = searchParams.get('status');
  const search: string = searchParams.get('q') ?? '';
  const status: TSaleStatus = isSaleStatus(statusParam) ? statusParam : 'all';
  const query: string = search.trim();

  const filters: IInventoryFilters = {
    // Shorter text isn't sent: the API would answer 400
    q: query.length >= MIN_SEARCH_LENGTH ? query : '',
    status,
  };

  /**
   * Sets one URL parameter (removes it when empty) without a server round-trip.
   * A new filter shows a different list, so the selection falls back to its first card.
   */
  const setParam = (name: TInventoryParam, value: string): void => {
    const next = new URLSearchParams(searchParams.toString());

    if (value) next.set(name, value);
    else next.delete(name);

    const queryString: string = next.toString();

    // Native history API: since Next.js 14.1 it syncs with `useSearchParams`, with no server request
    window.history.replaceState(null, '', queryString ? `${pathname}?${queryString}` : pathname);
    setSelectedId(null);
  };

  return (
    <>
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
      <InventoryGrid filters={filters} selectedId={selectedId} onSelect={setSelectedId} />
    </>
  );
};
