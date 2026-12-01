import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** Keep the horizontal world view consistent on portrait, tablet and desktop screens. */
export const ResponsivePerspectiveCamera: React.FC<{ baseFov?: number; referenceAspect?: number }> = ({
  baseFov = 46,
  referenceAspect = 16 / 9,
}) => {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || !size.width || !size.height) return;
    const aspect = size.width / size.height;
    const nextFov = THREE.MathUtils.clamp(
      THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) * (referenceAspect / aspect))),
      baseFov,
      76
    );
    camera.fov = nextFov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, baseFov, referenceAspect]);

  return null;
};
