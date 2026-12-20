'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import Button from '@mui/material/Button';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { inventoryQueries } from '@/features/inventory/inventory.queries';
import { useQuickAdd } from '@/features/inventory/use-inventory-mutations';

import { itemDisplayName } from '../../../constants/items.constants';
import type { TItemDetails } from '../../../items.types';

import { SectionLabel } from '../item-panel/item-panel.styles';

import { Actions, CountRow, CountUnit, CountValue, OwnedRoot } from './owned-card.styles';

// ============================================ TYPES ============================================

interface IOwnedCardProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/**
 * How many copies the member owns, with a button that adds one (the same optimistic add
 * as the catalog's + button) and a link to those copies in the inventory.
 * Removing is left to the inventory, where the member picks which copy goes.
 */
export const OwnedCard = ({ item }: IOwnedCardProps) => {
  const t = useTranslations('itemPage.owned');
  const { data: owned } = useQuery(inventoryQueries.owned());
  const quickAdd = useQuickAdd();

  const count: number = owned?.[item.id] ?? 0;
  const inventoryHref: string = `/inventory?q=${encodeURIComponent(itemDisplayName(item))}`;

  return (
    <OwnedRoot aria-labelledby="item-owned-title">
      <CountRow>
        <SectionLabel id="item-owned-title">{t('label')}</SectionLabel>
        <CountValue aria-live="polite">
          {count}
          <CountUnit>{t('copies', { count })}</CountUnit>
        </CountValue>
      </CountRow>

      <Actions>
        <Button
          variant="pill"
          color="inherit"
          endIcon={<AddRounded />}
          onClick={() => quickAdd.mutate(item.id)}
          fullWidth
        >
          {t('add')}
        </Button>

        <Button
          component={Link}
          href={inventoryHref}
          variant="pill"
          endIcon={<ArrowForwardRounded />}
          fullWidth
        >
          {t('open')}
        </Button>
      </Actions>
    </OwnedRoot>
  );
};
