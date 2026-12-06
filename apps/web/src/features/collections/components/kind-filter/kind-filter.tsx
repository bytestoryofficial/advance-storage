import type { MouseEvent } from 'react';

import { KIND_FILTERS, TKindFilter } from '../../constants/collections.constants';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

// ============================================ TYPES ============================================

interface IKindFilterProps {
  value: TKindFilter;
  onChange: (value: TKindFilter) => void;
}

// ============================================ COMPONENTS ============================================

export const KindFilter = ({ value, onChange }: IKindFilterProps) => {
  const handleChange = (_event: MouseEvent<HTMLElement>, next: TKindFilter | null): void => {
    if (next !== null) onChange(next);
  };

  const buttons = KIND_FILTERS.map((filter) => (
    <ToggleButton key={filter.value} value={filter.value}>
      {filter.label}
    </ToggleButton>
  ));

  return (
    <ToggleButtonGroup
      value={value}
      size="small"
      onChange={handleChange}
      exclusive
      aria-label="Filter by kind"
    >
      {buttons}
    </ToggleButtonGroup>
  );
};
