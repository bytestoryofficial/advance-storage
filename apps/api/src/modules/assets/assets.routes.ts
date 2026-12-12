import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Hono } from 'hono';

import type { IAppEnv } from '../../types.js';

// ============================================ CONSTANTS ============================================

/**
 * Exactly the names `contentName()` (pack-tools) produces: 16 hex chars of the content hash.
 */
const ASSET_FILE: RegExp = /^[0-9a-f]{16}\.(png|json)$/;

/** Content-hashed files never change: cache for a year and never revalidate. */
const IMMUTABLE_CACHE: string = 'public, max-age=31536000, immutable';

const PNG_EXTENSION: string = '.png';

// ============================================ HELPERS ============================================

/** Node reports a missing file as an error with `code: 'ENOENT'` ("Error NO ENTry"). */
const isNotFound = (error: unknown): boolean => {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
};

// ============================================ ROUTE FACTORY ============================================

/**
 * Serves exported pack files (icons, 3D model bundles) by content-hash name.
 *
 * - Mount OUTSIDE `/api/*`: assets are public and immutable, so they skip the session lookup
 *   and the API rate limit.
 *
 * @param assetsDir - The export's `files/` folder.
 */
export const createAssetRoutes = (assetsDir: string) => {
  return new Hono<IAppEnv>().get('/:file', async (context) => {
    const file: string = context.req.param('file');

    if (!ASSET_FILE.test(file)) return context.notFound();

    let bytes: Buffer;

    try {
      bytes = await readFile(join(assetsDir, file));
    } catch (error: unknown) {
      if (isNotFound(error)) return context.notFound();
      throw error;
    }

    context.header('Content-Type', file.endsWith(PNG_EXTENSION) ? 'image/png' : 'application/json');
    context.header('Cache-Control', IMMUTABLE_CACHE);

    return context.body(new Uint8Array(bytes));
  });
};
