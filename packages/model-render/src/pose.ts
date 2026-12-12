/**
 * The inventory pose: how a model is placed in a slot.
 * Shared by the web viewer and the icon baker, so both always pose a model the same way.
 */

import type { Object3D } from 'three';

import type { TModelBundle } from '@advance-storage/shared/model/model-bundle';

// ============================================ TYPES ============================================

export type TDisplayTransform = TModelBundle['display'][string];

// ============================================ CONSTANTS ============================================

/** Vanilla's inventory pose for 3D models, used when a model defines no `gui` transform. */
export const DEFAULT_GUI: TDisplayTransform = {
  rotation: [30, 225, 0],
  translation: [0, 0, 0],
  scale: [0.625, 0.625, 0.625],
};

// ============================================ POSE ============================================

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * Applies a display transform: translation in 1/16 blocks, rotation in degrees, scale.
 * Rotation order X -> Y -> Z, verified against the game.
 */
export const applyDisplay = (object: Object3D, display: TDisplayTransform): void => {
  const [tx, ty, tz] = display.translation ?? [0, 0, 0];
  const [rx, ry, rz] = display.rotation ?? [0, 0, 0];
  const [sx, sy, sz] = display.scale ?? [1, 1, 1];

  object.position.set(tx / 16, ty / 16, tz / 16);
  object.rotation.set(toRadians(rx), toRadians(ry), toRadians(rz), 'XYZ');
  object.scale.set(sx, sy, sz);
};

/** The model's own `gui` pose, or the vanilla default. */
export const guiPose = (bundle: TModelBundle): TDisplayTransform =>
  bundle.display['gui'] ?? DEFAULT_GUI;
