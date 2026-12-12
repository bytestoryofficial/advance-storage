import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createMemoryRateLimitStore } from '../../lib/rate-limit';

import { createApp } from '../../create-app';

// ============================================ CONSTANTS ============================================

const PNG_NAME: string = `${'a'.repeat(16)}.png`;
const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);

// ============================================ VARS ============================================

let assetsDir: string;
let app: ReturnType<typeof createApp>;

// ============================================ LOADS & UNLOADS ============================================

beforeAll(async () => {
  assetsDir = await mkdtemp(join(tmpdir(), 'as-assets-'));
  await writeFile(join(assetsDir, PNG_NAME), PNG_BYTES);
  app = createApp({ assetsDir, rateLimitStore: createMemoryRateLimitStore() });
});

afterAll(async () => {
  await rm(assetsDir, { recursive: true, force: true });
});

// ============================================ TESTS ============================================

describe('GET /assets/:file', () => {
  it('serves a file with its type and immutable caching', async () => {
    const response = await app.request(`/assets/${PNG_NAME}`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(PNG_BYTES);
  });

  it.each([
    ['path traversal', '..%2F..%2Fpackage.json'],
    ['uppercase hex', `${'A'.repeat(16)}.png`],
    ['wrong extension', `${'a'.repeat(16)}.svg`],
    ['short name', 'abc.png'],
  ])('rejects %s with 404', async (_label: string, file: string) => {
    const response = await app.request(`/assets/${file}`);

    expect(response.status).toBe(404);
  });

  it('returns 404 for a valid name that does not exist', async () => {
    const response = await app.request(`/assets/${'b'.repeat(16)}.png`);

    expect(response.status).toBe(404);
  });
});
