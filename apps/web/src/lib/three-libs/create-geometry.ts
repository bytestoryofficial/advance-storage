import { BufferAttribute, BufferGeometry } from 'three';

import type { IMeshData } from '@advance-storage/shared/model/build-mesh';

/**
 * sRGB -> linear.
 * Minecraft's 0.8 means "80% of the sRGB value": converting first keeps that look.
 */
const srgbToLinear = (value: number): number =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

/** Turns the pure mesh data into a Three.js geometry: one group per texture. */
export const createGeometry = (mesh: IMeshData): BufferGeometry => {
  const geometry = new BufferGeometry();

  // A grey colour per vertex: the same linear brightness in R, G and B
  const colors = new Float32Array(mesh.brightness.length * 3);

  mesh.brightness.forEach((value: number, index: number) => {
    const linear: number = srgbToLinear(value);
    colors.set([linear, linear, linear], index * 3);
  });

  geometry.setAttribute('position', new BufferAttribute(mesh.positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(mesh.normals, 3));
  geometry.setAttribute('uv', new BufferAttribute(mesh.uvs, 2));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setIndex(new BufferAttribute(mesh.indices, 1));

  mesh.groups.forEach((group, index: number) => geometry.addGroup(group.start, group.count, index));
  geometry.computeBoundingSphere();

  return geometry;
};
