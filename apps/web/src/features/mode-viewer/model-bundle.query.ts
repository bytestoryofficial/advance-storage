import { z } from 'zod';

import { extrudeIcon, ExtrudeIconError } from '@advance-storage/shared/model/extrude-icon';
import { modelBundleSchema, type TModelBundle } from '@advance-storage/shared/model/model-bundle';
import { queryOptions } from '@tanstack/react-query';

import { assetUrl } from '@/lib/assets';
import { ApiError } from '@/lib/api';

// ============================================ TYPES ============================================

/**
 * What the 3D viewer shows: an exported 3D bundle (`asset.modelFile`),
 * or a flat icon (`asset.iconFile`) extruded into 3D in the browser.
 */
export type TModelSource = { kind: 'model'; file: string } | { kind: 'icon'; file: string };

// ============================================ CONSTANTS ============================================

const MAX_RETRIES: number = 2;

// ============================================ HELPERS ============================================

/**
 * Retries only what can pass on a second try (network drops, 5xx).
 * A 404, broken JSON or a bundle that fails the schema gives the same result every time.
 */
const shouldRetryBundle = (failureCount: number, error: unknown): boolean => {
  if (error instanceof z.ZodError || error instanceof SyntaxError) return false;
  if (error instanceof ExtrudeIconError) return false;
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;

  return failureCount < MAX_RETRIES;
};

/** `fetch` that turns a non-2xx answer into an `ApiError`, so the retry rule can read its status. */
const fetchAsset = async (file: string, signal: AbortSignal): Promise<Response> => {
  const response: Response = await fetch(assetUrl(file), { signal });

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: 'UNKNOWN',
      message: `Asset ${file}: HTTP ${response.status}`,
    });
  }

  return response;
};

/** Downloads a bundle and validates it against `modelBundleSchema`. */
const loadBundle = async (file: string, signal: AbortSignal): Promise<TModelBundle> =>
  modelBundleSchema.parse(await (await fetchAsset(file, signal)).json());

/**
 * Downloads a flat icon, reads its pixels and extrudes it into a bundle.
 * `premultiplyAlpha: 'none'` keeps the exact alpha values the extrusion cuts by.
 */
const loadExtrudedIcon = async (file: string, signal: AbortSignal): Promise<TModelBundle> => {
  const blob: Blob = await (await fetchAsset(file, signal)).blob();
  const bitmap: ImageBitmap = await createImageBitmap(blob, {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  });

  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');

    if (!context) throw new ExtrudeIconError('No 2D canvas');

    context.drawImage(bitmap, 0, 0);

    return extrudeIcon(context.getImageData(0, 0, bitmap.width, bitmap.height), file);
  } finally {
    bitmap.close();
  }
};

// ============================================ QUERIES ============================================

export const modelBundleQueries = {
  all: ['model-bundle'] as const,

  /**
   * The model the 3D viewer renders: a downloaded bundle, or a flat icon extruded in the browser.
   *
   * Cached forever (`staleTime: Infinity`): file names are content hashes,
   * so the same key can never mean different content.
   *
   * Not the Hono client -> just `fetch` cuz' `/assets` isn't part of the typed API,
   * only static files.
   *
   * @param source – Which file, and whether it's a bundle or an icon.
   */
  viewer: (source: TModelSource) =>
    queryOptions({
      queryKey: [...modelBundleQueries.all, source.kind, source.file] as const,
      queryFn: ({ signal }): Promise<TModelBundle> =>
        source.kind === 'model'
          ? loadBundle(source.file, signal)
          : loadExtrudedIcon(source.file, signal),
      staleTime: Infinity,
      retry: shouldRetryBundle,
    }),
};
