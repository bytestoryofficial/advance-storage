'use client';

import FullscreenExitRounded from '@mui/icons-material/FullscreenExitRounded';
import FullscreenRounded from '@mui/icons-material/FullscreenRounded';
import MouseRounded from '@mui/icons-material/MouseRounded';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import type { IModelViewerHandle, TModelSource } from '@/features/mode-viewer';

import { useFullscreen, type IFullscreen } from '@/hooks/use-fullscreen';

import { ItemIcon } from '@/components/item-icon/item-icon';
import { Tag } from '@/components/tag/tag';

import { itemDisplayName } from '../../../constants/items.constants';
import type { TItemDetails } from '../../../items.types';
import { RarityTag } from '../../rarity-tag/rarity-tag';

import {
  Badges,
  Floor,
  FloorShadow,
  Glow,
  Hint,
  NoModel,
  StageRoot,
  ToolButton,
} from './item-stage.styles';

// ============================================ DYNAMIC IMPORTS ============================================

/** Three.js is large: loaded only when a stage shows, and only in the browser. */
const ModelViewer = dynamic(
  () => import('@/features/mode-viewer').then((module) => module.ModelViewer),
  { ssr: false },
);

// ============================================ CONSTANTS ============================================

/** The icon's size when there is no model to rotate. */
const FALLBACK_ICON_PX: number = 128;

// ============================================ TYPES ============================================

interface IItemStageProps {
  item: TItemDetails;
}

// ============================================ HELPERS ============================================

/** What the viewer shows: the 3D bundle, else the flat icon extruded, else nothing. */
const toModelSource = (asset: TItemDetails['asset']): TModelSource | null => {
  if (asset?.modelFile) return { kind: 'model', file: asset.modelFile };
  if (asset?.iconFile) return { kind: 'icon', file: asset.iconFile };

  return null;
};

// ============================================ COMPONENT ============================================

/**
 * The item's big 3D view on a glow in its rarity colour, over a grid floor.
 * The model always spins; dragging turns it by hand, and the spin resumes on release.
 * Without WebGL or a model, the plain icon stands in.
 */
export const ItemStage = ({ item }: IItemStageProps) => {
  const t = useTranslations('itemPage');
  const stageRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<IModelViewerHandle>(null);
  const fullscreen: IFullscreen = useFullscreen();

  const source: TModelSource | null = toModelSource(item.asset);

  // Wheel zoom only in full screen: on the page, the wheel must keep scrolling it
  useEffect(() => {
    viewerRef.current?.setZoom(fullscreen.isFullscreen);
  }, [fullscreen.isFullscreen]);

  // ====== VIEW ======

  const icon = (
    <ItemIcon file={item.asset?.iconFile ?? null} size={FALLBACK_ICON_PX} framed={false} />
  );

  const fullscreenButton = fullscreen.isSupported && (
    <ToolButton
      aria-label={fullscreen.isFullscreen ? t('viewer.exitFullscreen') : t('viewer.fullscreen')}
      onClick={() => fullscreen.toggle(stageRef.current)}
    >
      {fullscreen.isFullscreen ? (
        <FullscreenExitRounded aria-hidden />
      ) : (
        <FullscreenRounded aria-hidden />
      )}
    </ToolButton>
  );

  const view = source ? (
    <>
      <ModelViewer
        ref={viewerRef}
        source={source}
        label={itemDisplayName(item)}
        fill
        fallback={<NoModel>{icon}</NoModel>}
      />
      {fullscreenButton}
      <Hint>
        <MouseRounded aria-hidden />
        {fullscreen.isFullscreen ? t('viewer.hintZoom') : t('viewer.hint')}
      </Hint>
    </>
  ) : (
    <NoModel>
      {icon}
      {t('viewer.noModel')}
    </NoModel>
  );

  // ====== BADGES ======

  const renderTag = item.asset && <Tag>{t(`render.${item.asset.kind}`)}</Tag>;

  return (
    <StageRoot ref={stageRef}>
      <Glow aria-hidden />
      <Floor aria-hidden />
      <FloorShadow aria-hidden />

      {view}

      <Badges>
        <RarityTag rarity={item.rarity} />
        {renderTag}
      </Badges>
    </StageRoot>
  );
};
