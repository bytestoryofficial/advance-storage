/**
 * Runs inside the headless browser during `bake`. Bun bundles it (with Three.js and our
 * packages) into one script, served by `bake-server.ts`.
 *
 * Exposes `window.bakeIcon`, which the CLI calls through Playwright:
 * model bundle file name in, base64 PNG out.
 */

import {
  createIconRenderer,
  type IIconRenderer,
} from '@advance-storage/model-render/icon-renderer';
import { modelBundleSchema } from '@advance-storage/shared/model/model-bundle';

// ============================================ CONSTANTS ============================================

/** A slot at the game's GUI scale 4: 16 × 4 pixels. */
const ICON_SIZE: number = 64;

// ============================================ HELPERS ============================================

const assetUrl = (file: string): string => `/assets/${encodeURIComponent(file)}`;

/** Playwright passes values between Node and the page as JSON: binary data travels as base64 text. */
const toBase64 = async (blob: Blob): Promise<string> => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary: string = '';

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary);
};

// ============================================ BAKE ============================================

// Created on the first call, so a missing WebGL surfaces as a clear error from `bakeIcon`
// instead of a script that fails while loading and a CLI waiting for a function that never appears
let renderer: IIconRenderer | null = null;

const bakeIcon = async (modelFile: string): Promise<string> => {
  renderer ??= createIconRenderer(ICON_SIZE);

  const response: Response = await fetch(assetUrl(modelFile));

  if (!response.ok) throw new Error(`${modelFile}: HTTP ${response.status}`);

  const bundle = modelBundleSchema.parse(await response.json());

  return toBase64(await renderer.render(bundle, assetUrl));
};

// ============================================ GLOBAL ============================================

declare global {
  interface Window {
    bakeIcon: typeof bakeIcon;
  }
}

window.bakeIcon = bakeIcon;
