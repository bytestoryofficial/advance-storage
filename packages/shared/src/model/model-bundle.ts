/**
 * Zod schemas for exported 3D model bundles: the JSON files the web app loads
 * to render an item with Three.js.
 *
 * Shapes follow Minecraft's block/item model format. Parts copied from pack JSON
 * (elements, faces, display) are `looseObject`: packs may carry extra fields
 * (mod-specific keys, comments), which are kept, not rejected. The bundle's top level
 * is our own format, so it uses `object`.
 *
 * Every array has a generous upper limit: bundles are parsed in visitors' browsers,
 * and a broken file must not freeze the tab while building geometry.
 */

import { z } from 'zod';

import { ASSET_FILE_PNG, MODEL_BUNDLE_FORMAT_VERSION } from './constants';

// ============================================ LIMITS ============================================

/** Far above real models (a few hundred cubes), far below what freezes a browser. */
const MAX_ELEMENTS: number = 5_000;
const MAX_TEXTURES: number = 256;
const MAX_FRAMES: number = 1_024;

// ============================================ PRIMITIVES ============================================

/** `[x, y, z]`. Model space is in 1/16 of a block: `[0, 0, 0]` to `[16, 16, 16]` is one block. */
const vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

/** The six faces of a cube element, in Minecraft's names. */
export const FACE_NAMES = ['north', 'south', 'west', 'east', 'up', 'down'] as const;
export type TFaceName = (typeof FACE_NAMES)[number];

// ============================================ FACES ============================================

/** One face of an element: which texture it shows, and which part of it. */
const faceSchema = z.looseObject({
  /**
   * A texture VARIABLE, like `#side`, resolved through the bundle's `textures`.
   * The exporter skips missing textures, so the variable may be absent: the viewer must cope.
   */
  texture: z.string().regex(/^#/),
  /** `[x1, y1, x2, y2]` of the texture area, in 1/16 units. Omitted = derived from the element's position. */
  uv: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  /** Rotates the texture on the face, clockwise, in degrees. */
  rotation: z.literal([0, 90, 180, 270]).optional(),
  /** If set, the face is tinted at runtime (e.g. potions). Not applied by the viewer. */
  tintindex: z.number().int().optional(),
});

// ============================================ ELEMENT ROTATION ============================================

/** The classic form: rotation around one axis, by `angle` degrees, around `origin`. */
const axisRotationSchema = z.looseObject({
  origin: vec3Schema,
  axis: z.enum(['x', 'y', 'z']),
  angle: z.number(),
  /** Scale the faces so the rotated element still spans the full block. */
  rescale: z.boolean().optional(),
});

/** Rotation by angles around several axes at once (degrees), around `origin`. */
const eulerRotationSchema = z.looseObject({
  origin: vec3Schema,
  x: z.number().optional(),
  y: z.number().optional(),
  z: z.number().optional(),
  // An object with `axis` is an axis rotation. Without this, an INVALID axis rotation
  // (e.g. `axis: 'w'`) would fail the first schema and silently pass this one.
  axis: z.never().optional(),
});

/** Axis first: `z.union` takes the first option that passes. */
const elementRotationSchema = z.union([axisRotationSchema, eulerRotationSchema]);

// ============================================ ELEMENT ============================================

/** One cuboid of the model, from corner `from` to corner `to`. */
export const modelElementSchema = z.looseObject({
  from: vec3Schema,
  to: vec3Schema,
  rotation: elementRotationSchema.optional(),
  /** Whether the face uses directional shading. Default true. */
  shade: z.boolean().optional(),
  /** Missing faces are not rendered (common for faces hidden inside the model). */
  faces: z.partialRecord(z.enum(FACE_NAMES), faceSchema),
});

// ============================================ DISPLAY ============================================

/** How the item is positioned in one context (`gui`, `ground`, `thirdperson_righthand`…). */
const displayTransformSchema = z.looseObject({
  /** Degrees around x, y, z. */
  rotation: vec3Schema.optional(),
  /** In 1/16 of a block. */
  translation: vec3Schema.optional(),
  scale: vec3Schema.optional(),
});

// ============================================ TEXTURE ANIMATION ============================================

/** Same shape as `IAnimation` from pack-tools: the viewer plays the frames itself. */
const textureAnimationSchema = z.object({
  frameWidth: z.number().int().positive(),
  frameHeight: z.number().int().positive(),
  interpolate: z.boolean(),
  frames: z
    .array(
      z.object({
        /** Position of the frame IN THE STRIP, not in the play order. */
        index: z.number().int().nonnegative(),
        /** In game ticks (20 per second). */
        time: z.number().int().positive(),
      }),
    )
    .max(MAX_FRAMES),
});

// ============================================ BUNDLE ============================================

/** A whole exported 3D model: geometry, display transforms, and the texture files it needs. */
export const modelBundleSchema = z.object({
  /** Bumped by the exporter on breaking changes: an old viewer rejects a newer bundle. */
  formatVersion: z.number().default(MODEL_BUNDLE_FORMAT_VERSION),
  /** `[width, height]` the UVs refer to. `null` = the default 16×16. */
  textureSize: z.tuple([z.number().int().positive(), z.number().int().positive()]).nullable(),
  elements: z.array(modelElementSchema).max(MAX_ELEMENTS),
  /** Keys are display contexts; unknown ones (from mods) are kept. */
  display: z.record(z.string(), displayTransformSchema),
  /** Texture variable (without `#`) -> its exported file and animation. */
  textures: z
    .record(
      z.string(),
      z.object({
        file: z.string().regex(ASSET_FILE_PNG),
        animation: textureAnimationSchema.nullable(),
      }),
    )
    .refine((textures) => Object.keys(textures).length <= MAX_TEXTURES, {
      message: `At most ${MAX_TEXTURES} textures`,
    }),
});

// ============================================ TYPES ============================================

export type TModelBundle = z.infer<typeof modelBundleSchema>;
export type TModelElement = z.infer<typeof modelElementSchema>;
export type TModelFace = z.infer<typeof faceSchema>;
export type TTextureAnimation = z.infer<typeof textureAnimationSchema>;
