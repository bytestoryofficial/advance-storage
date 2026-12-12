import type { Texture } from 'three';

import type { TTextureAnimation } from '@advance-storage/shared/model/model-bundle';

// ============================================ CONSTANTS ============================================

const TICK_MS: number = 50;

// ============================================ TYPES ============================================

/** Moves a texture's visible window over its animation frames. */
export interface ITextureAnimator {
  update: (timeMs: number) => void;
}

// ============================================ SETUP ============================================

/** Returns null for a still texture: nothing to animate. */
export const createTextureAnimator = (
  texture: Texture,
  animation: TTextureAnimation | null,
): ITextureAnimator | null => {
  if (!animation || animation.frames.length === 0) return null;

  const { width, height } = texture.image as { width: number; height: number };
  const columns: number = Math.floor(width / animation.frameWidth);
  const cycleMs: number = animation.frames.reduce((sum, frame) => sum + frame.time, 0) * TICK_MS;

  texture.repeat.set(animation.frameWidth / width, animation.frameHeight / height);

  let shownIndex: number = -1;

  const show = (index: number): void => {
    if (index === shownIndex) return;

    shownIndex = index;

    const column: number = index % columns;
    const row: number = Math.floor(index / columns);

    texture.offset.set(
      (column * animation.frameWidth) / width,
      1 - ((row + 1) * animation.frameHeight) / height,
    );
  };

  return {
    update: (timeMs: number) => {
      let remaining: number = timeMs % cycleMs;

      for (const frame of animation.frames) {
        remaining -= frame.time * TICK_MS;

        if (remaining < 0) return show(frame.index);
      }
    },
  };
};
