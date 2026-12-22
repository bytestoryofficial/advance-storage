'use client';

import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { useTranslations } from 'next-intl';

import {
  itemDisplayName,
  kindGroupOf,
  type TItemKindGroup,
} from '../../../constants/items.constants';
import type { TItemDetails } from '../../../items.types';
import { CATALOG_PARAMS } from '../../../hooks/use-catalog-filters';

import { StepLink, Steps, Trail } from './item-breadcrumbs.styles';

// ============================================ TYPES ============================================

interface IItemBreadcrumbsProps {
  item: TItemDetails;
}

// ============================================ COMPONENT ============================================

/** Catalog / the item's type (the catalog filtered by it) / the item. */
export const ItemBreadcrumbs = ({ item }: IItemBreadcrumbsProps) => {
  const t = useTranslations('itemPage');
  const tGroup = useTranslations('kindFilter.group');

  const group: TItemKindGroup = kindGroupOf(item.kind);

  return (
    <Trail aria-label={t('breadcrumb')}>
      <Steps>
        <li>
          <StepLink href="/">
            <ArrowBackRounded aria-hidden />
            {t('catalog')}
          </StepLink>
        </li>
        <li>
          <StepLink href={`/?${CATALOG_PARAMS.type}=${group}`}>{tGroup(group)}</StepLink>
        </li>
        <li aria-current="page">{itemDisplayName(item)}</li>
      </Steps>
    </Trail>
  );
};
