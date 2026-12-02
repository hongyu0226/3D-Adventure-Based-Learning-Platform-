import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

type GraphicsQuality = 'high' | 'balanced' | 'low';

// Remember each light's authored setting so switching quality modes never
// permanently changes which lights are meant to cast shadows.
const authoredShadowState = new WeakMap<THREE.Light, boolean>();

/** Synchronizes shadow casting and forces materials to refresh on mode changes. */
export function GraphicsQualityController({ quality }: { quality: GraphicsQuality }) {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const shadowsEnabled = quality !== 'low';

    scene.traverse((object) => {
      const light = object as THREE.Light;
      if ((light as THREE.Light & { isLight?: boolean }).isLight) {
        if (!authoredShadowState.has(light)) {
          authoredShadowState.set(light, light.castShadow);
        }
        light.castShadow = shadowsEnabled && authoredShadowState.get(light)!;
      }

      // Three.js may keep using the previous shadow map until the material
      // program is refreshed after castShadow changes.
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => { material.needsUpdate = true; });
      }
    });

    gl.shadowMap.enabled = shadowsEnabled;
    gl.shadowMap.autoUpdate = shadowsEnabled;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [gl, scene, quality, invalidate]);

  return null;
}
