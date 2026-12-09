import { PackError } from './errors';

// ============================================ TYPES ============================================

/** `nexo:item/fairy_sword` -> { namespace: 'nexo', path: 'item/fairy_sword' }. */
export interface IResourceLocation {
  namespace: string;
  path: string;
}

type TAssetKind = 'items' | 'models' | 'textures';

// ============================================ FUNCTIONS ============================================

const LOCATION_PATTERN: RegExp = /^(?:([a-z0-9_.-]+):)?([a-z0-9_./-]+)$/;

export const parseLocation = (value: string): IResourceLocation => {
  const match: RegExpExecArray | null = LOCATION_PATTERN.exec(value);
  const path: string | undefined = match?.[2];

  if (!match || !path || path.split('/').includes('..'))
    throw new PackError(`Invalid resource location: "${value}"`);

  return { namespace: match[1] ?? 'minecraft', path };
};

export const formatLocation = (location: IResourceLocation): string =>
  `${location.namespace}:${location.path}`;

/** Normalizes `item/foo` and `minecraft:item/foo` to the same string, so they compare equal. */
export const normalizeLocation = (value: string): string => formatLocation(parseLocation(value));

/** Where a location lives inside the pack: `assets/<namespace>/<kind>/<path>.<ext>`. */
export const assetPath = (
  location: IResourceLocation,
  kind: TAssetKind,
  extension: string,
): string => `assets/${location.namespace}/${kind}/${location.path}.${extension}`;
