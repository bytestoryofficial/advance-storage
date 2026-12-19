'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { createViewer, IViewer } from '@/lib/three-libs/create-viewer';

import { CanvasHost, Fallback, Stage, StageSkeleton } from './model-viewer.styles';
import { modelBundleQueries } from '../../model-bundle.query';

// ==================================== TYPES ===================================/

interface IModelViewerProps {
  /** Bundle file name from the API (`asset.modelFile`). */
  modelFile: string;
  /** The item's name. */
  label: string;
  /** Fill the parent instead of using its own square frame. Default: `false`. */
  fill?: boolean;
}

// ==================================== HELPER ===================================/

/** True if the browser can create a WebGL2 context. The test context is released at once. */
const isWebGLAvailable = (): boolean => {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
};

// ==================================== COMPONENT ===================================/

export const ModelViewer = ({ modelFile, label, fill = false }: IModelViewerProps) => {
  const t = useTranslations('item');
  const hostRef = useRef<HTMLDivElement>(null);
  const [webGL] = useState<boolean>(isWebGLAvailable);

  const { data: bundle, isError } = useQuery(modelBundleQueries.detail(modelFile));

  useEffect(() => {
    const host: HTMLDivElement | null = hostRef.current;

    if (!host || !bundle) return;

    const reducedMotion: boolean = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const viewer: IViewer = createViewer(host, bundle, { autoRotate: !reducedMotion });

    return () => viewer.dispose();
  }, [bundle]);

  if (!webGL || isError) return <Fallback>{t('model3dUnavailable')}</Fallback>;

  return (
    <Stage role="img" aria-label={t('model3dLabel', { name: label })} data-fill={fill}>
      <CanvasHost ref={hostRef} />
      {!bundle && <StageSkeleton variant="rectangular" />}
    </Stage>
  );
};
