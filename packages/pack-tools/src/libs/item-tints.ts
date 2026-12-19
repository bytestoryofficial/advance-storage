import { z } from 'zod';

import { decodePng, type IRgbaImage } from '../helpers/png';

import type { IPackFiles } from './pack-files';

// ============================================ TYPES ============================================

/** One colour per tint index, as `0xRRGGBB`; `null` where the tint type isn't supported. */
export type TItemTints = readonly (number | null)[];

// ============================================ CONSTANTS ============================================

const GRASS_COLORMAP: string = 'assets/minecraft/textures/colormap/grass.png';
const FOLIAGE_COLORMAP: string = 'assets/minecraft/textures/colormap/foliage.png';
const RGB_MASK: number = 0xffffff;
const COLORMAP_MAX: number = 255;

// ============================================ SCHEMAS ============================================

const modelWithTintsSchema = z.looseObject({
  type: z.string(),
  tints: z.array(z.unknown()).optional(),
});

const tintSchema = z.looseObject({
  type: z.string(),
  value: z.number().optional(),
  default: z.number().optional(),
  temperature: z.number().optional(),
  downfall: z.number().optional(),
});

// ============================================ HELPERS ============================================

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * The biome colour the game picks from a colormap, like `GrassColor.get(temperature, downfall)`:
 * `x = (1 - t) * 255`, `y = (1 - d * t) * 255`.
 */
const sampleColormap = (
  files: IPackFiles,
  path: string,
  temperature: number,
  downfall: number,
): number | null => {
  const bytes: Uint8Array | undefined = files.read(path);

  if (!bytes) return null;

  const image: IRgbaImage = decodePng(bytes);
  const t: number = clamp01(temperature);
  const d: number = clamp01(downfall) * t;
  const x: number = Math.min(image.width - 1, Math.floor((1 - t) * COLORMAP_MAX));
  const y: number = Math.min(image.height - 1, Math.floor((1 - d) * COLORMAP_MAX));
  const offset: number = (y * image.width + x) * 4;

  return (
    ((image.data[offset] ?? 0) << 16) |
    ((image.data[offset + 1] ?? 0) << 8) |
    (image.data[offset + 2] ?? 0)
  );
};

// ============================================ PUBLIC API ============================================

/**
 * The colours of an item definition's `tints`, for a plain `minecraft:model` node.
 * Supported: `constant` and the `grass` / `foliage` colormaps. Stack-dependent tints
 * (dye, potion, firework…) use their `default` colour, like an undyed leather armour piece;
 * without one they come back as `null` and stay untinted.
 */
export const readItemTints = (files: IPackFiles, model: unknown): TItemTints => {
  const node = modelWithTintsSchema.safeParse(model).data;

  if (!node?.tints || node.type.replace(/^minecraft:/, '') !== 'model') return [];

  return node.tints.map((raw: unknown): number | null => {
    const tint = tintSchema.safeParse(raw).data;

    switch (tint?.type.replace(/^minecraft:/, '')) {
      case 'constant':
        return tint.value === undefined ? null : tint.value & RGB_MASK;
      case 'grass':
        return sampleColormap(files, GRASS_COLORMAP, tint.temperature ?? 0.5, tint.downfall ?? 1);
      case 'foliage':
        return sampleColormap(files, FOLIAGE_COLORMAP, tint.temperature ?? 0.5, tint.downfall ?? 1);
      default:
        return tint?.default === undefined ? null : tint.default & RGB_MASK;
    }
  });
};

/** Multiplies every pixel's colour by `rgb`, like the game does for a tinted face or layer. */
export const tintImage = (image: IRgbaImage, rgb: number): IRgbaImage => {
  const red: number = (rgb >> 16) & 0xff;
  const green: number = (rgb >> 8) & 0xff;
  const blue: number = rgb & 0xff;
  const data: Uint8Array = new Uint8Array(image.data);

  for (let index: number = 0; index < data.length; index += 4) {
    data[index] = Math.round(((data[index] ?? 0) * red) / 0xff);
    data[index + 1] = Math.round(((data[index + 1] ?? 0) * green) / 0xff);
    data[index + 2] = Math.round(((data[index + 2] ?? 0) * blue) / 0xff);
  }

  return { ...image, data };
};
