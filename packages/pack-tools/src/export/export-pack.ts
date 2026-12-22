/**
 * Exports textures from a resource pack: entries in, files + manifest out.
 *
 * For each entry it reads the PNG, applies the building blocks (animation frame, layers,
 * scaling) and produces an output image plus a manifest record that points to it.
 *
 * - Pure: no disk or network access. The caller reads the pack and writes the result.
 * - One broken entry doesn't stop the export: it's skipped and reported in the manifest.
 *
 * CPU-heavy and synchronous, only for worker
 */

import { strToU8 } from 'fflate';
import { z } from 'zod';

import { modelBundleSchema, type TModelBundle } from '@advance-storage/shared/model/model-bundle';

import { frameImage, readAnimation, type IAnimation } from '../animations/animation';

import { assetPath, parseLocation } from '../libs/resource-location';
import type { TResolvedModel } from '../libs/model-resolver';
import type { IPackEntry } from '../libs/resolve-pack';
import type { IPackFiles } from '../libs/pack-files';
import { tintImage, type TItemTints } from '../libs/item-tints';
import { PackError } from '../libs/errors';

import {
  compositeOver,
  decodePng,
  encodePng,
  readPngSize,
  scaleNearest,
  trimPng,
  type IRgbaImage,
} from '../helpers/png';
import { contentName } from '../helpers/hash';

import type { TManifest, TManifestEntry } from './manifest';

// ============================================ TYPES ============================================

export type Kind = 'flat' | '3d';
export type ExportFailure = { key: string; reason: string };
export type TextureValue = { file: string; animation: IAnimation | null };
export type FlatIcon = { png: Uint8Array; animated: boolean };
export type LayerImage = { image: IRgbaImage; animated: boolean };
export type ExportModel = Omit<TManifestEntry, 'itemId' | 'customModelData'>;

/**
 * - itemId and customModelData -> match the entry to an Item row in the DB
   - kind -> lets the frontend decide between showing an icon and the 3D viewer
   - icon and model -> are file names inside files/
 */

export interface IExportResult {
  files: Map<string, Uint8Array>;
  manifest: TManifest;
  failures: ExportFailure[];
  warnings: IExportWarning[];
}

export interface IExportWarning {
  key: string;
  reason: string;
}

// ============================================ CONSTANTS ============================================

const PNG_EXTENSION: string = 'png';
const MANIFEST_FORMAT_VERSION: number = 1;
const MODEL_BUNDLE_FORMAT_VERSION: number = 1;

// ============================================ API: Read and Rendering ============================================

/**
 * The raw PNG bytes of a texture, e.g. `nexo:item/sword` ->`assets/nexo/textures/item/sword.png`.
 * @throws {PackError} If the pack doesn't contain that file.
 */
const readTexture = (files: IPackFiles, location: string): Uint8Array => {
  const path: string = assetPath(parseLocation(location), 'textures', PNG_EXTENSION);
  const bytes: Uint8Array | undefined = files.read(path);

  if (!bytes) throw new PackError(`Missing texture ${location}`);

  return bytes;
};

/**
 * Renders a flat (2D) item icon by stacking its texture layers: `layer0` at the bottom,
 * each next layer drawn over it.
 *
 * - Animated layers use the first frame the game would SHOW (play order, not strip order).
 * - Layers of different sizes are scaled (nearest-neighbour) to the largest width and height.
 * - Layer `i` is multiplied by `tints[i]` when the item definition gives that colour
 *   (e.g. a constant tint). Stack-dependent tints (potions, dyed leather) stay uncolored.
 *
 * @param files - The resource pack's files.
 * @param layers - Texture locations from the model, bottom first.
 * @param tints - Colours by tint index; a flat layer's tint index is its position.
 * @throws {PackError} If there are no layers, or a texture is missing or invalid.
 */
const renderFlatIcon = (
  files: IPackFiles,
  layers: readonly string[],
  tints: TItemTints,
): FlatIcon => {
  if (layers.length === 0) throw new PackError('Item model has no texture layers');

  const layerImages: LayerImage[] = layers.map((location: string, index: number): LayerImage => {
    const image: IRgbaImage = decodePng(readTexture(files, location));
    const animation: IAnimation | null = readAnimation(files, location, image);
    const tint: number | null | undefined = tints[index];
    const tinted = (layer: IRgbaImage): IRgbaImage =>
      tint === null || tint === undefined ? layer : tintImage(layer, tint);

    if (!animation) return { image: tinted(image), animated: false };

    const firstShownFrame: number = animation.frames[0]?.index ?? 0;
    return { image: tinted(frameImage(image, animation, firstShownFrame)), animated: true };
  });

  const width: number = Math.max(...layerImages.map((layer: LayerImage) => layer.image.width));
  const height: number = Math.max(...layerImages.map((layer: LayerImage) => layer.image.height));

  const icon: IRgbaImage = layerImages
    .map((layer: LayerImage): IRgbaImage => scaleNearest(layer.image, width, height))
    .reduce((bottom: IRgbaImage, top: IRgbaImage): IRgbaImage => compositeOver(bottom, top));

  const isAnimated: boolean = layerImages.some((layer: LayerImage) => layer.animated);

  return { png: encodePng(icon), animated: isAnimated };
};

// ============================================ API: Tints ============================================

const tintedFaceSchema = z.looseObject({
  texture: z.string(),
  tintindex: z.number().int().optional(),
});

const elementFacesSchema = z.looseObject({
  faces: z.record(z.string(), tintedFaceSchema).optional(),
});

/**
 * Texture variables of a 3D model that can be tinted in advance: every face that uses the
 * variable has the same tint index, and the item definition gives a colour for it.
 * E.g. a grass block's `top` and `overlay` (always tinted), but not `side` or `bottom`.
 * A variable used by tinted and untinted faces is left alone (the viewer can't tint per face).
 *
 * @returns Variable name (without `#`) -> colour.
 */
const tintedVariables = (elements: readonly unknown[], tints: TItemTints): Map<string, number> => {
  const usesByVariable = new Map<string, Set<number | null>>();

  for (const element of elements) {
    const faces = elementFacesSchema.safeParse(element).data?.faces ?? {};

    for (const face of Object.values(faces)) {
      const variable: string = face.texture.replace(/^#/, '');
      const uses: Set<number | null> = usesByVariable.get(variable) ?? new Set();

      uses.add(face.tintindex ?? null);
      usesByVariable.set(variable, uses);
    }
  }

  const result = new Map<string, number>();

  for (const [variable, uses] of usesByVariable) {
    const [tintIndex] = uses;
    const color: number | null | undefined =
      uses.size === 1 && tintIndex !== null && tintIndex !== undefined ? tints[tintIndex] : null;

    if (color !== null && color !== undefined) result.set(variable, color);
  }

  return result;
};

// ============================================ API: Export ============================================

/** Adds a file under its content-hash name and returns the name. */
const storeFile = (
  bytes: Uint8Array,
  extension: string,
  output: Map<string, Uint8Array>,
): string => {
  const name: string = contentName(bytes, extension);
  output.set(name, bytes);
  return name;
};

/**
 * Exports every resolved entry of a resource pack: entries in, files + manifest out.
 *
 * - Files are named by content hash, so a texture shared by many items is stored once.
 * - All or nothing per item: if any part of an item fails, none of its files are kept.
 * - Every entry ends up in exactly one place: `manifest.items` or `failures`.
 *   Items that exported with problems (e.g. a missing 3D texture) also get a `warnings` entry.
 *
 * @param files - The resource pack's files.
 * @param entries - Pack entries with their resolved models (or the reason resolution failed).
 * @param packHash - Hash of the source pack, stored in the manifest to tell exports apart.
 * @returns The files to write, the manifest that points to them, and the per-item problems.
 * @throws Any error that isn't a `PackError`: that's a bug, not a broken pack, so it stops the export.
 */
export const exportPack = (
  files: IPackFiles,
  entries: readonly IPackEntry[],
  packHash: string,
): IExportResult => {
  const output = new Map<string, Uint8Array>();
  // No prototype: keys come from pack data, and `__proto__` must stay an ordinary key
  const items = Object.create(null) as Record<string, TManifestEntry>;
  const failures: ExportFailure[] = [];
  const warnings: IExportWarning[] = [];

  /** Writes only to `staged`: the caller merges it into the output if the whole item succeeds. */
  const exportModel = (
    key: string,
    model: TResolvedModel,
    staged: Map<string, Uint8Array>,
    tints: TItemTints,
  ): ExportModel => {
    if (model.kind === 'flat') {
      const { png, animated } = renderFlatIcon(files, model.layers, tints);
      return { kind: 'flat', icon: storeFile(png, PNG_EXTENSION, staged), model: null, animated };
    }

    const textures: TModelBundle['textures'] = {};
    const tinted: Map<string, number> = tintedVariables(model.elements, tints);
    let animated: boolean = false;

    for (const [variable, location] of Object.entries(model.textures)) {
      if (model.missingTextures.includes(location)) {
        warnings.push({ key, reason: `Missing texture ${location} (#${variable})` });
        continue;
      }

      // Only the header is validated here: full decoding of every 3D texture is too expensive.
      // Tinted textures are the exception: they have to be decoded to be recoloured.
      const tint: number | undefined = tinted.get(variable);
      const bytes: Uint8Array =
        tint === undefined
          ? trimPng(readTexture(files, location))
          : encodePng(tintImage(decodePng(readTexture(files, location)), tint));
      const animation: IAnimation | null = readAnimation(files, location, readPngSize(bytes));

      animated ||= animation !== null;
      textures[variable] = { file: storeFile(bytes, PNG_EXTENSION, staged), animation };
    }

    const parsed = modelBundleSchema.safeParse({
      formatVersion: MODEL_BUNDLE_FORMAT_VERSION,
      textureSize: model.textureSize,
      elements: model.elements,
      display: model.display,
      textures,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new PackError(
        `Unsupported model format at ${issue?.path.join('.') ?? '?'}: ${issue?.message ?? 'invalid'}`,
      );
    }

    const bundle: TModelBundle = parsed.data;

    const modelFile: string = storeFile(strToU8(JSON.stringify(bundle)), 'json', staged);
    return { kind: '3d', icon: null, model: modelFile, animated };
  };

  for (const entry of entries) {
    // Every entry ends up in exactly one place: `items` or `failures`
    if (!entry.result.ok) {
      failures.push({ key: entry.key, reason: entry.result.reason });
      continue;
    }

    if (entry.key in items) {
      failures.push({ key: entry.key, reason: 'Duplicate item key' });
      continue;
    }

    const staged = new Map<string, Uint8Array>();

    try {
      const exported: ExportModel = exportModel(
        entry.key,
        entry.result.model,
        staged,
        entry.tints ?? [],
      );

      items[entry.key] = {
        itemId: entry.itemId,
        customModelData: entry.customModelData,
        ...exported,
      };

      for (const [name, bytes] of staged) output.set(name, bytes);
    } catch (error: unknown) {
      if (!(error instanceof PackError)) throw error;

      failures.push({ key: entry.key, reason: error.message });
    }
  }

  return {
    files: output,
    manifest: { formatVersion: MANIFEST_FORMAT_VERSION, packHash, items },
    failures,
    warnings,
  };
};
