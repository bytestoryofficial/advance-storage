'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { isSaleStatus } from '../../constants/inventory.constants';
import type { IInventoryFilters } from '../../inventory.types';

import { InventoryFilters } from '../inventory-filters/inventory-filters';
import { InventoryTable } from '../inventory-table/inventory-table';

// ============================================ COMPONENT ============================================

/**
 * Filters + table. The URL is the single source of truth for the filters
 * (`/inventory?q=bow&status=for_sale`): shareable, kept on reload, undone by Back.
 */
export const InventoryView = () => {
  const router = useRouter();
  const pathname: string = usePathname();
  const searchParams = useSearchParams();

  const statusParam: string | null = searchParams.get('status');
  const filters: IInventoryFilters = {
    q: searchParams.get('q') ?? '',
    status: isSaleStatus(statusParam) ? statusParam : 'all',
  };

  const handleChange = (next: IInventoryFilters): void => {
    const params = new URLSearchParams(searchParams);

    if (next.q) params.set('q', next.q);
    else params.delete('q');

    if (next.status === 'all') params.delete('status');
    else params.set('status', next.status);

    const query: string = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <>
      <InventoryFilters filters={filters} onChange={handleChange} />
      <InventoryTable filters={filters} />
    </>
  );
};
