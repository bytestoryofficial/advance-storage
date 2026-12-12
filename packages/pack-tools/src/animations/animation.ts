/**
 * Animated textures: splitting a texture's frame strip and reading its `.mcmeta` timing.
 *
 * Minecraft stores an animation as ONE tall PNG with the frames stacked top to bottom,
 * plus a `<texture>.png.mcmeta` file next to it that says how to play them:
 *
 * The `.mcmeta` rules this file implements:
 *
 * - Frame size: `width` / `height` from the `.mcmeta`. If omitted, both default to the
 *   texture's width, i.e. square frames (16×48 -> three 16×16 frames).
 *
 * - `frametime`: how long each frame is shown, in game ticks (20 ticks = 1 second). Default 1.
 *
 * - `frames`: the play order, as frame indices or { "index", "time" } objects (a per-frame
 *   override of `frametime`). If omitted, frames play top to bottom.
 *
 * - `interpolate`: blend between frames instead of switching. Default false. Not rendered here
 */

import { z } from 'zod';

import { assetPath, parseLocation } from '../libs/resource-location';
import { readJson, type IPackFiles } from '../libs/pack-files';
import { PackError } from '../libs/errors';

import { crop, type IPngSize, type IRgbaImage } from '../helpers/png';

// ============================================ SCHEMAS ============================================

/**
 * Schema of an .mcmeta file
 * { "index": 2, "time": 5 } –> meaning: show frame 2 for 5 ticks
 */
const frameSchema = z.union([
  z.number().int().nonnegative(),
  z.looseObject({ index: z.number().int().nonnegative(), time: z.number().positive().optional() }),
]);

const mcmetaSchema = z.looseObject({
  animation: z.looseObject({
    frametime: z.number().int().positive().optional(),
    interpolate: z.boolean().optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    frames: z.array(frameSchema).optional(),
  }),
});

// ============================================ TYPES ============================================

export interface IAnimationFrame {
  index: number;
  time: number;
}

export interface IAnimation {
  frameWidth: number;
  frameHeight: number;
  interpolate: boolean;
  frames: IAnimationFrame[];
}

export type RawFrame = number | { index: number; time?: number };

// ============================================ CONSTANTS ============================================

const PNG_MCMETA: string = 'png.mcmeta';

// ============================================ HELPER ============================================

/**
 * Normalizes a raw animation frame entry (a frame index number or a partial frame object)
 * into a complete frame object with a guaranteed duration.
 *
 * @param frame - The raw frame entry from the animation definition.
 * @param defaultTime - The fallback frame duration (in ticks) to use when no custom time is provided.
 * @returns A normalized frame object containing `{ index, time }`.
 */
const normalizeFrame = (frame: RawFrame, defaultTime: number): IAnimationFrame => {
  if (typeof frame === 'number') return { index: frame, time: defaultTime };

  return {
    index: frame.index,
    time: frame.time ?? defaultTime,
  };
};

/**
 * Create default frame based on `{index, time}`
 *
 * @param count - The total number of frames to generate.
 * @param defaultTime - The default duration (in ticks) assigned to each frame.
 * @returns An array of sequential frame objects `{ index, time }`.
 */
const createDefaultFrames = (count: number, defaultTime: number): IAnimation['frames'] =>
  Array.from({ length: count }, (_, index) => ({ index, time: defaultTime }));

// ============================================ API: Read Animation ============================================

/**
 *
 * Reads the animation of a texture from its `.mcmeta` file (`<texture>.png.mcmeta`).
 * assetPath(..., png.mcmeta) builds -> `assets/nexo/textures/item/sword.png.mcmeta`
 *
 * @param files – The resource pack's files.
 * @param location – The texture's resource location, e.g. `nexo:item/sword`.
 * @param size – The texture's PNG size, needed to split it into frames.
 * @returns The animation, or `null`
 */
export const readAnimation = (
  files: IPackFiles,
  location: string,
  size: IPngSize,
): IAnimation | null => {
  const path: string = assetPath(parseLocation(location), 'textures', PNG_MCMETA);
  const meta = readJson(files, path, mcmetaSchema);
  const animation = meta?.animation;

  if (!animation) return null;

  const side: number = Math.min(size.width, size.height);
  const frameWidth: number = animation.width ?? side;
  const frameHeight: number = animation.height ?? side;

  const frameCount: number =
    Math.floor(size.width / frameWidth) * Math.floor(size.height / frameHeight);
  const defaultTime: number = animation.frametime ?? 1;

  const frames: IAnimationFrame[] = animation.frames
    ? animation.frames.map((frame) => normalizeFrame(frame, defaultTime))
    : createDefaultFrames(frameCount, defaultTime);

  // skip frames that point past the strip
  const validFrames: IAnimationFrame[] = frames.filter(
    (frame: IAnimationFrame): boolean => frame.index < frameCount,
  );

  if (validFrames.length === 0) return null;

  return {
    frameWidth,
    frameHeight,
    interpolate: animation.interpolate ?? false,
    frames: validFrames,
  };
};

/**
 * Cuts one frame out of an animation strip.
 *
 * Frames are laid out row by row: left to right, then top to bottom.
 *
 * @param image - The whole texture (all frames).
 * @param animation - From {@link readAnimation} for this texture.
 * @param frameIndex - The frame's position (`IAnimationFrame.index`)
 * @throws {PackError} If the frame size doesn't fit the image, or the frame is outside it.
 */
export const frameImage = (image: IRgbaImage, animation: IAnimation, index: number): IRgbaImage => {
  const columns: number = Math.floor(image.width / animation.frameWidth);

  if (columns === 0)
    throw new PackError(
      `Frame ${animation.frameWidth}x${animation.frameHeight} doesn't fit the ${image.width}x${image.height} image`,
    );

  const x: number = (index % columns) * animation.frameWidth;
  const y: number = Math.floor(index / columns) * animation.frameHeight;

  return crop(image, x, y, animation.frameWidth, animation.frameHeight);
};
