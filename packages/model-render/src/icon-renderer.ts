/**
 * Renders model bundles into PNG icons, framed like the game's inventory slot.
 *
 * One renderer (one WebGL context) is reused for every icon: browsers allow only a few
 * contexts at once. Each `render` call creates and frees its own geometry and textures.
 */

import {
  Group,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  type Texture,
  WebGLRenderer,
} from 'three';

import { buildMesh, type IMeshData } from '@advance-storage/shared/model/build-mesh';
import type { TModelBundle } from '@advance-storage/shared/model/model-bundle';

import { createGeometry } from './create-geometry';
import { createMissingTexture, loadPixelTexture } from './pixel-textures';
import { applyDisplay, guiPose } from './pose';
import { createTextureAnimator } from './texture-animator';

// ============================================ TYPES ============================================

/** Turns a texture file name from the bundle into a URL the page can load. */
export type TTextureUrl = (file: string) => string;

export interface IIconRenderer {
  /** Renders one model in its inventory pose and returns it as a PNG. */
  render: (bundle: TModelBundle, textureUrl: TTextureUrl) => Promise<Blob>;
  /** Frees the WebGL context. The renderer can't be used afterwards. */
  dispose: () => void;
}

// ============================================ CONSTANTS ============================================

/** A slot is exactly one block wide, centred on the origin. */
const SLOT_HALF: number = 0.5;

/** Camera distance: far beyond any legal model (at most 3 blocks), so nothing is cut in depth. */
const CAMERA_DISTANCE: number = 50;

// ============================================ RENDERER ============================================

/** Creates a renderer that draws `size × size` icons into an off-screen canvas. */
export const createIconRenderer = (size: number): IIconRenderer => {
  const canvas: HTMLCanvasElement = document.createElement('canvas');

  // No antialiasing, like the game's slots. `preserveDrawingBuffer` keeps the pixels
  // until `toBlob` reads them, which happens asynchronously after rendering.
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    preserveDrawingBuffer: true,
  });

  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);

  // The game's slot view: no perspective, one block wide, looking from +Z
  const camera = new OrthographicCamera(
    -SLOT_HALF,
    SLOT_HALF,
    SLOT_HALF,
    -SLOT_HALF,
    0.01,
    CAMERA_DISTANCE * 2,
  );

  camera.position.set(0, 0, CAMERA_DISTANCE);
  camera.lookAt(0, 0, 0);

  const missingTexture: Texture = createMissingTexture();

  /** Every texture the model needs, at its first animation frame. A failed one becomes `null`. */
  const loadTextures = (
    bundle: TModelBundle,
    mesh: IMeshData,
    textureUrl: TTextureUrl,
  ): Promise<(Texture | null)[]> =>
    Promise.all(
      mesh.groups.map(async (group): Promise<Texture | null> => {
        const entry = bundle.textures[group.texture];

        if (!entry) return null;

        try {
          const texture: Texture = await loadPixelTexture(textureUrl(entry.file));

          // Time 0 = the first frame in play order, the same rule the flat icons use
          createTextureAnimator(texture, entry.animation)?.update(0);

          return texture;
        } catch {
          return null;
        }
      }),
    );

  /** Encodes the canvas as a PNG. */
  const toPng = (): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob: Blob | null) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))),
        'image/png',
      );
    });

  return {
    render: async (bundle: TModelBundle, textureUrl: TTextureUrl): Promise<Blob> => {
      const mesh: IMeshData = buildMesh(bundle);
      const geometry = createGeometry(mesh);

      // Unlike the viewer, wait for every texture: a photo taken early would show checkerboards
      const textures: (Texture | null)[] = await loadTextures(bundle, mesh, textureUrl);
      const materials: MeshBasicMaterial[] = textures.map(
        (texture: Texture | null) =>
          new MeshBasicMaterial({
            map: texture ?? missingTexture,
            vertexColors: true,
            alphaTest: 0.1,
          }),
      );

      const pose = new Group();

      pose.add(new Mesh(geometry, materials));
      applyDisplay(pose, guiPose(bundle));

      const scene = new Scene();

      scene.add(pose);

      try {
        renderer.render(scene, camera);

        // `return await`, not `return`: `finally` must run after the PNG is read, not before
        return await toPng();
      } finally {
        geometry.dispose();
        for (const material of materials) material.dispose();
        for (const texture of textures) texture?.dispose();
      }
    },

    dispose: () => {
      missingTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
};
