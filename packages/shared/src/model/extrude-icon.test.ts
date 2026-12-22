import { describe, expect, it } from 'vitest';

import { buildMesh } from './build-mesh';
import {
  ExtrudeIconError,
  extrudeIcon,
  MAX_EXTRUDED_ELEMENTS,
  type IIconPixels,
} from './extrude-icon';
import { modelBundleSchema } from './model-bundle';

// ============================================ HELPERS ============================================

const ICON: string = `${'a'.repeat(16)}.png`;

/** An icon from rows of `#` (opaque) and `.` (transparent). */
const icon = (...rows: string[]): IIconPixels => {
  const width: number = rows[0]?.length ?? 0;
  const data = new Uint8Array(width * rows.length * 4);

  rows.forEach((row: string, y: number) => {
    [...row].forEach((char: string, x: number) => {
      data.set([255, 255, 255, char === '#' ? 255 : 0], (y * width + x) * 4);
    });
  });

  return { width, height: rows.length, data };
};

const facesOf = (bundle: ReturnType<typeof extrudeIcon>): string[] =>
  bundle.elements.slice(1).flatMap((element) => Object.keys(element.faces));

// ============================================ TESTS ============================================

describe('extrudeIcon', () => {
  it('gives a single pixel a front, a mirrored back and four walls', () => {
    const bundle = extrudeIcon(icon('#.', '..'), ICON);

    expect(bundle.elements[0]?.faces).toEqual({
      south: { texture: '#icon', uv: [0, 0, 16, 16] },
      north: { texture: '#icon', uv: [16, 0, 0, 16] },
    });
    expect(facesOf(bundle).sort()).toEqual(['down', 'east', 'up', 'west']);

    // The top-left pixel spans x 0–8 and y 8–16 in model space; its top wall sits at y 16
    expect(bundle.elements[1]).toMatchObject({
      from: [0, 16, 7.5],
      to: [8, 16, 8.5],
      faces: { up: { uv: [0, 0, 8, 8] } },
    });
  });

  it('merges walls along rows and columns', () => {
    const bundle = extrudeIcon(icon('###', '###', '###'), ICON);

    // One wall per side of the square, not one per pixel
    expect(facesOf(bundle).sort()).toEqual(['down', 'east', 'up', 'west']);
  });

  it('adds walls around holes', () => {
    expect(extrudeIcon(icon('###', '#.#', '###'), ICON).elements).toHaveLength(1 + 8);
  });

  it('is a valid bundle that the mesh builder accepts', () => {
    const bundle = extrudeIcon(icon('.#.', '###', '.#.'), ICON);

    expect(modelBundleSchema.safeParse(bundle).success).toBe(true);
    expect(buildMesh(bundle).indices.length).toBeGreaterThan(0);
  });

  it('refuses empty, fully transparent and overly noisy icons', () => {
    expect(() => extrudeIcon({ width: 0, height: 0, data: new Uint8Array() }, ICON)).toThrow(
      ExtrudeIconError,
    );
    expect(() => extrudeIcon(icon('..', '..'), ICON)).toThrow('Fully transparent');

    const checker = icon(
      ...Array.from({ length: 64 }, (_, y) =>
        Array.from({ length: 64 }, (_, x) => ((x + y) % 2 === 0 ? '#' : '.')).join(''),
      ),
    );

    expect(64 * 64 * 2).toBeGreaterThan(MAX_EXTRUDED_ELEMENTS);
    expect(() => extrudeIcon(checker, ICON)).toThrow('Too many walls');
  });
});
