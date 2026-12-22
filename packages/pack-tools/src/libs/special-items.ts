/**
 * Vanilla items the game builds in code (`minecraft:special` item models), rebuilt as regular
 * cuboid models so they can be exported, baked and shown in 3D like any other item.
 *
 * Only the shape and texture layout are copied from the game's entity model; dynamic parts
 * (banner patterns on a shield) are not: the result is the item's plain, undecorated look.
 */

import { z } from 'zod';

import type { TResolvedModel } from './model-resolver';
import { readJson, type IPackFiles } from './pack-files';
import { assetPath, parseLocation } from './resource-location';

// ============================================ TYPES ============================================

type TFaceName = 'north' | 'south' | 'west' | 'east' | 'up' | 'down';
type TUv = [number, number, number, number];
type TVec3 = [number, number, number];
type TModel3d = Extract<TResolvedModel, { kind: '3d' }>;

// ============================================ CONSTANTS ============================================

/** Entity textures are 64×64; model UVs run 0–16 over the whole texture, so 1 px = 0.25. */
const ENTITY_TEXTURE_PX: number = 64;
const UV_PER_PX: number = 16 / ENTITY_TEXTURE_PX;

const SHIELD_TEXTURE: string = 'minecraft:entity/shield/shield_base_nopattern';
const SHIELD_BASE_MODEL: string = 'minecraft:item/shield';

/** The vanilla `item/shield` inventory pose, used if the base model can't be read. */
const SHIELD_GUI_FALLBACK = {
  rotation: [15, -25, -5],
  translation: [2, 3, 0],
  scale: [0.65, 0.65, 0.65],
};

const displaySchema = z.looseObject({ display: z.record(z.string(), z.unknown()).optional() });

// ============================================ HELPERS ============================================

/**
 * The six faces of an entity-model box, in the game's box-UV layout: a box of
 * `width × height × depth` at texture offset `(u, v)` unfolds as
 * top/bottom in the first row, then side–front–side–back in the second.
 * The front (`-Z` in entity space) becomes `south` here, so it faces the inventory camera.
 */
const boxFaces = (
  u: number,
  v: number,
  [width, height, depth]: TVec3,
): Record<TFaceName, { texture: string; uv: TUv }> => {
  const face = (x1: number, y1: number, x2: number, y2: number) => ({
    texture: '#texture',
    uv: [x1 * UV_PER_PX, y1 * UV_PER_PX, x2 * UV_PER_PX, y2 * UV_PER_PX] as TUv,
  });

  return {
    up: face(u + depth, v, u + depth + width, v + depth),
    down: face(u + depth + width, v, u + depth + 2 * width, v + depth),
    west: face(u, v + depth, u + depth, v + depth + height),
    south: face(u + depth, v + depth, u + depth + width, v + depth + height),
    east: face(u + depth + width, v + depth, u + 2 * depth + width, v + depth + height),
    north: face(u + 2 * depth + width, v + depth, u + 2 * depth + 2 * width, v + depth + height),
  };
};

/**
 * The shield: a 12×22×1 plate (texture offset 0,0) with a 2×6×6 handle behind it (26,0),
 * like the game's `ShieldModel`, centred in model space.
 */
const shieldModel = (files: IPackFiles): TModel3d => {
  const base = readJson(
    files,
    assetPath(parseLocation(SHIELD_BASE_MODEL), 'models', 'json'),
    displaySchema,
  );
  const textureExists: boolean =
    files.read(assetPath(parseLocation(SHIELD_TEXTURE), 'textures', 'png')) !== undefined;

  return {
    kind: '3d',
    textures: { texture: SHIELD_TEXTURE },
    elements: [
      { from: [2, -3, 7], to: [14, 19, 8], faces: boxFaces(0, 0, [12, 22, 1]) },
      { from: [7, 5, 1], to: [9, 11, 7], faces: boxFaces(26, 0, [2, 6, 6]) },
    ],
    display: base?.display ?? { gui: SHIELD_GUI_FALLBACK },
    textureSize: null,
    missingTextures: textureExists ? [] : [SHIELD_TEXTURE],
  };
};

// ============================================ PUBLIC API ============================================

/** Vanilla item id (without `minecraft:`) -> its rebuilt model. */
export const SPECIAL_ITEM_MODELS: Readonly<Record<string, (files: IPackFiles) => TModel3d>> = {
  shield: shieldModel,
};
