/** Bumped on breaking changes to the 3D bundle format. */
export const MODEL_BUNDLE_FORMAT_VERSION = 1 as const;

/** Exported PNG names: 16 hex chars of the content hash. */
export const ASSET_FILE_PNG: RegExp = /^[0-9a-f]{16}\.png$/;
