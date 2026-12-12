import { DataTexture, NearestFilter, SRGBColorSpace, type Texture, TextureLoader } from 'three';

/** Pixel-art settings: no smoothing, no mipmaps, colours in sRGB. */
const makeCrisp = (texture: Texture): Texture => {
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = SRGBColorSpace;

  return texture;
};

const loader = new TextureLoader();

/** Loads one PNG as a crisp texture. */
export const loadPixelTexture = async (url: string): Promise<Texture> =>
  makeCrisp(await loader.loadAsync(url));

/** The game's "missing texture": a 2×2 magenta-and-black checkerboard. Each viewer owns its own copy. */
export const createMissingTexture = (): Texture => {
  const pixels = new Uint8Array([248, 0, 248, 255, 0, 0, 0, 255, 0, 0, 0, 255, 248, 0, 248, 255]);
  const texture = new DataTexture(pixels, 2, 2);

  texture.needsUpdate = true;

  return makeCrisp(texture);
};
