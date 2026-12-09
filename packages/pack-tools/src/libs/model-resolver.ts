import { z } from 'zod';

import { assetPath, normalizeLocation, parseLocation } from './resource-location';
import { readJson, type IPackFiles } from './pack-files';
import { PackError } from './errors';

// ============================================ CONSTANTS ============================================

const MAX_PARENTS: number = 32;

const isVanillaItemModel = (id: string): boolean =>
  id.startsWith('minecraft:item/') || id === 'minecraft:builtin/generated';

// ============================================ SCHEMAS ============================================

// A texture value is a string, or (newer versions) an object with a `sprite`
const textureValueSchema = z.union([z.string(), z.looseObject({ sprite: z.string() })]);

const blockModelSchema = z.looseObject({
  parent: z.string().optional(),
  textures: z.record(z.string(), textureValueSchema).optional(),
  elements: z.array(z.unknown()).optional(),
  display: z.record(z.string(), z.unknown()).optional(),
  texture_size: z.tuple([z.number(), z.number()]).optional(),
});

// ============================================ TYPE ============================================

export type TResolvedModel =
  | { kind: 'flat'; layers: string[]; missingTextures: string[] }
  | {
      kind: '3d';
      textures: Record<string, string>;
      elements: unknown[];
      display: Record<string, unknown>;
      textureSize: [number, number] | null;
      missingTextures: string[];
    };

// ============================================ LOGIC ============================================

/** `#layer0` -> `#base` -> `nexo:item/sword`; `undefined` when the chain never ends in a real texture. */
const resolveTextureRef = (
  textures: Readonly<Record<string, string>>,
  value: string,
  depth: number = 0,
): string | undefined => {
  if (!value.startsWith('#')) return value;

  if (depth > MAX_PARENTS) return undefined;

  const next: string | undefined = textures[value.slice(1)];

  return next === undefined ? undefined : resolveTextureRef(textures, next, depth + 1);
};

const textureExists = (files: IPackFiles, location: string): boolean =>
  files.read(assetPath(parseLocation(location), 'textures', 'png')) !== undefined;

/**
 * Walks `parent` links from the item's model up to a vanilla root and merges them like the game:
 * the child's textures and display settings win, and the first model with `elements` defines the shape.
 */
export const resolveModel = (files: IPackFiles, modelId: string): TResolvedModel => {
  const rawTextures: Record<string, string> = {};
  let display: Record<string, unknown> = {};
  let elements: unknown[] | undefined;
  let textureSize: [number, number] | undefined;
  let reachedFlatParent: boolean = false;

  const visited = new Set<string>();
  let current: string | undefined = modelId;

  while (current !== undefined) {
    const id: string = normalizeLocation(current);

    if (visited.has(id)) throw new PackError(`Parent cycle at ${id}`);

    if (visited.size >= MAX_PARENTS) throw new PackError(`Parent chain too long from ${modelId}`);

    visited.add(id);

    const model = readJson(files, assetPath(parseLocation(id), 'models', 'json'), blockModelSchema);

    if (!model) {
      if (isVanillaItemModel(id)) {
        reachedFlatParent = true;
        break;
      }
      throw new PackError(`Missing model ${id}`);
    }

    for (const [key, value] of Object.entries(model.textures ?? {})) {
      rawTextures[key] ??= typeof value === 'string' ? value : value.sprite;
    }

    display = { ...model.display, ...display };
    elements ??= model.elements;
    textureSize ??= model.texture_size;
    current = model.parent;
  }

  const resolved: Record<string, string> = {};

  for (const [key, value] of Object.entries(rawTextures)) {
    const location: string | undefined = resolveTextureRef(rawTextures, value);

    if (location !== undefined) resolved[key] = normalizeLocation(location);
  }

  const findMissing = (locations: readonly string[]): string[] =>
    locations.filter((location: string) => !textureExists(files, location));

  if (elements) {
    return {
      kind: '3d',
      textures: resolved,
      elements,
      display,
      textureSize: textureSize ?? null,
      missingTextures: findMissing(Object.values(resolved)),
    };
  }

  if (reachedFlatParent) {
    const layers: string[] = [];

    for (let index: number = 0; resolved[`layer${index}`] !== undefined; index += 1) {
      layers.push(resolved[`layer${index}`]!);
    }

    if (layers.length === 0) throw new PackError(`Flat model ${modelId} has no layer0`);

    return { kind: 'flat', layers, missingTextures: findMissing(layers) };
  }

  throw new PackError(`Model ${modelId} has neither elements nor a flat parent`);
};
