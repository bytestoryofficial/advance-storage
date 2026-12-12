/**
 * Turns a model bundle's elements into flat GPU-ready arrays (positions, normals, UVs, indices).
 *
 * Pure TypeScript, no Three.js: the viewer and the icon baker both feed these arrays into a
 * `BufferGeometry`, so they always draw the same geometry. Being pure also makes the math testable.
 *
 * Coordinate conventions:
 * - Minecraft: X = east, Y = up, Z = south; right-handed, like Three.js.
 * - Model space is 0–16 per axis (one block); the output is centred on the origin, 1 unit = 1 block.
 * - Texture UVs in models are 0–16 with V growing down; the output is 0–1 with V growing up (Three.js).
 */

import { FACE_NAMES, type TFaceName, type TModelBundle, type TModelElement } from './model-bundle';

// ============================================ TYPES ============================================

type TVec2 = [number, number];
type TVec3 = [number, number, number];

/** 3×3 matrix, row by row: `[r0c0, r0c1, r0c2, r1c0, …]`. */
type TMat3 = readonly [number, number, number, number, number, number, number, number, number];

/** A run of indices drawn with one texture: becomes one material and one draw call. */
export interface IMeshGroup {
  /** Texture variable without `#`, a key of the bundle's `textures`. */
  texture: string;
  /** First index of the run in `indices`. */
  start: number;
  /** Number of indices in the run (6 per quad). */
  count: number;
}

/** A whole model as flat typed arrays, ready for a Three.js `BufferGeometry`. */
export interface IMeshData {
  /** `[x, y, z]` per vertex, in blocks, centred on the origin. */
  positions: Float32Array;
  /** `[x, y, z]` unit vector per vertex: the direction its face looks. */
  normals: Float32Array;
  /** `[u, v]` per vertex, 0–1, V up. */
  uvs: Float32Array;
  /** Three vertex indices per triangle, counter-clockwise from the outside. */
  indices: Uint32Array;
  /** Index runs per texture, contiguous and in order of first use. */
  groups: IMeshGroup[];
  /** One 0–1 brightness per vertex (Minecraft's face shading). */
  brightness: Float32Array;
}

/** Per axis: `0` takes the coordinate from the element's `from`, `1` from its `to`. */
type TCorner = readonly [0 | 1, 0 | 1, 0 | 1];

/** How one of the six faces sits on an element. */
interface IFaceSpec {
  /** Top-left, top-right, bottom-right, bottom-left, as seen from outside the element. */
  corners: readonly [TCorner, TCorner, TCorner, TCorner];
  /** The direction the face looks, before the element's rotation. */
  normal: TVec3;
  /** The texture area Minecraft uses when the face has no `uv`: the element's own footprint. */
  defaultUv: (from: TVec3, to: TVec3) => [number, number, number, number];
}

/** One face ready to be written into the arrays. */
interface IFaceQuad {
  texture: string;
  /** Model-space corners in face order (top-left, top-right, bottom-right, bottom-left). */
  corners: TVec3[];
  normal: TVec3;
  /** Model-space UVs (0–16, V down), one per corner. */
  uvs: TVec2[];
  /** 0–1 multiplier for the texture colour; 1 when the element has `shade: false`. */
  brightness: number;
}

/** Moves points and turns directions the way an element's `rotation` asks. */
interface IElementTransform {
  /** Rotates (and, with `rescale`, stretches) a point around the rotation origin. */
  point: (p: TVec3) => TVec3;
  /** Turns a direction; directions have no position, so they're never moved or stretched. */
  direction: (d: TVec3) => TVec3;
}

// ============================================ FACES ============================================

/**
 * The six faces of a cuboid. Read a row by standing outside that face and looking at it:
 * e.g. from the north (−Z) looking south, east (+X) is on the LEFT, so the top-left corner
 * takes X from `to`. Texture V grows downward while world Y grows upward, hence `16 - to[1]`.
 */
const FACE_SPECS: Readonly<Record<TFaceName, IFaceSpec>> = {
  north: {
    corners: [
      [1, 1, 0],
      [0, 1, 0],
      [0, 0, 0],
      [1, 0, 0],
    ],
    normal: [0, 0, -1],
    defaultUv: (from, to) => [16 - to[0], 16 - to[1], 16 - from[0], 16 - from[1]],
  },
  south: {
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 0, 1],
      [0, 0, 1],
    ],
    normal: [0, 0, 1],
    defaultUv: (from, to) => [from[0], 16 - to[1], to[0], 16 - from[1]],
  },
  west: {
    corners: [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
      [0, 0, 0],
    ],
    normal: [-1, 0, 0],
    defaultUv: (from, to) => [from[2], 16 - to[1], to[2], 16 - from[1]],
  },
  east: {
    corners: [
      [1, 1, 1],
      [1, 1, 0],
      [1, 0, 0],
      [1, 0, 1],
    ],
    normal: [1, 0, 0],
    defaultUv: (from, to) => [16 - to[2], 16 - to[1], 16 - from[2], 16 - from[1]],
  },
  up: {
    corners: [
      [0, 1, 0],
      [1, 1, 0],
      [1, 1, 1],
      [0, 1, 1],
    ],
    normal: [0, 1, 0],
    defaultUv: (from, to) => [from[0], from[2], to[0], to[2]],
  },
  down: {
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 0, 0],
      [0, 0, 0],
    ],
    normal: [0, -1, 0],
    defaultUv: (from, to) => [from[0], 16 - to[2], to[0], 16 - from[2]],
  },
};

/** Resolves a corner code to a real point of this element. */
const pickCorner = (corner: TCorner, from: TVec3, to: TVec3): TVec3 => [
  corner[0] === 0 ? from[0] : to[0],
  corner[1] === 0 ? from[1] : to[1],
  corner[2] === 0 ? from[2] : to[2],
];

/**
 * Minecraft's fixed face shading: up 1.0, north/south 0.8, east/west 0.6, down 0.5.
 */
const faceBrightness = (normal: TVec3): number => {
  const [x, y, z] = normal;
  return x * x * 0.6 + z * z * 0.8 + y * y * (y > 0 ? 1 : 0.5);
};

// ============================================ MATRICES ============================================

const IDENTITY: TMat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * Right-handed rotation around one axis: looking from the axis's positive end toward
 * the origin, a positive angle turns counter-clockwise.
 */
const rotationMatrix = (axis: 'x' | 'y' | 'z', degrees: number): TMat3 => {
  const c: number = Math.cos(toRadians(degrees));
  const s: number = Math.sin(toRadians(degrees));

  if (axis === 'x') return [1, 0, 0, 0, c, -s, 0, s, c];
  if (axis === 'y') return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};

/** `a × b`: one matrix that applies `b` first, then `a`. */
const multiply = (a: TMat3, b: TMat3): TMat3 => {
  const cell = (row: number, column: number): number =>
    a[row * 3]! * b[column]! + a[row * 3 + 1]! * b[3 + column]! + a[row * 3 + 2]! * b[6 + column]!;

  return [
    cell(0, 0),
    cell(0, 1),
    cell(0, 2),
    cell(1, 0),
    cell(1, 1),
    cell(1, 2),
    cell(2, 0),
    cell(2, 1),
    cell(2, 2),
  ];
};

/** Applies a matrix to a vector: each output coordinate is one row times the vector. */
const transform = (m: TMat3, v: TVec3): TVec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

// ============================================ ELEMENT ROTATION ============================================

/**
 * Builds the transform for one element's `rotation`, combined once so each vertex is
 * transformed a single time.
 */
const elementTransform = (element: TModelElement): IElementTransform => {
  const rotation = element.rotation;
  if (!rotation) return { point: (p) => p, direction: (d) => d };

  let matrix: TMat3 = IDENTITY;
  let scale: TVec3 = [1, 1, 1];

  if ('axis' in rotation && rotation.axis !== undefined) {
    matrix = rotationMatrix(rotation.axis, rotation.angle);

    // `rescale` stretches the two other axes so a rotated element still spans the whole block
    if (rotation.rescale) {
      const factor: number = 1 / Math.cos(toRadians(rotation.angle));
      scale = [
        rotation.axis === 'x' ? 1 : factor,
        rotation.axis === 'y' ? 1 : factor,
        rotation.axis === 'z' ? 1 : factor,
      ];
    }
  } else {
    // ASSUMPTION: X first, then Y, then Z (matrices apply right to left).
    // Verify against the game with a multi-axis model; if it looks wrong, this order is the suspect.
    matrix = multiply(
      rotationMatrix('z', rotation.z ?? 0),
      multiply(rotationMatrix('y', rotation.y ?? 0), rotationMatrix('x', rotation.x ?? 0)),
    );
  }

  const origin: TVec3 = rotation.origin;

  return {
    // Rotating around a point: move it to the origin, rotate, move it back
    point: (p) => {
      const rotated: TVec3 = transform(matrix, [
        p[0] - origin[0],
        p[1] - origin[1],
        p[2] - origin[2],
      ]);
      return [
        rotated[0] * scale[0] + origin[0],
        rotated[1] * scale[1] + origin[1],
        rotated[2] * scale[2] + origin[2],
      ];
    },
    direction: (d) => transform(matrix, d),
  };
};

// ============================================ FACE COLLECTION ============================================

/**
 * Every visible face of every element, transformed, with its UVs.
 * Faces are visited in `FACE_NAMES` order, so the output is deterministic.
 */
const collectFaces = (elements: readonly TModelElement[]): IFaceQuad[] => {
  const quads: IFaceQuad[] = [];

  for (const element of elements) {
    const { point, direction } = elementTransform(element);

    for (const name of FACE_NAMES) {
      const face = element.faces[name];
      if (!face) continue;

      const spec: IFaceSpec = FACE_SPECS[name];
      const [u1, v1, u2, v2] = face.uv ?? spec.defaultUv(element.from, element.to);

      // Same order as the corners; u1 > u2 (or v1 > v2) mirrors the texture, as in the game
      const uvCorners: TVec2[] = [
        [u1, v1],
        [u2, v1],
        [u2, v2],
        [u1, v2],
      ];
      const steps: number = (face.rotation ?? 0) / 90;
      const normal: TVec3 = direction(spec.normal);

      quads.push({
        texture: face.texture.slice(1),
        corners: spec.corners.map((corner: TCorner) =>
          point(pickCorner(corner, element.from, element.to)),
        ),
        normal,
        brightness: element.shade === false ? 1 : faceBrightness(normal),
        uvs: uvCorners.map((_, index: number) => uvCorners[(index - steps + 4) % 4]!),
      });
    }
  }

  return quads;
};

// ============================================ BUILD ============================================

/** Model units (0–16, block centre at 8) -> blocks centred on the origin. */
const toBlockUnits = (p: TVec3): TVec3 => [(p[0] - 8) / 16, (p[1] - 8) / 16, (p[2] - 8) / 16];

/**
 * Builds the mesh of a whole model.
 *
 * Each face becomes 4 vertices and 2 triangles. Faces sharing a texture are written next to
 * each other, so every texture is exactly one group (one draw call).
 */
export const buildMesh = (bundle: Pick<TModelBundle, 'elements'>): IMeshData => {
  const quads: IFaceQuad[] = collectFaces(bundle.elements);

  // Textures in order of first use; then all quads of each texture, so groups are contiguous
  const textures: string[] = [...new Set(quads.map((quad: IFaceQuad) => quad.texture))];
  const ordered: IFaceQuad[] = textures.flatMap((texture: string) =>
    quads.filter((quad: IFaceQuad) => quad.texture === texture),
  );

  // Sizes are known up front: 4 vertices and 6 indices per quad
  const positions = new Float32Array(ordered.length * 4 * 3);
  const normals = new Float32Array(ordered.length * 4 * 3);
  const uvs = new Float32Array(ordered.length * 4 * 2);
  const indices = new Uint32Array(ordered.length * 6);
  const brightness = new Float32Array(ordered.length * 4);
  const groups: IMeshGroup[] = [];

  ordered.forEach((quad: IFaceQuad, quadIndex: number) => {
    const firstVertex: number = quadIndex * 4;

    quad.corners.forEach((corner: TVec3, cornerIndex: number) => {
      const vertex: number = firstVertex + cornerIndex;
      positions.set(toBlockUnits(corner), vertex * 3);
      normals.set(quad.normal, vertex * 3);
      brightness[vertex] = quad.brightness;

      // 0–16 with V down -> 0–1 with V up
      const [u, v] = quad.uvs[cornerIndex]!;
      uvs.set([u / 16, 1 - v / 16], vertex * 2);
    });

    // Two triangles, counter-clockwise from outside (Three.js's front side):
    // top-left -> bottom-left -> bottom-right, and top-left -> bottom-right -> top-right
    const [tl, tr, br, bl] = [firstVertex, firstVertex + 1, firstVertex + 2, firstVertex + 3];
    indices.set([tl, bl, br, tl, br, tr], quadIndex * 6);

    const last: IMeshGroup | undefined = groups.at(-1);
    if (last?.texture === quad.texture) last.count += 6;
    else groups.push({ texture: quad.texture, start: quadIndex * 6, count: 6 });
  });

  return { positions, normals, uvs, brightness, indices, groups };
};
