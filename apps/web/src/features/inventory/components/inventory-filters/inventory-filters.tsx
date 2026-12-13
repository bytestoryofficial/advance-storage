'use client';

import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { type ChangeEvent, type MouseEvent, useEffect, useState } from 'react';

import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { MIN_SEARCH_LENGTH, SALE_STATUS_FILTERS } from '../../constants/inventory.constants';
import type { IInventoryFilters, TSaleStatus } from '../../inventory.types';

import { SearchField, Toolbar } from './inventory-filters.styles';

// ============================================ CONSTANTS ============================================

const SEARCH_DELAY_MS: number = 300;

// ============================================ TYPES ============================================

interface IInventoryFiltersProps {
  filters: IInventoryFilters;
  onChange: (next: IInventoryFilters) => void;
}

// ============================================ COMPONENT ============================================

/**
 * Search and sale status. The text field updates instantly; the filter (and the URL) only
 * after typing pauses. Text shorter than the API accepts counts as no search.
 */
export const InventoryFilters = ({ filters, onChange }: IInventoryFiltersProps) => {
  const [text, setText] = useState<string>(filters.q);
  const debounced: string = useDebouncedValue(text.trim(), SEARCH_DELAY_MS);

  useEffect(() => {
    const q: string = debounced.length >= MIN_SEARCH_LENGTH ? debounced : '';

    if (q !== filters.q) onChange({ ...filters, q });
  }, [debounced, filters, onChange]);

  const handleStatus = (_event: MouseEvent<HTMLElement>, next: TSaleStatus | null): void => {
    // Clicking the selected button again gives `null`: keep the current status
    if (next !== null) onChange({ ...filters, status: next });
  };

  const statusButtons = SALE_STATUS_FILTERS.map((filter) => (
    <ToggleButton key={filter.value} value={filter.value}>
      {filter.label}
    </ToggleButton>
  ));

  return (
    <Toolbar>
      <SearchField>
        <TextField
          value={text}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setText(event.target.value)}
          type="search"
          size="small"
          fullWidth
          label="Search my items"
          placeholder="Name or ID"
        />
      </SearchField>

      <ToggleButtonGroup
        value={filters.status}
        exclusive
        size="small"
        onChange={handleStatus}
        aria-label="Filter by sale status"
      >
        {statusButtons}
      </ToggleButtonGroup>
    </Toolbar>
  );
};
