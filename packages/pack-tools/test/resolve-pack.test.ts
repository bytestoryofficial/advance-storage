import { describe, expect, it } from 'vitest';
import { strToU8, zipSync } from 'fflate';

import { createPackFiles, readZip, resolveModel, resolvePack } from '../src';

const PNG: Uint8Array = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);

const memoryPack = (files: Record<string, unknown>) =>
  createPackFiles(
    new Map(
      Object.entries(files).map(([path, value]) => [
        path,
        value instanceof Uint8Array ? value : strToU8(JSON.stringify(value)),
      ]),
    ),
  );

describe('resolvePack', () => {
  it('resolves a flat Nexo item through a handheld parent', () => {
    const pack = memoryPack({
      'assets/nexo/items/fairy_sword.json': {
        model: { type: 'minecraft:model', model: 'nexo:item/fairy_sword' },
      },
      'assets/nexo/models/item/fairy_sword.json': {
        parent: 'item/handheld',
        textures: { layer0: 'nexo:item/fairy_sword' },
      },
      'assets/nexo/textures/item/fairy_sword.png': PNG,
    });

    expect(resolvePack(pack)).toEqual([
      {
        key: 'nexo:fairy_sword',
        itemId: 'nexo:fairy_sword',
        customModelData: null,
        result: {
          ok: true,
          model: { kind: 'flat', layers: ['nexo:item/fairy_sword'], missingTextures: [] },
        },
      },
    ]);
  });

  it('turns a custom_model_data dispatch into legacy variants', () => {
    const pack = memoryPack({
      'assets/minecraft/items/netherite_sword.json': {
        model: {
          type: 'minecraft:range_dispatch',
          property: 'minecraft:custom_model_data',
          entries: [{ threshold: 1002, model: { type: 'minecraft:model', model: 'old:sword' } }],
          fallback: { type: 'minecraft:model', model: 'minecraft:item/netherite_sword' },
        },
      },
      'assets/old/models/sword.json': {
        parent: 'item/generated',
        textures: { layer0: 'old:sword' },
      },
      'assets/old/textures/sword.png': PNG,
    });

    const [entry] = resolvePack(pack);
    expect(entry?.key).toBe('minecraft:netherite_sword#cmd=1002');
    expect(entry?.result.ok).toBe(true);
  });

  it('reports special models instead of failing the run', () => {
    const pack = memoryPack({
      'assets/nexo/items/shield.json': {
        model: { type: 'minecraft:special', model: { type: 'minecraft:shield' } },
      },
    });

    expect(resolvePack(pack)[0]?.result).toEqual({ ok: false, reason: 'unsupported: special' });
  });
});

describe('resolveModel', () => {
  it('merges the parent chain: child textures win, parent elements are inherited', () => {
    const pack = memoryPack({
      'assets/nexo/models/base.json': {
        elements: [{ from: [0, 0, 0], to: [16, 16, 16] }],
        textures: { side: '#main', main: 'nexo:block/stone' },
      },
      'assets/nexo/models/child.json': {
        parent: 'nexo:base',
        textures: { main: 'nexo:block/gold' },
      },
      'assets/nexo/textures/block/gold.png': PNG,
    });

    const model = resolveModel(pack, 'nexo:child');

    expect(model.kind).toBe('3d');
    if (model.kind === '3d') {
      expect(model.textures).toEqual({ main: 'nexo:block/gold', side: 'nexo:block/gold' });
      expect(model.missingTextures).toEqual([]);
    }
  });

  it('rejects a parent cycle', () => {
    const pack = memoryPack({
      'assets/nexo/models/a.json': { parent: 'nexo:b' },
      'assets/nexo/models/b.json': { parent: 'nexo:a' },
    });

    expect(() => resolveModel(pack, 'nexo:a')).toThrow('Parent cycle');
  });

  it('lets an overlay folder override the root assets', () => {
    const pack = memoryPack({
      'pack.mcmeta': { overlays: { entries: [{ directory: 'nexo_26_3' }] } },
      'assets/nexo/models/x.json': { parent: 'item/generated', textures: { layer0: 'nexo:old' } },
      'nexo_26_3/assets/nexo/models/x.json': {
        parent: 'item/generated',
        textures: { layer0: 'nexo:new' },
      },
    });

    const model = resolveModel(pack, 'nexo:x');
    expect(model.kind === 'flat' && model.layers).toEqual(['nexo:new']);
  });

  it('treats a vanilla item parent missing from the pack as flat', () => {
    const pack = memoryPack({
      'assets/custom/models/rod.json': {
        parent: 'minecraft:item/fishing_rod',
        textures: { layer0: 'custom:rod' },
      },
    });

    const model = resolveModel(pack, 'custom:rod');
    expect(model.kind === 'flat' && model.layers).toEqual(['custom:rod']);
  });
});

describe('readZip', () => {
  it('keeps only the file types the pipeline uses', () => {
    const zip: Uint8Array = zipSync({
      'pack.mcmeta': strToU8('{}'),
      'readme.txt': strToU8('hi'),
      'assets/a.png': PNG,
    });

    expect([...readZip(zip).keys()].sort()).toEqual(['assets/a.png', 'pack.mcmeta']);
  });
});
