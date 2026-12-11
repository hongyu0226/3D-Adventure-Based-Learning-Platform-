import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { EggyDecorTheme, EggyPalette } from '../../data/eggyStageMatrix';
import { UnderStageAnimations3D } from './UnderStageAnimations3D';

/** 每個單元與五科魔王關都使用不同的地標輪廓組合，不再共用城市／城堡背景。 */
type ShapeKind = 'box' | 'sphere' | 'cone' | 'cylinder' | 'torus' | 'octahedron' | 'icosahedron' | 'dodecahedron' | 'torusKnot' | 'capsule' | 'tetrahedron' | 'ring';
interface LandmarkPart { shape: ShapeKind; position: [number, number, number]; scale: [number, number, number]; rotation?: [number, number, number]; color: number; }
interface LandmarkRecipe { parts: LandmarkPart[]; }

const part = (shape: ShapeKind, position: [number, number, number], scale: [number, number, number], color: number, rotation: [number, number, number] = [0, 0, 0]): LandmarkPart => ({ shape, position, scale, color, rotation });
const R: Record<string, LandmarkRecipe> = {
  'chinese-fire-companion': { parts: [part('box',[0,.55,0],[2.2,.32,1.7],0),part('box',[0,1.55,0],[1.35,1.7,1.0],1),part('torus',[0,2.55,0],[.9,.9,.22],2,[Math.PI/2,0,0]),part('sphere',[0,3.15,0],[.48,.48,.48],3)] },
  'chinese-red-cliffs': { parts: [part('cylinder',[0,.45,0],[1.9,.3,1.6],0),part('box',[0,1.2,0],[2.8,.48,1.25],1),part('cone',[-.9,2.05,0],[.48,1.45,.5],2,[0,0,-Math.PI/2]),part('cone',[.9,2.05,0],[.48,1.45,.5],2,[0,0,-Math.PI/2]),part('cylinder',[0,2.0,-.2],[.14,2.0,.14],3)] },
  'chinese-language-workshop': { parts: [part('cylinder',[0,.45,0],[1.7,.32,1.5],0),part('torus',[0,1.45,0],[1.0,1.0,.22],1,[Math.PI/2,0,0]),part('torus',[0,1.45,0],[.62,.62,.24],2,[Math.PI/2,0,0]),part('torusKnot',[0,2.55,0],[.65,.65,.65],3)] },
  'chinese-holmes-mystery': { parts: [part('cylinder',[0,.45,0],[1.6,.3,1.4],0),part('torus',[0,1.75,0],[.9,.9,.2],1,[Math.PI/2,0,0]),part('cylinder',[.95,.8,0],[.18,1.5,.18],2,[0,0,-.72]),part('sphere',[0,1.75,.12],[.52,.52,.22],3)] },
  'chinese-illusion-theatre': { parts: [part('box',[0,.55,0],[2.4,.3,1.4],0),part('box',[0,1.6,-.1],[2.0,2.0,.22],1),part('torus',[0,1.7,.12],[.78,.95,.18],2,[Math.PI/2,0,0]),part('cone',[-.8,2.9,0],[.36,.8,.36],3),part('cone',[.8,2.9,0],[.36,.8,.36],3)] },
  'chinese-photo-memory': { parts: [part('box',[0,.55,0],[2.0,.3,1.5],0),part('box',[0,1.85,0],[2.0,2.1,.3],1),part('cylinder',[0,1.85,.22],[.52,.18,.52],2,[Math.PI/2,0,0]),part('sphere',[0,2.85,0],[.36,.36,.36],3)] },
  'chinese-young-scribe': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.4],0),part('capsule',[0,1.75,0],[.32,2.3,.32],1,[0,0,-.32]),part('cone',[.55,2.8,0],[.32,.7,.32],2,[0,0,-.32]),part('box',[0,1.0,.75],[1.3,.16,.12],3)] },
  'chinese-language-garden': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('torus',[0,1.55,0],[1.1,1.1,.2],1,[Math.PI/2,0,0]),part('box',[0,1.55,0],[.25,2.3,.25],2),part('sphere',[-.85,2.5,0],[.42,.42,.42],3),part('sphere',[.85,2.5,0],[.42,.42,.42],3)] },
  'chinese-career-city': { parts: [part('box',[0,.55,0],[2.5,.3,1.5],0),part('box',[-.65,1.55,0],[.85,2.0,.8],1),part('cylinder',[.65,1.5,0],[.48,2.0,.48],2),part('cone',[.65,2.85,0],[.6,.7,.6],3)] },
  'chinese-wulin-wisdom': { parts: [part('cylinder',[0,.5,0],[2.0,.32,1.6],0),part('torus',[0,1.55,0],[1.0,1.0,.18],1,[Math.PI/2,0,0]),part('cone',[-.65,2.1,0],[.38,1.4,.38],2),part('cone',[.65,2.1,0],[.38,1.4,.38],2),part('octahedron',[0,3.0,0],[.6,.6,.6],3),part('icosahedron',[0,3.8,0],[.28,.28,.28],1)] },
  'english-y-phonics': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('torus',[-.5,1.8,0],[.58,.58,.2],1,[Math.PI/2,0,0]),part('torus',[.5,1.8,0],[.58,.58,.2],2,[Math.PI/2,0,0]),part('box',[0,2.65,0],[.22,1.2,.22],3,[0,0,-.3])] },
  'english-oi-phonics': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('torus',[0,1.7,0],[1.0,.32,.2],1,[0,0,0]),part('torus',[0,1.7,0],[.7,.22,.2],2,[0,0,0]),part('sphere',[0,2.65,0],[.4,.4,.4],3)] },
  'english-ou-phonics': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('cone',[0,2.0,0],[.8,2.0,.8],1),part('torus',[0,1.4,0],[1.05,1.05,.14],2,[Math.PI/2,0,0]),part('cone',[0,3.1,0],[.36,.8,.36],3)] },
  'english-healthy-market': { parts: [part('box',[0,.5,0],[2.5,.3,1.5],0),part('box',[0,1.6,0],[2.1,1.7,.22],1),part('cone',[0,2.85,0],[1.45,.7,1.0],2),part('sphere',[-.65,1.25,.3],[.42,.42,.42],3),part('sphere',[.65,1.25,.3],[.42,.42,.42],3)] },
  'english-egg-farm': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('sphere',[0,1.8,0],[.75,1.05,.62],1),part('torus',[0,1.0,0],[.95,.95,.2],2,[Math.PI/2,0,0]),part('cone',[0,2.9,0],[.34,.8,.34],3)] },
  'english-breakfast-town': { parts: [part('box',[0,.5,0],[2.4,.3,1.4],0),part('box',[0,1.4,0],[1.8,1.25,1.1],1),part('cylinder',[0,2.15,0],[.9,.2,.9],2),part('torus',[0,2.65,0],[.72,.72,.2],3,[Math.PI/2,0,0])] },
  'english-review-airport': { parts: [part('box',[0,.5,0],[2.8,.3,1.5],0),part('box',[0,1.2,0],[2.0,1.2,.4],1),part('cone',[0,2.2,0],[.42,1.5,.42],2,[0,0,Math.PI/2]),part('torus',[0,2.4,0],[.85,.85,.16],3,[Math.PI/2,0,0])] },
  'math-sum-balance': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('cylinder',[0,1.7,0],[.18,2.2,.18],1),part('box',[0,2.85,0],[2.5,.18,.2],2),part('torus',[-.85,2.2,0],[.52,.52,.12],3,[Math.PI/2,0,0]),part('torus',[.85,2.2,0],[.52,.52,.12],3,[Math.PI/2,0,0])] },
  'math-difference-canyon': { parts: [part('box',[0,.5,0],[2.2,.3,1.5],0),part('octahedron',[-.75,1.75,0],[.85,1.6,.75],1),part('octahedron',[.75,1.75,0],[.85,1.6,.75],2),part('torus',[0,2.4,0],[.72,.72,.16],3,[Math.PI/2,0,0])] },
  'math-pi-observatory': { parts: [part('cylinder',[0,.5,0],[2.0,.3,1.6],0),part('sphere',[0,1.8,0],[1.0,.75,1.0],1),part('torus',[0,1.8,0],[1.4,1.4,.12],2,[Math.PI/2,0,0]),part('torus',[0,1.8,0],[1.7,1.7,.1],3,[.4,0,0])] },
  'math-circumference-wheel': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('torus',[0,1.9,0],[1.3,1.3,.2],1,[Math.PI/2,0,0]),part('cylinder',[0,1.9,0],[.2,2.5,.2],2),part('box',[0,1.9,0],[2.5,.14,.18],3)] },
  'math-sector-arc': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('cone',[0,1.75,0],[1.4,1.5,1.4],1),part('torus',[0,2.3,0],[1.2,1.2,.16],2,[Math.PI/2,0,0]),part('sphere',[0,2.75,0],[.35,.35,.35],3)] },
  'math-circle-application': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('torus',[0,2.0,0],[1.35,1.35,.18],1,[Math.PI/2,0,0]),part('dodecahedron',[0,2.0,0],[.55,.55,.55],2),part('sphere',[0,3.45,0],[.38,.38,.38],3)] },
  'math-enlarge-shrink': { parts: [part('box',[0,.5,0],[2.1,.3,1.5],0),part('box',[-.65,1.35,0],[.75,.75,.75],1),part('box',[.65,2.1,0],[1.3,1.3,1.3],2),part('octahedron',[0,3.05,0],[.72,.72,.72],3)] },
  'math-drawing-grid': { parts: [part('box',[0,.5,0],[2.2,.3,1.6],0),part('box',[0,1.8,0],[2.2,2.2,.16],1),part('torus',[0,1.8,.12],[.85,.85,.12],2,[Math.PI/2,0,0]),part('box',[0,1.8,.12],[2.2,.12,.08],3)] },
  'math-scale-map': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('icosahedron',[0,1.8,0],[1.0,1.0,1.0],1),part('torus',[0,1.8,0],[1.45,1.45,.12],2,[Math.PI/2,0,0]),part('cone',[0,3.0,0],[.4,.9,.4],3)] },
  'math-interval-bridge': { parts: [part('box',[0,.5,0],[2.8,.3,1.4],0),part('cylinder',[-.9,1.3,0],[.18,1.7,.18],1),part('cylinder',[0,1.3,0],[.18,1.7,.18],2),part('cylinder',[.9,1.3,0],[.18,1.7,.18],3),part('torus',[0,2.35,0],[1.2,.22,.16],1)] },
  'math-number-pattern': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('octahedron',[0,1.6,0],[.75,.75,.75],1),part('dodecahedron',[0,2.65,0],[.65,.65,.65],2),part('icosahedron',[0,3.55,0],[.48,.48,.48],3)] },
  'math-combination-garden': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('cylinder',[0,1.35,0],[.2,1.6,.2],1),part('cylinder',[-.75,2.05,0],[.16,1.5,.16],2,[0,0,-.65]),part('cylinder',[.75,2.05,0],[.16,1.5,.16],3,[0,0,.65]),part('sphere',[-1.1,2.85,0],[.4,.4,.4],2),part('sphere',[1.1,2.85,0],[.4,.4,.4],3)] },
  'math-sum-difference-lab': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('torus',[0,1.75,0],[1.05,1.05,.2],1,[Math.PI/2,0,0]),part('torus',[0,1.75,0],[.62,.62,.2],2,[Math.PI/2,0,0]),part('octahedron',[0,2.9,0],[.55,.75,.55],3)] },
  'social-digital-city': { parts: [part('box',[0,.5,0],[2.5,.3,1.5],0),part('box',[-.75,1.7,0],[.75,2.4,.75],1),part('cylinder',[.2,1.35,0],[.4,1.7,.4],2),part('octahedron',[.95,2.0,0],[.65,1.0,.65],3)] },
  'social-green-energy': { parts: [part('cylinder',[0,.5,0],[1.8,.3,1.5],0),part('cylinder',[0,1.8,0],[.18,2.8,.18],1),part('box',[0,3.25,0],[.18,2.1,.12],2,[0,0,0]),part('box',[0,3.25,0],[2.1,.18,.12],3)] },
  'social-biotech-garden': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('torus',[0,1.5,0],[.62,.62,.14],1,[Math.PI/2,0,0]),part('torus',[0,2.3,0],[.62,.62,.14],2,[Math.PI/2,0,0]),part('cylinder',[0,1.9,0],[.14,2.0,.14],3),part('sphere',[0,3.25,0],[.48,.48,.48],1)] },
  'social-law-courthouse': { parts: [part('box',[0,.5,0],[2.5,.3,1.6],0),part('cylinder',[-.85,1.5,0],[.2,2.0,.2],1),part('cylinder',[0,1.5,0],[.2,2.0,.2],2),part('cylinder',[.85,1.5,0],[.2,2.0,.2],1),part('cone',[0,2.85,0],[1.55,.7,1.0],3)] },
  'social-democracy-square': { parts: [part('cylinder',[0,.5,0],[2.0,.3,1.6],0),part('cylinder',[0,1.25,0],[.5,1.2,.5],1),part('torus',[0,2.0,0],[1.25,1.25,.18],2,[Math.PI/2,0,0]),part('sphere',[0,2.0,0],[.45,.45,.45],3)] },
  'social-debate-arena': { parts: [part('cylinder',[0,.5,0],[2.1,.3,1.7],0),part('box',[-.85,1.3,0],[.72,1.6,.72],1),part('box',[.85,1.3,0],[.72,1.6,.72],2),part('torus',[0,2.3,0],[1.15,1.15,.18],3,[Math.PI/2,0,0]),part('octahedron',[0,3.1,0],[.5,.5,.5],3)] },
  'science-animal-motion': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('cone',[-.7,1.75,0],[.7,1.5,.7],1),part('cone',[.7,1.75,0],[.7,1.5,.7],2),part('sphere',[0,2.65,0],[.55,.55,.55],3)] },
  'science-animal-breath': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('cylinder',[0,2.25,0],[.16,2.5,.16],1),part('sphere',[-.7,1.7,0],[.7,.9,.55],2),part('sphere',[.7,1.7,0],[.7,.9,.55],3)] },
  'science-ecosystem-life': { parts: [part('cylinder',[0,.5,0],[2.0,.3,1.6],0),part('sphere',[0,1.8,0],[1.25,1.25,1.25],1),part('cone',[-.65,2.1,0],[.35,1.5,.35],2),part('cone',[.65,2.1,0],[.35,1.5,.35],3)] },
  'science-compass-magnetic': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('cylinder',[0,1.2,0],[.18,1.2,.18],1),part('cone',[0,2.25,0],[.38,1.4,.38],2),part('cone',[0,.95,0],[.38,1.0,.38],3,[Math.PI,0,0]),part('torus',[0,1.3,0],[1.15,1.15,.12],1,[Math.PI/2,0,0])] },
  'science-electromagnet': { parts: [part('cylinder',[0,.5,0],[1.9,.3,1.5],0),part('cylinder',[0,1.8,0],[.62,1.7,.62],1),part('torus',[0,1.15,0],[.9,.9,.16],2,[Math.PI/2,0,0]),part('torus',[0,1.75,0],[.9,.9,.16],3,[Math.PI/2,0,0]),part('torus',[0,2.35,0],[.9,.9,.16],2,[Math.PI/2,0,0])] },
  'science-magnetic-life': { parts: [part('box',[0,.5,0],[2.5,.3,1.5],0),part('box',[0,1.3,0],[2.0,.75,1.0],1),part('torus',[-.85,1.9,0],[.62,.62,.15],2,[Math.PI/2,0,0]),part('torus',[.85,1.9,0],[.62,.62,.15],3,[Math.PI/2,0,0]),part('cone',[0,2.45,0],[.36,.85,.36],3,[0,0,Math.PI/2])] },
  'boss-chinese-ink-dragon': { parts: [part('cylinder',[0,.5,0],[2.2,.35,1.8],0),part('torus',[0,1.8,0],[1.25,1.25,.24],1,[Math.PI/2,0,0]),part('cone',[-.9,2.6,0],[.42,1.2,.42],2,[0,0,-.7]),part('cone',[.9,2.6,0],[.42,1.2,.42],2,[0,0,.7]),part('dodecahedron',[0,3.3,0],[.7,.7,.7],3)] },
  'boss-english-treasure-ship': { parts: [part('cylinder',[0,.5,0],[2.2,.35,1.8],0),part('box',[0,1.1,0],[2.8,.5,1.1],1),part('cone',[0,2.25,0],[1.3,1.5,.35],2,[0,0,Math.PI/2]),part('cylinder',[0,2.3,0],[.16,2.8,.16],3),part('sphere',[0,3.5,0],[.45,.45,.45],3)] },
  'boss-math-geometry-core': { parts: [part('cylinder',[0,.5,0],[2.2,.35,1.8],0),part('icosahedron',[0,1.9,0],[1.3,1.3,1.3],1),part('torus',[0,1.9,0],[1.7,1.7,.16],2,[Math.PI/2,0,0]),part('torus',[0,1.9,0],[2.0,2.0,.12],3,[.8,0,0]),part('octahedron',[0,3.45,0],[.55,.55,.55],3)] },
  'boss-social-justice-titan': { parts: [part('cylinder',[0,.5,0],[2.2,.35,1.8],0),part('cylinder',[0,1.7,0],[.22,2.5,.22],1),part('box',[0,3.0,0],[2.7,.2,.2],2),part('torus',[-.95,2.3,0],[.58,.58,.12],3,[Math.PI/2,0,0]),part('torus',[.95,2.3,0],[.58,.58,.12],3,[Math.PI/2,0,0]),part('octahedron',[0,3.7,0],[.4,.4,.4],1)] },
  'boss-science-magnetic-reactor': { parts: [part('cylinder',[0,.5,0],[2.2,.35,1.8],0),part('cylinder',[0,1.9,0],[.95,2.0,.95],1),part('torus',[0,1.25,0],[1.3,1.3,.2],2,[Math.PI/2,0,0]),part('torus',[0,2.1,0],[1.3,1.3,.2],3,[Math.PI/2,0,0]),part('octahedron',[0,3.35,0],[.65,.65,.65],2)] },
};

const GEOMETRY: Record<ShapeKind, React.ReactNode> = {
  box: <boxGeometry args={[1, 1, 1]} />,
  sphere: <sphereGeometry args={[0.5, 20, 16]} />,
  cone: <coneGeometry args={[0.5, 1, 12]} />,
  cylinder: <cylinderGeometry args={[0.5, 0.5, 1, 16]} />,
  torus: <torusGeometry args={[0.5, 0.12, 12, 24]} />,
  octahedron: <octahedronGeometry args={[0.65, 0]} />,
  icosahedron: <icosahedronGeometry args={[0.6, 1]} />,
  dodecahedron: <dodecahedronGeometry args={[0.6, 0]} />,
  torusKnot: <torusKnotGeometry args={[0.42, 0.13, 72, 10]} />,
  capsule: <capsuleGeometry args={[0.28, 0.8, 6, 12]} />,
  tetrahedron: <tetrahedronGeometry args={[0.65, 0]} />,
  ring: <ringGeometry args={[0.35, 0.5, 28]} />,
};

const ScenePart: React.FC<{ item: LandmarkPart; palette: EggyPalette }> = ({ item, palette }) => {
  const colors = [palette.floorAlt, palette.trimNeon, palette.accent, '#FFFFFF'];
  return (
    <mesh position={item.position} scale={item.scale} rotation={item.rotation} castShadow receiveShadow>
      {GEOMETRY[item.shape]}
      <meshStandardMaterial color={colors[item.color] || colors[0]} roughness={0.36} metalness={item.shape === 'torus' || item.shape === 'icosahedron' ? 0.18 : 0.04} emissive={colors[item.color] || colors[0]} emissiveIntensity={0.08} />
    </mesh>
  );
};

export const EggyWorldCore3D: React.FC<{ sceneId: string; palette: EggyPalette; position?: [number, number, number]; scale?: number }> = ({ sceneId, palette, position = [0, 0, -0.5], scale = 0.72 }) => {
  const recipe = useMemo(() => R[sceneId] || R['chinese-fire-companion'], [sceneId]);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[1.85, 2.08, 0.32, 32]} />
        <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.38, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.7, 0.2, 32]} />
        <meshStandardMaterial color={palette.floorMain} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.56, 0.09, 10, 36]} />
        <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.48} metalness={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((ci) => {
        const a = (ci / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={`core_gem_${ci}`} position={[Math.cos(a) * 1.78, 0.56, Math.sin(a) * 1.78]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.7} />
          </mesh>
        );
      })}
      {recipe.parts.map((item, index) => <ScenePart key={`${sceneId}-core-${index}`} item={item} palette={palette} />)}
    </group>
  );
};

const SceneLandmark: React.FC<{ sceneId: string; palette: EggyPalette; position: [number, number, number]; scale?: number; mirrored?: boolean }> = ({ sceneId, palette, position, scale = 1, mirrored = false }) => {
  const recipe = useMemo(() => R[sceneId] || R['chinese-fire-companion'], [sceneId]);
  return (
    <group position={position} rotation={[0, mirrored ? Math.PI : 0, 0]} scale={scale}>
      <mesh position={[0, -0.78, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.02, 1.56, 12]} />
        <meshStandardMaterial color="#64748B" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <cylinderGeometry args={[1.85, 2.05, 0.36, 28]} />
        <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <cylinderGeometry args={[1.55, 1.7, 0.2, 28]} />
        <meshStandardMaterial color={palette.floorMain} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.52, 0.085, 10, 32]} />
        <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.55} />
      </mesh>
      {recipe.parts.map((item, index) => <ScenePart key={`${sceneId}-${index}`} item={item} palette={palette} />)}
    </group>
  );
};


/** 五科關卡沿線的環境建築群：每一科使用不同的輪廓語彙，避免同一座地標沿路複製。 */
const WorldBiomeBackdrop: React.FC<{ sceneId: string; palette: EggyPalette; minZ: number; spanLength: number; isArena: boolean }> = ({ sceneId, palette, minZ, spanLength, isArena }) => {
  const subject = sceneId.includes('chinese') ? 'chinese'
    : sceneId.includes('english') ? 'english'
      : sceneId.includes('math') ? 'math'
        : sceneId.includes('social') ? 'social' : 'science';
  // 背景建築只作遠景輪廓：限制為 1～3 組，保留賽道兩側留白。
  const rows = isArena ? 1 : Math.max(2, Math.min(3, Math.ceil(spanLength / 38)));
  return (
    <group>
      {Array.from({ length: rows }, (_, index) => {
        const endZ = minZ - 10;
        const z = isArena ? -0.5 : -10 + index * ((endZ + 10) / Math.max(1, rows - 1));
        const side = index % 2 === 0 ? -1 : 1;
        const x = side * (isArena ? 18.2 : 13.4);
        const flip = index % 2 === 1;
        return (
          <group key={`${subject}-biome-${index}`} position={[x, 0, z]} rotation={[0, flip ? Math.PI : 0, 0]} scale={isArena ? 0.82 : 0.78}>
            {!isArena && (
              <group>
                <mesh position={[0, 0.04, 0]} receiveShadow><cylinderGeometry args={[2.05, 1.85, 0.24, 14]} /><meshStandardMaterial color={palette.floorMain} roughness={0.62} /></mesh>
                <mesh position={[0, -0.68, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[1.82, 1.2, 10]} /><meshStandardMaterial color="#73667A" roughness={0.88} /></mesh>
              </group>
            )}
            {subject === 'chinese' && (flip ? (
              <group>
                <mesh position={[0, 1.55, 0]} castShadow><boxGeometry args={[2.4, 3.1, 0.85]} /><meshStandardMaterial color="#8E563D" roughness={0.78} /></mesh>
                {[0.55, 1.45, 2.35].map((y, i) => <mesh key={y} position={[0, y, 0.49]}><boxGeometry args={[1.95, 0.52, 0.16]} /><meshStandardMaterial color={i % 2 ? palette.accent : palette.accent} /></mesh>)}
                <mesh position={[0, 3.45, 0]}><torusGeometry args={[0.7, 0.12, 8, 24]} /><meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.4} /></mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.24, 0]} castShadow><boxGeometry args={[1.65, 0.42, 1.65]} /><meshStandardMaterial color="#8E563D" roughness={0.72} /></mesh>
                {[0, 1, 2].map((level) => <group key={level} position={[0, 0.42 + level * 0.96, 0]}>
                  <mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[1.25 - level * 0.2, 0.72, 1.25 - level * 0.2]} /><meshStandardMaterial color={level % 2 ? '#A95763' : '#C87972'} roughness={0.62} /></mesh>
                  <mesh position={[0, 0.82, 0]}><coneGeometry args={[1.08 - level * 0.16, 0.55, 4]} /><meshStandardMaterial color={palette.accent} /></mesh>
                </group>)}
              </group>
            ))}
            {subject === 'english' && (flip ? (
              <group>
                <mesh position={[0, 0.35, 0]} castShadow><cylinderGeometry args={[1.45, 1.6, 0.5, 16]} /><meshStandardMaterial color="#E2D3B8" roughness={0.65} /></mesh>
                <mesh position={[0, 2.5, 0]} castShadow><sphereGeometry args={[1.05, 20, 16]} /><meshStandardMaterial color="#F7D58A" roughness={0.62} /></mesh>
                <mesh position={[0, 1.05, 0]} castShadow><boxGeometry args={[2.4, 1.0, 1.0]} /><meshStandardMaterial color="#4F9BDB" /></mesh>
                <mesh position={[1.28, 1.0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.48, 0.85, 12]} /><meshStandardMaterial color={palette.accent} /></mesh>
                <mesh position={[0, 3.65, 0]}><torusGeometry args={[0.66, 0.08, 8, 24]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 1.8, 0]} castShadow><cylinderGeometry args={[0.68, 0.92, 3.6, 12]} /><meshStandardMaterial color="#F6F0DB" /></mesh>
                <mesh position={[0, 3.75, 0]}><cylinderGeometry args={[0.82, 0.82, 0.5, 12]} /><meshStandardMaterial color={palette.accent} /></mesh>
                <mesh position={[0, 4.25, 0]}><coneGeometry args={[0.94, 0.9, 12]} /><meshStandardMaterial color={palette.trimNeon} /></mesh>
              </group>
            ))}
            {subject === 'math' && (flip ? (
              <group>
                <mesh position={[0, 2.1, 0]} castShadow><icosahedronGeometry args={[1.22, 1]} /><meshStandardMaterial color={palette.accent} roughness={0.28} metalness={0.2} /></mesh>
                <mesh position={[0, 2.1, 0]} rotation={[Math.PI / 2.6, 0, 0]}><torusGeometry args={[1.68, 0.09, 8, 32]} /><meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.45} /></mesh>
                <mesh position={[0, 2.1, 0]} rotation={[0, 0.5, Math.PI / 2.2]}><torusGeometry args={[1.4, 0.07, 8, 32]} /><meshStandardMaterial color={palette.accent} /></mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.34, 0]} castShadow><boxGeometry args={[2.35, 0.44, 1.1]} /><meshStandardMaterial color="#334155" roughness={0.45} /></mesh>
                {[-0.82, 0, 0.82].map((dx, i) => <mesh key={dx} position={[dx, 1.2 + i * 0.42, 0]} rotation={[0.2 * i, 0, 0.15 * i]}><octahedronGeometry args={[0.78 - i * 0.1, 0]} /><meshStandardMaterial color={i % 2 ? palette.trimNeon : palette.accent} metalness={0.24} roughness={0.28} /></mesh>)}
              </group>
            ))}
            {subject === 'social' && (flip ? (
              <group>
                <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.18, 0.28, 3.4, 12]} /><meshStandardMaterial color="#E7E1CE" /></mesh>
                <group position={[0, 3.15, 0]} rotation={[0, 0, 0.35]}>
                  <mesh position={[0, 0, 0]}><boxGeometry args={[0.18, 1.7, 0.16]} /><meshStandardMaterial color={palette.accent} /></mesh>
                  <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.18, 1.7, 0.16]} /><meshStandardMaterial color={palette.accent} /></mesh>
                </group>
                <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.68, 0.8, 0.34, 12]} /><meshStandardMaterial color="#B9AE91" /></mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 1.8, 0]} castShadow><boxGeometry args={[2.7, 3.5, 1.0]} /><meshStandardMaterial color="#E5E0CC" /></mesh>
                {[-0.88, 0, 0.88].map((dx) => <mesh key={dx} position={[dx, 1.8, 0.58]}><cylinderGeometry args={[0.13, 0.16, 3.25, 10]} /><meshStandardMaterial color="#F8F1DF" /></mesh>)}
                <mesh position={[0, 3.75, 0]}><coneGeometry args={[1.85, 0.72, 4]} /><meshStandardMaterial color={palette.accent} /></mesh>
              </group>
            ))}
            {subject === 'science' && (flip ? (
              <group>
                <mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.36, 0.42, 3.4, 16]} /><meshStandardMaterial color="#778DA3" metalness={0.42} roughness={0.32} /></mesh>
                {[0.6, 1.35, 2.1, 2.85].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, i * 0.18, 0]}><torusGeometry args={[0.88, 0.13, 10, 28]} /><meshStandardMaterial color={i % 2 ? palette.accent : palette.trimNeon} emissive={i % 2 ? palette.accent : palette.trimNeon} emissiveIntensity={0.34} /></mesh>)}
              </group>
            ) : (
              <group>
                <mesh position={[0, 1.9, 0]}><cylinderGeometry args={[0.15, 0.15, 3.8, 12]} /><meshStandardMaterial color="#D8E5F0" /></mesh>
                <mesh position={[0, 2.35, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.42, 1.45, 8]} /><meshStandardMaterial color="#E74B58" emissive="#B52337" emissiveIntensity={0.24} /></mesh>
                <mesh position={[0, 2.35, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.42, 1.45, 8]} /><meshStandardMaterial color="#3E87D8" emissive="#2168B7" emissiveIntensity={0.24} /></mesh>
                <mesh position={[0, 2.35, 0]}><torusGeometry args={[1.1, 0.065, 8, 28]} /><meshStandardMaterial color={palette.trimNeon} /></mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** 道路兩側的固定主題景觀：以等距左右成組方式配置，中央路線完全留白。 */
const ScenicEdgeProps: React.FC<{ sceneId: string; palette: EggyPalette; minZ: number; spanLength: number; isArena: boolean }> = ({ sceneId, palette, spanLength, isArena }) => {
  const subject = sceneId.includes('chinese') ? 'chinese' : sceneId.includes('english') ? 'english' : sceneId.includes('math') ? 'math' : sceneId.includes('social') ? 'social' : 'science';
  // 中短路線配置 2 組、長路線配置 3 組，均勻分布到起點至終點，避免路邊布景過密。
  const rows = isArena ? 2 : Math.max(2, Math.min(3, Math.ceil(spanLength / 48)));
  const gap = isArena ? 7.2 : Math.max(8, (spanLength - 7) / Math.max(1, rows - 1));
  return <group>
    {Array.from({ length: rows }, (_, index) => [-1, 1].map((side) => {
      const z = isArena ? (index === 0 ? -7.2 : 7.2) : -3.5 - index * gap;
      const x = side * (isArena ? 8.9 : 7.35);
      const variant = (index + (side < 0 ? 0 : 1)) % 3;
      return <group key={`${subject}-edge-${index}-${side}`} position={[x, 0, z]}>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.05, 18]} /><meshStandardMaterial color={palette.floorAlt} roughness={0.86} /></mesh>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.88, 0.98, 0.16, 18]} /><meshStandardMaterial color={palette.trimNeon} roughness={0.66} /></mesh>
        {subject === 'chinese' ? <>
          <mesh position={[0, 0.95, 0]} castShadow><cylinderGeometry args={[0.12, 0.19, 1.45, 9]} /><meshStandardMaterial color="#8B5A3C" /></mesh>
          <mesh position={[0, 1.85, 0]} castShadow><sphereGeometry args={[0.78, 14, 12]} /><meshStandardMaterial color={variant === 0 ? '#78A96A' : '#5D9465'} roughness={0.84} /></mesh>
          <mesh position={[0.38, 1.45, 0.38]}><sphereGeometry args={[0.2, 10, 10]} /><meshStandardMaterial color="#F3C7C5" /></mesh>
        </> : subject === 'english' ? <>
          <mesh position={[0, 0.88, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1.25, 10]} /><meshStandardMaterial color="#E9D6AE" /></mesh>
          <mesh position={[0, 1.68, 0]} castShadow><sphereGeometry args={[0.66, 16, 14]} /><meshStandardMaterial color={variant === 0 ? '#F49AB5' : '#F7D58A'} roughness={0.8} /></mesh>
          <mesh position={[0, 2.34, 0]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#FFF3D8" /></mesh>
        </> : subject === 'math' ? <>
          <mesh position={[0, 0.84, 0]} castShadow><octahedronGeometry args={[0.76, 0]} /><meshStandardMaterial color={variant === 0 ? '#78D5F3' : '#A58BEF'} roughness={0.38} metalness={0.18} /></mesh>
          <mesh position={[0, 1.42, 0]} rotation={[Math.PI / 2, 0.35, 0]}><torusGeometry args={[0.72, 0.07, 8, 24]} /><meshStandardMaterial color={palette.accent} metalness={0.25} /></mesh>
        </> : subject === 'social' ? <>
          <mesh position={[0, 0.78, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, 1.1, 10]} /><meshStandardMaterial color="#9A704A" /></mesh>
          <mesh position={[0, 1.62, 0]} castShadow><sphereGeometry args={[0.68, 14, 12]} /><meshStandardMaterial color={variant === 0 ? '#5FAE82' : '#84BA77'} roughness={0.9} /></mesh>
          <mesh position={[0, 0.45, 0.67]}><boxGeometry args={[0.9, 0.12, 0.16]} /><meshStandardMaterial color="#D4A66D" /></mesh>
        </> : <>
          <mesh position={[0, 0.86, 0]} castShadow><cylinderGeometry args={[0.18, 0.62, 1.45, 8]} /><meshStandardMaterial color={variant === 0 ? '#4AA9A0' : '#5A9BAF'} roughness={0.72} /></mesh>
          <mesh position={[0, 1.62, 0]} castShadow><icosahedronGeometry args={[0.56, 1]} /><meshStandardMaterial color="#7DD6C4" roughness={0.4} /></mesh>
          <mesh position={[0, 2.22, 0]}><sphereGeometry args={[0.14, 10, 10]} /><meshStandardMaterial color={palette.accent} /></mesh>
        </>}
        <mesh position={[side * -0.45, 0.38, 0.35]}><cylinderGeometry args={[0.07, 0.09, 0.44, 8]} /><meshStandardMaterial color={palette.trimNeon} /></mesh>
        <mesh position={[side * -0.45, 0.66, 0.35]}><octahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.65} /></mesh>
      </group>;
    }))}
  </group>;
};


/** 遠景地貌底層：用柔和頂點漸層取代單一色塊背景，並放在賽道下方避免干擾碰撞。 */
const ScenicWorldGround: React.FC<{ palette: EggyPalette; minZ: number; spanLength: number }> = ({ palette, minZ, spanLength }) => {
  const geometry = useMemo(() => {
    const width = 150;
    const depth = Math.max(100, spanLength + 64);
    const geo = new THREE.PlaneGeometry(width, depth, 44, 34);
    const positions = geo.attributes.position;
    const colors: number[] = [];
    const near = new THREE.Color(palette.floorMain);
    const far = new THREE.Color(palette.floorAlt);
    const accent = new THREE.Color(palette.accent);
    const temp = new THREE.Color();
    for (let i = 0; i < positions.count; i += 1) {
      const u = (positions.getX(i) + width / 2) / width;
      const v = (positions.getY(i) + depth / 2) / depth;
      const blend = THREE.MathUtils.clamp(0.12 + u * 0.28 + v * 0.6, 0, 1);
      temp.copy(near).lerp(far, blend);
      const accentWeight = Math.max(0, 1 - Math.abs(v - 0.52) * 3.4) * 0.075;
      temp.lerp(accent, accentWeight);
      colors.push(temp.r, temp.g, temp.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [palette.floorMain, palette.floorAlt, palette.accent, spanLength]);
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.8, minZ / 2 + 2]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.96} metalness={0.01} />
    </mesh>
  );
};

/** 天空球以頂點漸層呈現柔和天際，不再使用單一純色背景。 */
const SkyGradientDome: React.FC<{ palette: EggyPalette; spanLength: number }> = ({ palette, spanLength }) => {
  const geometry = useMemo(() => {
    const radius = Math.max(148, spanLength + 48);
    const geo = new THREE.SphereGeometry(radius, 56, 36);
    const positions = geo.attributes.position;
    const colors: number[] = [];
    const horizon = new THREE.Color(palette.fogColor);
    const middle = new THREE.Color(palette.skyBg);
    const zenith = new THREE.Color(palette.skyBg).multiplyScalar(0.72);
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i += 1) {
      const height = THREE.MathUtils.clamp((positions.getY(i) / radius + 1) * 0.5, 0, 1);
      if (height < 0.48) {
        const t = THREE.MathUtils.smoothstep(height, 0.02, 0.48);
        color.copy(horizon).lerp(middle, t);
      } else {
        const t = THREE.MathUtils.smoothstep(height, 0.48, 1);
        color.copy(middle).lerp(zenith, t);
      }
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geo;
  }, [palette.skyBg, palette.fogColor, spanLength]);

  return (
    <mesh geometry={geometry} renderOrder={-1000}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
};

/** 靜態雲朵與低矮浮丘，只做遠景層次，不使用閃爍、呼吸或隨機擺動動畫。 */
const ScenicHorizon: React.FC<{ palette: EggyPalette; minZ: number; spanLength: number }> = ({ palette, minZ, spanLength }) => {
  const rows = Math.max(3, Math.min(7, Math.ceil(spanLength / 22)));
  return (
    <group>
      {Array.from({ length: rows }, (_, index) => {
        const z = 5 - index * Math.max(12, spanLength / rows);
        const side = index % 2 === 0 ? -1 : 1;
        return (
          <group key={`horizon-${index}`}>
            <group position={[side * 17.5, -2.6, z]}>
              <mesh position={[0, 0.35, 0]} scale={[3.8, 1.25, 2.6]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color={palette.floorAlt} roughness={0.9} /></mesh>
              <mesh position={[side * 1.65, 1.0, -0.25]} scale={[1.7, 1.2, 1.5]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={palette.floorMain} roughness={0.92} /></mesh>
            </group>
            <group position={[-side * 19.5, 6.2 + (index % 2) * 1.1, z - 5]}>
              {[-1.0, 0, 1.05].map((x, cloudIndex) => (
                <mesh key={`cloud-${index}-${cloudIndex}`} position={[x, cloudIndex === 1 ? 0.24 : 0, 0]} scale={[1.45, 0.72, 0.9]}>
                  <sphereGeometry args={[1, 16, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={1} transparent opacity={0.82} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
      <group position={[0, -4.6, minZ - 10]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[7.5, 7.8, 48]} /><meshStandardMaterial color={palette.trimNeon} roughness={0.65} /></mesh>
      </group>
    </group>
  );
};

/** 魔王關外圍浮空象牙白金水晶方尖碑群（避開後方 +Z 鏡頭視角走廊，確保入場視野 100% 暢通） */
const BossArenaSkyBackdrop: React.FC<{ palette: EggyPalette }> = ({ palette }) => (
  <group position={[0, 0, -0.5]}>
    {[-155, -115, -65, -25, 22, 158].map((deg, idx) => {
      const angle = (deg * Math.PI) / 180;
      const radius = 27.5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 3.2 + (idx % 2) * 1.4;
      return (
        <group key={`boss_monolith_${idx}`} position={[x, y, z]} rotation={[0, -angle, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.75, 1.15, 5.2, 6]} />
            <meshStandardMaterial color="#F5F3FF" roughness={0.32} metalness={0.18} />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <coneGeometry args={[0.85, 1.5, 6]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.68} roughness={0.22} />
          </mesh>
          <mesh position={[0, -3.1, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.15, 1.4, 6]} />
            <meshStandardMaterial color="#7C6CE8" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.55, 0.1, 10, 28]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.accent} emissiveIntensity={0.68} />
          </mesh>
          <mesh position={[0, 4.45, 0]}>
            <octahedronGeometry args={[0.58, 0]} />
            <meshStandardMaterial color="#FEF08A" emissive={palette.accent} emissiveIntensity={0.85} />
          </mesh>
        </group>
      );
    })}
  </group>
);

export const EggyWorldScenery3D: React.FC<{
  sceneId: string;
  decorTheme?: EggyDecorTheme;
  palette: EggyPalette;
  minZ: number;
  spanLength: number;
  isArena?: boolean;
  isBoss?: boolean;
  arenaRadius?: number;
  lowQuality?: boolean;
}> = ({ sceneId, decorTheme, palette, minZ, spanLength, isArena = false, isBoss = false, arenaRadius = 13.5, lowQuality = false }) => (
  <group>
    <SkyGradientDome palette={palette} spanLength={spanLength} />
    <ScenicWorldGround palette={palette} minZ={minZ} spanLength={spanLength} />
    <UnderStageAnimations3D
      sceneId={sceneId}
      decorTheme={decorTheme}
      minZ={minZ}
      spanLength={spanLength}
      isArena={isArena}
      isBoss={isBoss}
      arenaRadius={arenaRadius}
      lowQuality={lowQuality}
    />
    <ScenicHorizon palette={palette} minZ={minZ} spanLength={spanLength} />
    <WorldBiomeBackdrop sceneId={sceneId} palette={palette} minZ={minZ} spanLength={spanLength} isArena={isArena} />
    {/* 一般關卡交由模式主題布景負責道路兩側，避免兩套裝飾重疊；魔王競技場保留科目側景與浮空黑曜方尖碑。 */}
    {isArena && <ScenicEdgeProps sceneId={sceneId} palette={palette} minZ={minZ} spanLength={spanLength} isArena={isArena} />}
    {isArena && <BossArenaSkyBackdrop palette={palette} />}
    {!isArena && <SceneLandmark sceneId={sceneId} palette={palette} position={[0, -0.34, minZ - 16]} scale={0.92} />}
  </group>
);
