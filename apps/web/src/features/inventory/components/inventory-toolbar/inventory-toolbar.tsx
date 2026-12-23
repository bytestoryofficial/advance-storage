'use client';

import { useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import { SearchField } from '@/components/search-field/search-field';

import { SALE_STATUSES } from '../../constants/inventory.constants';
import { inventoryQueries } from '../../inventory.queries';
import type { TInventorySummary, TSaleStatus } from '../../inventory.types';

import { Tab, TabCount, Tabs, ToolbarRoot, Underline } from './inventory-toolbar.styles';

// ============================================ HELPERS ============================================

/**
 * The number shown on a status tab.
 *
 * @param status - The tab.
 * @param summary - Total and listed copies.
 */
const countFor = (status: TSaleStatus, summary: TInventorySummary): number => {
  if (status === 'for_sale') return summary.forSale;
  if (status === 'kept') return summary.total - summary.forSale;
  return summary.total;
};

// ============================================ TYPES ============================================

interface IInventoryToolbarProps {
  /** The search in the URL. */
  search: string;
  status: TSaleStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: TSaleStatus) => void;
}

// ============================================ COMPONENT ============================================

/**
 * Search + status filter. The tabs are toggle buttons (`aria-pressed`), not ARIA tabs:
 * they filter one list, they don't switch between panels.
 */
export const InventoryToolbar = ({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: IInventoryToolbarProps) => {
  const t = useTranslations('inventory');
  const format = useFormatter();
  const { data: summary } = useQuery(inventoryQueries.summary());

  // Unique per instance, so two toolbars on one page never share one underline
  const underlineId: string = `inventory-status-${useId()}`;

  const tabs = SALE_STATUSES.map((value: TSaleStatus) => {
    const isActive: boolean = value === status;
    const count = summary && <TabCount>{format.number(countFor(value, summary))}</TabCount>;
    const underline = isActive && <Underline layoutId={underlineId} aria-hidden />;

    return (
      <Tab key={value} aria-pressed={isActive} onClick={() => onStatusChange(value)}>
        {t(`status.${value}`)}
        {count}
        {underline}
      </Tab>
    );
  });

  return (
    <ToolbarRoot>
      <SearchField
        label={t('search')}
        placeholder={t('searchPlaceholder')}
        clearLabel={t('clearSearch')}
        value={search}
        onChange={onSearchChange}
      />

      <Tabs role="group" aria-label={t('statusLabel')}>
        {tabs}
      </Tabs>
    </ToolbarRoot>
  );
};
