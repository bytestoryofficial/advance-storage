import { strToU8 } from 'fflate';
import { describe, expect, it } from 'vitest';

import { createPackFiles, layerPackFiles, readItemTints, resolveVanillaItems } from '../src';
import { exportPack } from '../src/export/export-pack';
import { decodePng, encodePng, type IRgbaImage } from '../src/helpers/png';

// ============================================ HELPERS ============================================

// Only the part of an exported model bundle these tests read
interface IBakedBundle {
  textures: Record<string, { file: string }>;
}

/** A solid-colour image; RGBA values 0–255. */
const solid = (width: number, height: number, rgba: readonly number[]): IRgbaImage => ({
  width,
  height,
  data: new Uint8Array(Array.from({ length: width * height }, () => rgba).flat()),
});

const memoryPack = (files: Record<string, unknown>) =>
  createPackFiles(
    new Map(
      Object.entries(files).map(([path, value]) => [
        path,
        value instanceof Uint8Array ? value : strToU8(JSON.stringify(value)),
      ]),
    ),
  );

const WHITE: Uint8Array = encodePng(solid(2, 2, [255, 255, 255, 255]));
const GREEN: number = 0x7cbd6b;

/** A tiny vanilla client: a grass-like cube (tinted top, untinted side) and a flat candle. */
const vanillaClient = () =>
  memoryPack({
    'assets/minecraft/items/grass_block.json': {
      model: {
        type: 'minecraft:model',
        model: 'minecraft:block/grass_block',
        tints: [{ type: 'minecraft:constant', value: GREEN }],
      },
    },
    'assets/minecraft/models/block/grass_block.json': {
      textures: { top: 'block/grass_top', side: 'block/dirt' },
      elements: [
        {
          from: [0, 0, 0],
          to: [16, 16, 16],
          faces: {
            up: { texture: '#top', tintindex: 0 },
            north: { texture: '#side' },
          },
        },
      ],
    },
    'assets/minecraft/textures/block/grass_top.png': WHITE,
    'assets/minecraft/textures/block/dirt.png': WHITE,
    'assets/minecraft/items/purple_candle.json': {
      model: { type: 'minecraft:model', model: 'minecraft:item/purple_candle' },
    },
    'assets/minecraft/models/item/purple_candle.json': {
      parent: 'minecraft:item/generated',
      textures: { layer0: 'minecraft:item/purple_candle' },
    },
    'assets/minecraft/textures/item/purple_candle.png': WHITE,
  });

// ============================================ TESTS ============================================

describe('layerPackFiles', () => {
  it('reads the top layer first and lists both', () => {
    const top = memoryPack({ 'assets/a/x.json': { from: 'top' }, 'assets/a/y.json': {} });
    const base = memoryPack({ 'assets/a/x.json': { from: 'base' }, 'assets/a/z.json': {} });
    const files = layerPackFiles(top, base);

    expect(new TextDecoder().decode(files.read('assets/a/x.json'))).toContain('top');
    expect(files.list('assets/a/').sort()).toEqual([
      'assets/a/x.json',
      'assets/a/y.json',
      'assets/a/z.json',
    ]);
  });
});

describe('readItemTints', () => {
  it('reads constant tints, uses the default of stack-dependent ones, and skips the rest', () => {
    expect(
      readItemTints(memoryPack({}), {
        type: 'minecraft:model',
        model: 'x',
        tints: [
          { type: 'minecraft:constant', value: -1 },
          { type: 'minecraft:dye', default: -6265536 },
          { type: 'minecraft:team' },
        ],
      }),
    ).toEqual([0xffffff, -6265536 & 0xffffff, null]);
  });
});

describe('resolveVanillaItems', () => {
  it('resolves vanilla items by id, with tints, and reports unknown ids', () => {
    const entries = resolveVanillaItems(vanillaClient(), [
      'minecraft:grass_block',
      'purple_candle',
      'minecraft:not_an_item',
    ]);

    expect(entries.map((entry) => [entry.key, entry.result.ok])).toEqual([
      ['minecraft:grass_block', true],
      ['minecraft:purple_candle', true],
      ['minecraft:not_an_item', false],
    ]);
    expect(entries[0]?.tints).toEqual([GREEN]);
    expect(entries[1]).not.toHaveProperty('tints');
  });

  it('lets a server pack model use a vanilla parent once the client is layered underneath', () => {
    const pack = memoryPack({
      'assets/minecraft/models/item/purple_candle.json': {
        parent: 'minecraft:item/generated',
        textures: { layer0: 'minecraft:item/purple_candle' },
      },
    });

    expect(resolveVanillaItems(pack, ['purple_candle'])[0]?.result.ok).toBe(false);
    expect(
      resolveVanillaItems(layerPackFiles(pack, vanillaClient()), ['purple_candle'])[0]?.result.ok,
    ).toBe(true);
  });
});

describe('exportPack with tints', () => {
  it('tints only the texture variables whose faces are all tinted', () => {
    const files = vanillaClient();
    const { manifest, files: output } = exportPack(
      files,
      resolveVanillaItems(files, ['grass_block']),
      'test-hash',
    );

    const entry = manifest.items['minecraft:grass_block'];
    const bundle: IBakedBundle = JSON.parse(
      new TextDecoder().decode(output.get(entry?.model ?? '')),
    ) as IBakedBundle;
    const pixel = (variable: string): number[] => [
      ...decodePng(output.get(bundle.textures[variable]!.file)!).data.slice(0, 3),
    ];

    expect(pixel('top')).toEqual([0x7c, 0xbd, 0x6b]);
    expect(pixel('side')).toEqual([255, 255, 255]);
  });
});

describe('special vanilla items', () => {
  it('rebuilds the shield as a plate and a handle with the box-UV layout', () => {
    const files = memoryPack({
      'assets/minecraft/textures/entity/shield/shield_base_nopattern.png': WHITE,
    });
    const [shield] = resolveVanillaItems(files, ['shield']);

    expect(shield?.result.ok).toBe(true);

    if (!shield?.result.ok || shield.result.model.kind !== '3d')
      throw new Error('expected a 3D shield');

    const [plate, handle] = shield.result.model.elements as {
      faces: Record<string, { uv: number[] }>;
    }[];

    // The 12×22 front sits at texture pixels (1,1)–(13,23) of the 64×64 texture
    expect(plate?.faces.south?.uv).toEqual([0.25, 0.25, 3.25, 5.75]);
    expect(handle?.faces.up?.uv).toEqual([8, 0, 8.5, 1.5]);
    expect(shield.result.model.missingTextures).toEqual([]);
  });
});
