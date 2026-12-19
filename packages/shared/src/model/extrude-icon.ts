/**
 * Turns a flat item icon into a 3D model the way Minecraft draws a held item:
 * the sprite becomes a sheet one pixel (1/16 block) thick, and every edge between an opaque
 * and a transparent pixel gets a wall coloured by that edge pixel.
 *
 * Pure: pixels in, a regular model bundle out, so the 3D viewer renders it like any other model.
 */

import { MODEL_BUNDLE_FORMAT_VERSION } from './constants';
import type { TModelBundle } from './model-bundle';

// ============================================ TYPES ============================================

/** Decoded RGBA pixels, row by row from the top: e.g. canvas `ImageData`. */
export interface IIconPixels {
  width: number;
  height: number;
  data: Uint8Array | Uint8ClampedArray;
}

type TElement = TModelBundle['elements'][number];
type TFace = NonNullable<TElement['faces']['north']>;
type TDisplay = TModelBundle['display'][string];

// ============================================ CONSTANTS ============================================

/** Model space is 0–16 per block. */
const MODEL_SIZE: number = 16;

/** The sheet is one model pixel thick, centred on the block: z 7.5 -> 8.5. */
const BACK_Z: number = 7.5;
const FRONT_Z: number = 8.5;

/** Same cutoff as the viewer's `alphaTest` (0.1): what it would cut out has no wall either. */
const OPAQUE_ALPHA: number = 26;

/** The bundle's only texture variable. */
export const EXTRUDED_TEXTURE: string = 'icon';
const TEXTURE_REF: string = `#${EXTRUDED_TEXTURE}`;

/** Turned a little, so the thickness shows even without rotating. */
export const EXTRUDED_GUI_POSE: TDisplay = {
  rotation: [15, -30, 0],
  translation: [0, 0, 0],
  scale: [1, 1, 1],
};

/** Above this many walls (huge or noisy sprites) the caller should fall back to the flat icon. */
export const MAX_EXTRUDED_ELEMENTS: number = 4_000;

// ============================================ HELPERS ============================================

export class ExtrudeIconError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExtrudeIconError';
  }
}

const isOpaque = (pixels: IIconPixels, x: number, y: number): boolean =>
  x >= 0 &&
  y >= 0 &&
  x < pixels.width &&
  y < pixels.height &&
  (pixels.data[(y * pixels.width + x) * 4 + 3] ?? 0) >= OPAQUE_ALPHA;

// ============================================ PUBLIC API ============================================

/**
 * Builds the extruded model of a flat icon.
 *
 * - Front and back: one element showing the whole texture; transparent pixels are cut by the viewer.
 *   The back is mirrored, so each pixel sits at the same place on both sides.
 * - Walls: horizontal edges are merged along a row, vertical ones along a column,
 *   so a 16×16 sprite needs tens of elements, not hundreds.
 *
 * @param pixels - The icon's decoded pixels.
 * @param iconFile - The icon's exported file name, used as the bundle's texture.
 * @throws {ExtrudeIconError} If the icon is empty, fully transparent, or needs too many walls.
 */
export const extrudeIcon = (pixels: IIconPixels, iconFile: string): TModelBundle => {
  const { width, height } = pixels;

  if (width === 0 || height === 0) throw new ExtrudeIconError('Empty icon');

  // Model units per texture pixel
  const sx: number = MODEL_SIZE / width;
  const sy: number = MODEL_SIZE / height;

  /** Row `y` (from the top) spans these model heights. */
  const rowBottom = (y: number): number => MODEL_SIZE - (y + 1) * sy;
  const rowTop = (y: number): number => MODEL_SIZE - y * sy;

  const elements: TElement[] = [
    {
      from: [0, 0, BACK_Z],
      to: [MODEL_SIZE, MODEL_SIZE, FRONT_Z],
      faces: {
        south: { texture: TEXTURE_REF, uv: [0, 0, MODEL_SIZE, MODEL_SIZE] },
        north: { texture: TEXTURE_REF, uv: [MODEL_SIZE, 0, 0, MODEL_SIZE] },
      },
    },
  ];

  let hasOpaque: boolean = false;

  for (let index: number = 3; index < pixels.data.length && !hasOpaque; index += 4) {
    hasOpaque = (pixels.data[index] ?? 0) >= OPAQUE_ALPHA;
  }

  if (!hasOpaque) throw new ExtrudeIconError('Fully transparent icon');

  // Top and bottom walls: runs of pixels in one row whose neighbour above (or below) is transparent
  for (const [face, dy] of [
    ['up', -1],
    ['down', 1],
  ] as const) {
    for (let y: number = 0; y < height; y += 1) {
      let x: number = 0;

      while (x < width) {
        const isEdge = (column: number): boolean =>
          isOpaque(pixels, column, y) && !isOpaque(pixels, column, y + dy);

        if (!isEdge(x)) {
          x += 1;
          continue;
        }

        const start: number = x;

        while (x < width && isEdge(x)) x += 1;

        const wallY: number = face === 'up' ? rowTop(y) : rowBottom(y);
        const wall: TFace = {
          texture: TEXTURE_REF,
          uv: [start * sx, y * sy, x * sx, (y + 1) * sy],
        };

        elements.push({
          from: [start * sx, wallY, BACK_Z],
          to: [x * sx, wallY, FRONT_Z],
          faces: face === 'up' ? { up: wall } : { down: wall },
        });
      }
    }
  }

  // Side walls: runs of pixels in one column whose neighbour to the left (or right) is transparent
  for (const [face, dx] of [
    ['west', -1],
    ['east', 1],
  ] as const) {
    for (let x: number = 0; x < width; x += 1) {
      let y: number = 0;

      while (y < height) {
        const isEdge = (row: number): boolean =>
          isOpaque(pixels, x, row) && !isOpaque(pixels, x + dx, row);

        if (!isEdge(y)) {
          y += 1;
          continue;
        }

        const start: number = y;

        while (y < height && isEdge(y)) y += 1;

        const wallX: number = face === 'west' ? x * sx : (x + 1) * sx;
        const wall: TFace = {
          texture: TEXTURE_REF,
          uv: [x * sx, start * sy, (x + 1) * sx, y * sy],
        };

        elements.push({
          from: [wallX, rowBottom(y - 1), BACK_Z],
          to: [wallX, rowTop(start), FRONT_Z],
          faces: face === 'west' ? { west: wall } : { east: wall },
        });
      }
    }
  }

  if (elements.length > MAX_EXTRUDED_ELEMENTS) {
    throw new ExtrudeIconError(`Too many walls (${elements.length}) for a smooth 3D view`);
  }

  return {
    formatVersion: MODEL_BUNDLE_FORMAT_VERSION,
    textureSize: null,
    elements,
    display: { gui: EXTRUDED_GUI_POSE },
    textures: { [EXTRUDED_TEXTURE]: { file: iconFile, animation: null } },
  };
};
