/**
 * Tests for `buildMesh`: geometry size and centring, winding (every face visible from outside),
 * UV mapping and face rotation, element rotation, and texture grouping.
 */

import { describe, expect, it } from 'vitest';

import { buildMesh, type IMeshData } from './build-mesh';
import { FACE_NAMES, type TModelElement } from './model-bundle';

// ============================================ HELPERS ============================================

type TFaces = TModelElement['faces'];

const element = (faces: TFaces, extra: Partial<TModelElement> = {}): TModelElement => ({
  from: [0, 0, 0],
  to: [16, 16, 16],
  faces,
  ...extra,
});

const cube = (overrides: TFaces = {}): TModelElement => {
  const faces: TFaces = {};
  for (const name of FACE_NAMES) faces[name] = { texture: '#all' };

  return element({ ...faces, ...overrides });
};

const vertex = (array: Float32Array, index: number, size: number): number[] =>
  Array.from(array.subarray(index * size, index * size + size));

const positionAt = (mesh: IMeshData, slot: number): number[] =>
  vertex(mesh.positions, mesh.indices[slot]!, 3);

const cross = (a: number[], b: number[]): number[] => [
  a[1]! * b[2]! - a[2]! * b[1]!,
  a[2]! * b[0]! - a[0]! * b[2]!,
  a[0]! * b[1]! - a[1]! * b[0]!,
];

const subtract = (a: number[], b: number[]): number[] =>
  a.map((value: number, index: number) => value - b[index]!);

const dot = (a: number[], b: number[]): number =>
  a.reduce((sum: number, value: number, index: number) => sum + value * b[index]!, 0);

// ============================================ TESTS ============================================

describe('buildMesh', () => {
  it('turns a full cube into 6 quads centred on the origin', () => {
    const mesh: IMeshData = buildMesh({ elements: [cube()] });

    expect(mesh.positions.length).toBe(6 * 4 * 3);
    expect(mesh.indices.length).toBe(6 * 6);
    expect(Math.min(...mesh.positions)).toBe(-0.5);
    expect(Math.max(...mesh.positions)).toBe(0.5);
    expect(mesh.groups).toEqual([{ texture: 'all', start: 0, count: 36 }]);
  });

  it('winds every triangle counter-clockwise when seen from outside', () => {
    const mesh: IMeshData = buildMesh({ elements: [cube()] });

    for (let triangle: number = 0; triangle < mesh.indices.length / 3; triangle += 1) {
      const a: number[] = positionAt(mesh, triangle * 3);
      const b: number[] = positionAt(mesh, triangle * 3 + 1);
      const c: number[] = positionAt(mesh, triangle * 3 + 2);
      const normal: number[] = vertex(mesh.normals, mesh.indices[triangle * 3]!, 3);

      expect(dot(cross(subtract(b, a), subtract(c, a)), normal)).toBeGreaterThan(0);
    }
  });

  it('maps the default UV of a full face to the whole texture, top-left to top-left', () => {
    const mesh: IMeshData = buildMesh({ elements: [element({ up: { texture: '#all' } })] });

    expect([0, 1, 2, 3].map((index: number) => vertex(mesh.uvs, index, 2))).toEqual([
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ]);
  });

  it('rotates a face texture clockwise by moving the UVs one corner on', () => {
    const mesh: IMeshData = buildMesh({
      elements: [element({ up: { texture: '#all', rotation: 90 } })],
    });

    expect(vertex(mesh.uvs, 1, 2)).toEqual([0, 1]);
  });

  it('rotates an element around its origin', () => {
    const mesh: IMeshData = buildMesh({
      elements: [
        element(
          { east: { texture: '#all' } },
          { rotation: { origin: [8, 8, 8], axis: 'y', angle: 90 } },
        ),
      ],
    });

    const normal: number[] = vertex(mesh.normals, 0, 3);
    expect(normal[0]).toBeCloseTo(0);
    expect(normal[2]).toBeCloseTo(-1);
  });

  it('keeps faces of the same texture in one contiguous group', () => {
    const mesh: IMeshData = buildMesh({ elements: [cube({ up: { texture: '#top' } })] });

    expect(mesh.groups.map((group) => [group.texture, group.count])).toEqual([
      ['all', 30],
      ['top', 6],
    ]);
  });
});
