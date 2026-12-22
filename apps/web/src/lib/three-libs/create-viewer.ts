/**
 * Renders one model bundle with Three.js: posed like the game's inventory icon,
 * shaded like the game (baked into vertex colours, no lights), rotatable by hand.
 *
 */

import {
  Box3,
  Group,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  Sphere,
  type Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { buildMesh, type IMeshData } from '@advance-storage/shared/model/build-mesh';
import type { TModelBundle } from '@advance-storage/shared/model/model-bundle';

import { createGeometry } from '@advance-storage/model-render/create-geometry';
import {
  createMissingTexture,
  loadPixelTexture,
} from '@advance-storage/model-render/pixel-textures';
import { applyDisplay, guiPose } from '@advance-storage/model-render/pose';
import {
  createTextureAnimator,
  type ITextureAnimator,
} from '@advance-storage/model-render/texture-animator';

import { assetUrl } from '@/lib/assets';

// ============================================ TYPES ============================================

export interface IViewerOptions {
  /** Spin slowly, pausing while the user drags the model. Off for reduced motion. */
  autoRotate: boolean;
}

export interface IViewer {
  /** Wheel and pinch zoom. Off by default: it captures the wheel, so the page stops scrolling. */
  setZoom: (enabled: boolean) => void;
  /** Stops rendering and frees everything the viewer created, GPU memory included. */
  dispose: () => void;
}

// ============================================ CAMERA ============================================

/** Free space around the model, so it never touches the edges while rotating. */
const FRAME_MARGIN: number = 1.1;

/** Zoom limits of the orthographic camera: 1 is the framed model. */
const MIN_ZOOM: number = 0.75;
const MAX_ZOOM: number = 3;

/**
 * Places an orthographic camera in front of the model (+Z, like the game's inventory camera),
 * far enough that no part of a rotating model can pass behind it or beyond its far limit.
 */
const placeCamera = (camera: OrthographicCamera, sphere: Sphere): void => {
  const distance: number = sphere.radius * 2 + 1;

  camera.position.copy(sphere.center).add(new Vector3(0, 0, distance));
  camera.near = 0.01;
  camera.far = distance + sphere.radius * 2;
  camera.lookAt(sphere.center);
};

/** Fits the camera's visible area around the model, keeping the canvas's aspect ratio. */
const frameCamera = (camera: OrthographicCamera, sphere: Sphere, aspect: number): void => {
  const half: number = sphere.radius * FRAME_MARGIN;

  camera.left = -half * aspect;
  camera.right = half * aspect;
  camera.top = half;
  camera.bottom = -half;
  camera.updateProjectionMatrix();
};

// ============================================ VIEWER ============================================

/**
 * Creates a viewer inside `container` and keeps it running until `dispose`.
 * Throws if WebGL is unavailable: check support before calling.
 */
export const createViewer = (
  container: HTMLElement,
  bundle: TModelBundle,
  options: IViewerOptions,
): IViewer => {
  // ---------- Renderer and scene ----------

  // `antialias` smooths the model's edges only; textures stay crisp (NearestFilter)
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.append(renderer.domElement);

  const scene = new Scene();

  // ---------- Model ----------

  const mesh: IMeshData = buildMesh(bundle);
  const geometry = createGeometry(mesh);
  const missingTexture: Texture = createMissingTexture();

  // One material per geometry group, in the same order. Each shows the missing texture until its PNG loads.
  // `alphaTest` cuts out nearly transparent pixels, like the game's cutout rendering.
  const materials: MeshBasicMaterial[] = mesh.groups.map(
    () => new MeshBasicMaterial({ map: missingTexture, vertexColors: true, alphaTest: 0.1 }),
  );

  // The pose lives on a parent group, so the mesh itself stays untouched
  const pose = new Group();
  pose.add(new Mesh(geometry, materials));
  applyDisplay(pose, guiPose(bundle));
  scene.add(pose);

  // Measured after posing: a translated pose moves the model away from the origin
  const sphere: Sphere = new Box3().setFromObject(pose).getBoundingSphere(new Sphere());

  // ---------- Camera and controls ----------

  const camera = new OrthographicCamera();
  placeCamera(camera, sphere);
  frameCamera(camera, sphere, 1);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(sphere.center);
  controls.enableDamping = true;
  controls.enablePan = false;
  // Zoom captures the mouse wheel and stops the page from scrolling, so it starts off
  controls.enableZoom = false;
  controls.minZoom = MIN_ZOOM;
  controls.maxZoom = MAX_ZOOM;
  controls.autoRotate = options.autoRotate;
  controls.autoRotateSpeed = 1.5;
  // Dragging takes over the rotation; the spin resumes once the model is let go
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
  });
  controls.addEventListener('end', () => {
    controls.autoRotate = options.autoRotate;
  });
  controls.update();

  // ---------- Textures ----------

  const loadedTextures: Texture[] = [];
  const animators: ITextureAnimator[] = [];
  let disposed: boolean = false;

  mesh.groups.forEach((group, index: number) => {
    const entry = bundle.textures[group.texture];

    if (!entry) return;

    void loadPixelTexture(assetUrl(entry.file))
      .then((texture: Texture) => {
        // The viewer was destroyed while this PNG was loading: free it instead of using it
        if (disposed) {
          texture.dispose();
          return;
        }

        loadedTextures.push(texture);
        materials[index]!.map = texture;

        const animator: ITextureAnimator | null = createTextureAnimator(texture, entry.animation);

        if (animator) animators.push(animator);
      })
      .catch(() => {
        // A PNG that fails to load keeps the missing texture: one broken part must not hide the model
      });
  });

  // ---------- Size and render loop ----------

  const resize = (): void => {
    const { clientWidth: width, clientHeight: height } = container;

    if (width === 0 || height === 0) return;

    // `false`: CSS controls the canvas's layout size; only its pixel resolution changes here
    renderer.setSize(width, height, false);
    frameCamera(camera, sphere, width / height);
  };

  const render = (timeMs: number): void => {
    for (const animator of animators) animator.update(timeMs);

    controls.update();
    renderer.render(scene, camera);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // Render only while the canvas is on screen; the observer also fires once right after `observe`
  const visibility = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry?.isIntersecting ? render : null);
  });

  visibility.observe(container);

  // ---------- Cleanup ----------

  return {
    setZoom: (enabled: boolean) => {
      controls.enableZoom = enabled;
    },

    dispose: () => {
      // First, so textures still loading are freed when they arrive
      disposed = true;

      // Stop everything that can call back into the viewer
      visibility.disconnect();
      resizeObserver.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();

      // GPU memory is not garbage-collected: every upload must be freed explicitly
      geometry.dispose();
      for (const material of materials) material.dispose();
      for (const texture of loadedTextures) texture.dispose();
      missingTexture.dispose();

      // Browsers allow only a few WebGL contexts at once: release ours now, not at garbage collection
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
};
