import { beforeEach, describe, expect, it } from 'vitest';

import type { TManifest, TManifestEntry } from '@advance-storage/pack-tools/manifest';
import { prisma } from '@advance-storage/db';

import { resetDb } from '../../../test/reset-db';
import { importAssets } from './assets.import';

// ============================================ CONSTANTS ============================================

const ICON_A: string = `${'a'.repeat(16)}.png`;
const ICON_B: string = `${'b'.repeat(16)}.png`;

// ============================================ HELPERS ============================================

const flat = (icon: string): TManifestEntry => ({
  itemId: 'nexo:x',
  customModelData: null,
  kind: 'flat',
  icon,
  model: null,
  animated: false,
});

const manifest = (items: TManifest['items']): TManifest => ({
  formatVersion: 1,
  packHash: 'f'.repeat(64),
  items,
});

// ============================================ TESTS ============================================

describe('importAssets', () => {
  beforeEach(async () => {
    await resetDb();
  });

  it('imports assets and links items by nexoId', async () => {
    const item = await prisma.item.create({
      data: { nexoId: 'fairy_sword', nameRu: 'Меч фей', kind: 'weapon' },
    });

    const result = await importAssets(
      manifest({ 'nexo:fairy_sword': flat(ICON_A), 'nexo:gui_icon': flat(ICON_B) }),
    );

    expect(result).toEqual({ upserted: 2, removed: 0, linked: 1 });
    expect((await prisma.item.findUniqueOrThrow({ where: { id: item.id } })).assetKey).toBe(
      'nexo:fairy_sword',
    );
  });

  it('changes nothing when the same manifest is imported again', async () => {
    const data = manifest({ 'nexo:fairy_sword': flat(ICON_A) });

    await importAssets(data);

    expect(await importAssets(data)).toEqual({ upserted: 0, removed: 0, linked: 0 });
  });

  it('removes assets that left the pack and unlinks their items', async () => {
    const item = await prisma.item.create({
      data: { nexoId: 'fairy_sword', nameRu: 'Меч фей', kind: 'weapon' },
    });
    await importAssets(manifest({ 'nexo:fairy_sword': flat(ICON_A) }));

    const result = await importAssets(manifest({ 'nexo:other': flat(ICON_B) }));

    expect(result.removed).toBe(1);
    expect((await prisma.item.findUniqueOrThrow({ where: { id: item.id } })).assetKey).toBeNull();
  });

  it('refuses an empty manifest', async () => {
    await expect(importAssets(manifest({}))).rejects.toThrow('refusing to delete every asset');
  });

  it('links items whose asset lives in a subfolder, but never an ambiguous name', async () => {
    const axe = await prisma.item.create({ data: { nexoId: 'forest_axe', kind: 'tool' } });
    const shield = await prisma.item.create({ data: { nexoId: 'forest_shield', kind: 'shield' } });

    const result = await importAssets(
      manifest({
        'nexo:nexo_tools/forest_axe': flat(ICON_A),
        'nexo:nexo_tools/forest_shield': flat(ICON_A),
        'nexo:nexo_armor/forest_shield': flat(ICON_B),
      }),
    );

    expect(result.linked).toBe(1);
    expect((await prisma.item.findUniqueOrThrow({ where: { id: axe.id } })).assetKey).toBe(
      'nexo:nexo_tools/forest_axe',
    );
    expect((await prisma.item.findUniqueOrThrow({ where: { id: shield.id } })).assetKey).toBeNull();
  });
});
