'use client';

import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import NorthEastRounded from '@mui/icons-material/NorthEastRounded';
import LabelOffRounded from '@mui/icons-material/LabelOffRounded';
import LocalOfferRounded from '@mui/icons-material/LocalOfferRounded';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import CircularProgress from '@mui/material/CircularProgress';
import { useFormatter, useTranslations } from 'next-intl';
import { AnimatePresence } from 'motion/react';
import Button from '@mui/material/Button';
import dynamic from 'next/dynamic';

import { itemDisplayName } from '@/features/items/constants/items.constants';
import { RarityTag } from '@/features/items/components/rarity-tag/rarity-tag';
import { itemQueries } from '@/features/items/items.queries';
import type { TModelSource } from '@/features/mode-viewer';

import { ItemIcon } from '@/components/item-icon/item-icon';

import { inventoryQueries } from '../../inventory.queries';
import type { TInventoryItem } from '../../inventory.types';

import {
  ActionError,
  Actions,
  Details,
  Empty,
  Fact,
  Facts,
  ItemPageLink,
  Name,
  PanelRoot,
  RemoveButton,
  Stage,
  StageKind,
  StageLine,
  StageTag,
  Where,
} from './inventory-inspect.styles';

// ============================================ CONSTANTS ============================================

const ICON_SIZE_PX: number = 128;

/** A short swap: the panel answers a click, it shouldn't make you wait. */
const SWAP = {
  initial: { opacity: 0, y: -12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35 },
} as const;

// ============================================ DYNAMIC IMPORTS ============================================

/** Three.js is large: downloaded only when the panel shows an item, and only in the browser. */
const ModelViewer = dynamic(
  () => import('@/features/mode-viewer').then((module) => module.ModelViewer),
  { ssr: false, loading: () => <CircularProgress size={28} color="inherit" /> },
);

// ============================================ TYPES ============================================

interface IInventoryInspectProps {
  /** The copy to show; `null` when the list is empty. */
  entry: TInventoryItem | null;
  /** Lists or unlists this copy. */
  onToggleSale: (entry: TInventoryItem) => void;
  /** Asks to remove this copy (the parent shows the confirmation). */
  onRemove: (entry: TInventoryItem) => void;
  /** A change to this copy is on its way: the toggle waits for it, so clicks can't race. */
  isSaving: boolean;
  /** The last change failed and was rolled back. */
  hasError: boolean;
}

// ============================================ COMPONENT ============================================

/**
 * The selected copy, big: its 3D model (or a large icon), name, case and status,
 * and its actions: list / unlist, remove.
 * Each new selection fades and rises in; the model loads only for 3D items.
 */
export const InventoryInspect = ({
  entry,
  onToggleSale,
  onRemove,
  isSaving,
  hasError,
}: IInventoryInspectProps) => {
  const t = useTranslations('inventory');
  const tItem = useTranslations('item');
  const format = useFormatter();
  const queryClient = useQueryClient();
  const { data: owned } = useQuery(inventoryQueries.owned());

  if (!entry) {
    return (
      <PanelRoot>
        <Empty>{t('inspectEmpty')}</Empty>
      </PanelRoot>
    );
  }

  const prefetchItem = (): void => {
    void queryClient.prefetchQuery(itemQueries.detail(item.id));
  };

  const { item, edition } = entry;
  const name: string = itemDisplayName({ ...item, primaryAlias: item.aliases[0]?.alias ?? null });
  const asset = item.asset;

  const source: TModelSource | null = asset?.modelFile
    ? { kind: 'model', file: asset.modelFile }
    : asset?.iconFile
      ? { kind: 'icon', file: asset.iconFile }
      : null;

  // ====== RENDER PARTS ======

  const icon = (
    <ItemIcon file={asset?.iconFile ?? null} size={ICON_SIZE_PX} framed={false} loading="eager" />
  );

  // A fresh viewer per model (`key`): the previous WebGL scene is disposed by its cleanup
  const preview = source ? (
    <ModelViewer
      key={`${source.kind}:${source.file}`}
      source={source}
      label={name}
      fill
      fallback={icon}
    />
  ) : (
    icon
  );

  const where = edition && (
    <Where>
      {t('edition', {
        case: edition.collection.nameRu ?? edition.collection.slug,
        edition: edition.editionNo,
      })}
    </Where>
  );

  // Listing is the main call to action (the yellow pill); unlisting is a quieter outlined button
  const saleButton = entry.forSale ? (
    <Button
      variant="pill"
      color="inherit"
      endIcon={<LabelOffRounded />}
      fullWidth
      disabled={isSaving}
      onClick={() => onToggleSale(entry)}
    >
      {t('unlist')}
    </Button>
  ) : (
    <Button
      variant="pill"
      endIcon={<LocalOfferRounded />}
      disabled={isSaving}
      onClick={() => onToggleSale(entry)}
    >
      {t('listForSale')}
    </Button>
  );

  const actionError = hasError && <ActionError role="alert">{t('actionFailed')}</ActionError>;

  return (
    <PanelRoot aria-live="polite" data-rarity={item.rarity}>
      <Stage>
        <StageTag>
          <RarityTag rarity={item.rarity} />
        </StageTag>

        <StageKind>{tItem(`kind.${item.kind}`)}</StageKind>
        {preview}

        <StageLine aria-hidden />
        <ItemPageLink
          href={`/items/${item.id}`}
          aria-label={t('openItemPage', { name })}
          onMouseEnter={prefetchItem}
          onFocus={prefetchItem}
        >
          <NorthEastRounded aria-hidden />
        </ItemPageLink>
      </Stage>

      {/* `wait`: the old details leave before the new ones enter, so two names never overlap */}
      <AnimatePresence mode="wait" initial={false}>
        <Details key={entry.id} {...SWAP}>
          <div>
            <Name>{name}</Name>
            {where}
          </div>

          <Facts>
            <Fact>
              <dt>{t('statusLabel')}</dt>
              <dd data-for-sale={entry.forSale}>
                {entry.forSale ? t('listedForSale') : t('notListed')}
              </dd>
            </Fact>
            <Fact>
              <dt>{t('copies')}</dt>
              <dd>{format.number(owned?.[item.id] ?? 1)}</dd>
            </Fact>

            <Fact>
              <dt>{t('added')}</dt>
              <dd>{format.dateTime(new Date(entry.acquiredAt), { dateStyle: 'medium' })}</dd>
            </Fact>
          </Facts>

          <Actions>
            {saleButton}

            <RemoveButton
              variant="text"
              size="small"
              startIcon={<DeleteOutlineRounded />}
              onClick={() => onRemove(entry)}
              fullWidth
            >
              {t('remove')}
            </RemoveButton>
          </Actions>
          {actionError}
        </Details>
      </AnimatePresence>
    </PanelRoot>
  );
};
