'use client';

import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import { useTranslations } from 'next-intl';

import { ResetButton } from './reset-filters.styles';

// ============================================ TYPES ============================================

interface IResetFiltersProps {
  // Filters set right now; 0 hides the button.
  count: number;
  onReset: () => void;
}

// ============================================ COMPONENT ============================================

/** "Reset (3)": clears all filters */
export const ResetFilters = ({ count, onReset }: IResetFiltersProps) => {
  const t = useTranslations('catalog');

  if (count === 0) return null;

  return (
    <ResetButton type="button" onClick={onReset} aria-label={t('resetLabel', { count })}>
      <RestartAltRounded aria-hidden />
      {t('reset', { count })}
    </ResetButton>
  );
};
