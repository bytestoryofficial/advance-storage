import { z } from 'zod';

import { modelBundleSchema } from '@advance-storage/shared/model/model-bundle';
import { queryOptions } from '@tanstack/react-query';

import { assetUrl } from '@/lib/assets';
import { ApiError } from '@/lib/api';

// ============================================ CONSTANTS ============================================

const MAX_RETRIES: number = 2;

// ============================================ HELPERS ============================================

/**
 * Retries only what can pass on a second try (network drops, 5xx).
 * A 404, broken JSON or a bundle that fails the schema gives the same result every time.
 */
const shouldRetryBundle = (failureCount: number, error: unknown): boolean => {
  if (error instanceof z.ZodError || error instanceof SyntaxError) return false;
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;

  return failureCount < MAX_RETRIES;
};

// ============================================ QUERIES ============================================

export const modelBundleQueries = {
  all: ['model-bundle'] as const,

  /**
   * A 3D model bundle, downloaded and validated against `modelBundleSchema`.
   *
   * Cached forever (`staleTime: Infinity`): the file name is the content hash,
   * so the same key can never mean different content
   *
   * Not the Hono client -> just `fetch` cuz' `/assets` isn't part of the typed API.
   * Just server static files
   *
   * JSON from netword -> parse & validate once -> @interface{TModelBundle}
   *
   * @param file – The bundle's file name from the API, e.g. `3f9a…c1.json`.
   */
  detail: (file: string) => {
    return queryOptions({
      queryKey: [...modelBundleQueries.all, file] as const,
      queryFn: async ({ signal }) => {
        const response: Response = await fetch(assetUrl(file), { signal });

        if (!response.ok) {
          throw new ApiError({
            status: response.status,
            code: 'UNKNOWN',
            message: `Model ${file}: HTTP ${response.status}`,
          });
        }

        return modelBundleSchema.parse(await response.json());
      },
      staleTime: Infinity,
      retry: shouldRetryBundle,
    });
  },
};
