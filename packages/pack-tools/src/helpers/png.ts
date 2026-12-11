/**
 * RGBA Image (PNG) processing utilities.
 *
 * Provides seven helpers for working with images:
 *
 * - Type definitions
 * - Size validation
 * - Decoding
 * - Encoding
 * - Cropping
 * - Scaling
 * - Compositing
 *
 * CPU-heavy and synchronous, only for worker
 */

import { PNG } from 'pngjs';

import { PackError } from '../libs/errors';

// ============================================ TYPES ============================================

export interface IRgbaImage {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface IPngSize {
  width: number;
  height: number;
}

// ============================================ CONSTANTS ============================================

/**
 * Standard 8-byte PNG file header signature used to validation PNG in ASCII
 */
const PNG_SIGNATURE: readonly number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** "IHDR" in ASCII: the first chunk, which holds width (bytes 16–19) and height (20–23). */
const IHDR: readonly number[] = [0x49, 0x48, 0x44, 0x52];

/** Signature (8) + chunk length (4) + "IHDR" (4) + width (4) + height (4). */
const MIN_HEADER_BYTES: number = 24;

/**
 * Max width or height. Animated textures are vertical strips of frames
 * (64×64 with 64 frames = 64×4096), so this is well above a single frame.
 * Also caps a decoded image at 4096 × 4096 × 4 bytes = 64 MiB.
 */
const MAX_SIDE: number = 4096;

const BYTES_PER_PIXEL: number = 4;

const IEND_TYPE: number = 0x49454e44;

// ============================================ HELPERS ============================================

const startsWith = (bytes: Uint8Array, expected: readonly number[], offset: number = 0): boolean =>
  expected.every((byte: number, index: number): boolean => bytes[offset + index] === byte);

/** Check if coordinates or dimensions of image is valid */
const isInvalidRegion = (width: number, height: number, x: number, y: number): boolean => {
  return (
    width <= 0 ||
    height <= 0 ||
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    !Number.isInteger(width) ||
    !Number.isInteger(height)
  );
};

/** True if both sides are whole pixels in 1..{@link MAX_SIDE}. */
const isValidSize = (width: number, height: number): boolean =>
  width > 0 && height > 0 && width <= MAX_SIDE && height <= MAX_SIDE;

/**
 * Returns the PNG up to the end of its IEND chunk. Bytes after IEND aren't part of the image:
 * the game ignores them, pngjs rejects them, and we don't want to serve unknown data.
 */
export const trimPng = (bytes: Uint8Array): Uint8Array => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let offset: number = PNG_SIGNATURE.length;

  while (offset + 12 <= bytes.length) {
    const length: number = view.getUint32(offset);
    const type: number = view.getUint32(offset + 4);
    const end: number = offset + 12 + length;

    if (end > bytes.length) break;
    if (type === IEND_TYPE) return bytes.subarray(0, end);

    offset = end;
  }

  throw new PackError('PNG has no IEND chunk');
};

// ============================================ API: Read PNG ============================================

/**
 *
 * Validates that the given byte buffer is a valid PNG meeting Minecraft texture size constraints,
 * and extracts its dimensions.
 *
 * @param bytes - The raw PNG file buffer to validate.
 * @returns The validated PNG dimensions as `{ width, height }`.
 * @throws {PackError} If the PNG signature is invalid or dimensions exceed allowed limits.
 */
export const readPngSize = (bytes: Uint8Array): IPngSize => {
  if (
    bytes.length < MIN_HEADER_BYTES ||
    !startsWith(bytes, PNG_SIGNATURE) ||
    !startsWith(bytes, IHDR, 12)
  )
    throw new PackError('Not a PNG file');

  const view: DataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width: number = view.getUint32(16);
  const height: number = view.getUint32(20);

  if (width === 0 || height === 0 || width > MAX_SIDE || height > MAX_SIDE)
    throw new PackError(`Unsupported texture size ${width}x${height}`);

  return { width, height };
};

// ============================================ API: Decoding & Encoding ============================================

/**
 * Decodes a raw PNG buffer into an RGBA image layout using `pngjs`.
 *
 * @param bytes – The raw PNG file buffer to validate
 * @returns The validated decoded RGBA Image layout
 */
export const decodePng = (bytes: Uint8Array): IRgbaImage => {
  // Just for throw an error if the file is invalid
  readPngSize(bytes);
  const clean: Uint8Array = trimPng(bytes);

  let png: PNG;

  try {
    png = PNG.sync.read(Buffer.from(clean.buffer, clean.byteOffset, clean.byteLength));
  } catch (error: unknown) {
    const reason: string = error instanceof Error ? error.message : String(error);
    throw new PackError(`Broken PNG: ${reason}`);
  }

  return { width: png.width, height: png.height, data: new Uint8Array(png.data) };
};

/**
 * Encodes an RGBA image layout into a raw PNG byte buffer.
 *
 * @param image – The RGBA image data to encode.
 * @returns The encoded PNG file buffer.
 * @throws {PackError} If `data` doesn't hold exactly `width * height * 4` bytes.
 */
export const encodePng = (image: IRgbaImage): Uint8Array => {
  const expectedBytes: number = image.width * image.height * BYTES_PER_PIXEL;

  if (image.data.length !== expectedBytes) {
    throw new PackError(`Expected ${expectedBytes} bytes of RGBA, got ${image.data.length}`);
  }

  const png: PNG = new PNG({ width: image.width, height: image.height });
  png.data = Buffer.from(image.data);

  return PNG.sync.write(png);
};

// ============================================ API: Cropping ============================================

/**
 * Extracts a rectangular region from an RGBA image.
 *
 * @param image – The source RGBA image to crop from.
 * @param x –  The horizontal starting coordinate (in pixels) of the crop region.
 * @param y - The vertical starting coordinate (in pixels) of the crop region.
 * @param width – The width (in pixels) of the crop region.
 * @param height – The height (in pixels) of the crop region.
 *
 * @returns A new RGBA image containing only the cropped region.
 * @throws {PackError} If the crop coordinates or dimensions are invalid or extend outside the source image bounds.
 */

export const crop = (
  image: IRgbaImage,
  x: number,
  y: number,
  width: number,
  height: number,
): IRgbaImage => {
  const isInvalidRg: boolean = isInvalidRegion(width, height, x, y);
  const isOutside: boolean = x < 0 || y < 0 || x + width > image.width || y + height > image.height;

  if (isInvalidRg || isOutside) throw new PackError('Animation frame is outside the texture');

  const data: Uint8Array<ArrayBufferLike> = new Uint8Array(width * height * BYTES_PER_PIXEL);

  for (let row: number = 0; row < height; row += 1) {
    const start: number = ((y + row) * image.width + x) * BYTES_PER_PIXEL;
    const rowSlice = image.data.subarray(start, start + width * BYTES_PER_PIXEL);
    const offset: number = row * width * BYTES_PER_PIXEL;
    data.set(rowSlice, offset);
  }

  return { width, height, data };
};

// ============================================ API: Scaling ============================================

/**
 * Resizes an image with nearest-neighbour sampling: each output pixel copies one source pixel.
 * Keeps pixel art sharp (no blurring between pixels), which is what Minecraft textures need.
 *
 * @param image – The source RGBA image
 * @param width – The width (in pixels) of the region.
 * @param height – The height (in pixels) of the region.
 * @returns The resized image. If the size is unchanged, returns `image` itself (not a copy).
 * @throws {PackError} If the target size isn't whole pixels in 1..{@link MAX_SIDE}.
 */
export const scaleNearest = (image: IRgbaImage, width: number, height: number): IRgbaImage => {
  if (!isValidSize(width, height))
    throw new PackError(`Unsupported target size ${width}x${height}`);

  if (image.width === width && image.height === height) return image;

  const data = new Uint8Array(width * height * BYTES_PER_PIXEL);

  for (let y: number = 0; y < height; y += 1) {
    const sourceY: number = Math.floor((y * image.height) / height);

    for (let x: number = 0; x < width; x += 1) {
      const sourceX: number = Math.floor((x * image.width) / width);

      const from: number = (sourceY * image.width + sourceX) * BYTES_PER_PIXEL;
      const rowSlice = image.data.subarray(from, from + BYTES_PER_PIXEL);
      const offset: number = (y * width + x) * BYTES_PER_PIXEL;
      data.set(rowSlice, offset);
    }
  }

  return { width, height, data };
};

// ============================================ API: Compositing ============================================

/**
 * Draws `top` over `bottom` ("source-over" compositing, like normal CSS layering).
 * Both images use straight (non-premultiplied) alpha and must be the same size.
 *
 * @param bottom - The base layer. Not modified.
 * @param top - The layer drawn on top.
 * @returns A new image.
 * @throws {PackError} If the layers differ in size.
 */
export const compositeOver = (bottom: IRgbaImage, top: IRgbaImage): IRgbaImage => {
  if (top.width !== bottom.width || top.height !== bottom.height) {
    throw new PackError(
      `Layer sizes differ: ${bottom.width}x${bottom.height} vs ${top.width}x${top.height}`,
    );
  }

  // create copy of bottom layer for manipulations
  const data = new Uint8Array(bottom.data);

  for (let index: number = 0; index < data.length; index += BYTES_PER_PIXEL) {
    const topAlphaByte: number = top.data[index + 3]!;

    if (topAlphaByte === 0) continue;

    // Fully opaque top pixel: it simply replaces the base pixel
    if (topAlphaByte === 255) {
      data.set(top.data.subarray(index, index + BYTES_PER_PIXEL), index);
      continue;
    }

    const topAlpha: number = topAlphaByte / 255;
    const bottomAlpha: number = data[index + 3]! / 255;
    const outAlpha: number = topAlpha + bottomAlpha * (1 - topAlpha);

    for (let channel: number = 0; channel < 3; channel += 1) {
      const channelIdx = index + channel;
      const blended: number =
        top.data[channelIdx]! * topAlpha + data[channelIdx]! * bottomAlpha * (1 - topAlpha);

      // Back to straight alpha. `outAlpha > 0` here, because `topAlpha > 0`
      data[channelIdx] = Math.round(blended / outAlpha);
    }

    data[index + 3] = Math.round(outAlpha * 255);
  }

  return { width: bottom.width, height: bottom.height, data };
};
