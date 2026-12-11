import { strToU8 } from 'fflate';
import { describe, expect, it } from 'vitest';

import { createPackFiles, resolvePack } from '../src';
import { exportPack } from '../src/export/export-pack';
import { decodePng, encodePng, type IRgbaImage } from '../src/helpers/png';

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

const flatItem = (id: string, layers: string[]) => ({
  [`assets/nexo/items/${id}.json`]: {
    model: { type: 'minecraft:model', model: `nexo:item/${id}` },
  },
  [`assets/nexo/models/item/${id}.json`]: {
    parent: 'item/generated',
    textures: Object.fromEntries(layers.map((layer, index) => [`layer${index}`, layer])),
  },
});

const run = (files: Record<string, unknown>) => {
  const pack = memoryPack(files);
  return exportPack(pack, resolvePack(pack), 'test-hash');
};

describe('exportPack', () => {
  it('composites layers: an opaque top pixel wins, a transparent one keeps the bottom', () => {
    const top: IRgbaImage = solid(2, 1, [0, 0, 255, 255]);
    top.data[7] = 0;
    const result = run({
      ...flatItem('gem', ['nexo:base', 'nexo:top']),
      'assets/nexo/textures/base.png': encodePng(solid(2, 1, [255, 0, 0, 255])),
      'assets/nexo/textures/top.png': encodePng(top),
    });

    const icon = decodePng(result.files.get(result.manifest.items['nexo:gem']!.icon!)!);
    expect([...icon.data]).toEqual([0, 0, 255, 255, 255, 0, 0, 255]);
  });

  it('takes the first shown frame of an animated texture', () => {
    // 1×3 strip: frames are 1×1, coloured red, green, blue; mcmeta starts on frame 2
    const strip: IRgbaImage = {
      width: 1,
      height: 3,
      data: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255]),
    };

    const result = run({
      ...flatItem('orb', ['nexo:orb']),
      'assets/nexo/textures/orb.png': encodePng(strip),
      'assets/nexo/textures/orb.png.mcmeta': { animation: { frames: [2, 0, 1] } },
    });

    const entry = result.manifest.items['nexo:orb']!;
    expect(entry.animated).toBe(true);
    expect([...decodePng(result.files.get(entry.icon!)!).data]).toEqual([0, 0, 255, 255]);
  });

  it('stores identical content once', () => {
    const texture: Uint8Array = encodePng(solid(1, 1, [9, 9, 9, 255]));

    const result = run({
      ...flatItem('a', ['nexo:same']),
      ...flatItem('b', ['nexo:same']),
      'assets/nexo/textures/same.png': texture,
    });

    expect(result.manifest.items['nexo:a']!.icon).toBe(result.manifest.items['nexo:b']!.icon);
    expect(result.files.size).toBe(1);
  });

  it('reports a missing texture as a failure, not a crash', () => {
    const result = run(flatItem('ghost', ['nexo:nothing']));

    expect(result.failures).toEqual([
      { key: 'nexo:ghost', reason: 'Missing texture nexo:nothing' },
    ]);
  });
});
