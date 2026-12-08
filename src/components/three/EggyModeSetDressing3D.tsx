import React from 'react';
import type { EggyModeVariant, EggyPalette } from '../../data/eggyStageMatrix';

interface Props {
  mode: EggyModeVariant;
  palette: EggyPalette;
  minZ: number;
  span: number;
}

const SoftPillar: React.FC<{ x: number; z: number; color: string; height?: number; width?: number }> = ({ x, z, color, height = 2.7, width = 0.72 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.18, 0]} castShadow receiveShadow><cylinderGeometry args={[width * 0.76, width, 0.36, 12]} /><meshStandardMaterial color="#F8F1E8" roughness={0.68} /></mesh>
    <mesh position={[0, height / 2 + 0.28, 0]} castShadow><capsuleGeometry args={[width * 0.42, height, 5, 8]} /><meshStandardMaterial color={color} roughness={0.48} /></mesh>
    <mesh position={[0, height + 0.44, 0]} castShadow><sphereGeometry args={[width * 0.78, 16, 12]} /><meshStandardMaterial color="#FFFDF7" roughness={0.42} /></mesh>
  </group>
);

const FloatingIsland: React.FC<{ x: number; z: number; color: string; accent: string }> = ({ x, z, color, accent }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.05, 0]} castShadow receiveShadow><cylinderGeometry args={[1.4, 0.82, 0.75, 7]} /><meshStandardMaterial color={color} roughness={0.82} /></mesh>
    <mesh position={[0, 0.46, 0]} castShadow><cylinderGeometry args={[1.22, 1.22, 0.18, 7]} /><meshStandardMaterial color="#F9F3E6" roughness={0.55} /></mesh>
    <mesh position={[0, 0.9, 0]}><octahedronGeometry args={[0.55, 0]} /><meshStandardMaterial color={accent} roughness={0.36} metalness={0.18} /></mesh>
    <mesh position={[0, 1.45, 0]}><torusGeometry args={[0.72, 0.075, 8, 24]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
  </group>
);

const Tower: React.FC<{ x: number; z: number; palette: EggyPalette; height: number; challenge?: boolean }> = ({ x, z, palette, height, challenge }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[1.05, 1.2, 0.36, 8]} /><meshStandardMaterial color={challenge ? '#51456C' : palette.floorAlt} roughness={0.58} /></mesh>
    <mesh position={[0, height / 2 + 0.3, 0]} castShadow><cylinderGeometry args={[0.72, 0.92, height, 8]} /><meshStandardMaterial color={challenge ? '#5D527E' : palette.floorMain} roughness={0.54} /></mesh>
    <mesh position={[0, height + 0.43, 0]} castShadow><coneGeometry args={[1.08, 0.78, 8]} /><meshStandardMaterial color={challenge ? palette.accent : palette.trimNeon} roughness={0.42} /></mesh>
    <mesh position={[0, height * 0.62, 0.76]}><torusGeometry args={[0.45, 0.075, 8, 20]} /><meshStandardMaterial color={challenge ? '#FFD36E' : palette.accent} /></mesh>
  </group>
);

const Grandstand: React.FC<{ x: number; z: number; palette: EggyPalette }> = ({ x, z, palette }) => (
  <group position={[x, 0, z]}>
    {[0, 1, 2].map((row) => (
      <mesh key={row} position={[0, 0.34 + row * 0.34, -row * 0.28]} castShadow>
        <boxGeometry args={[4.6, 0.34, 0.72]} />
        <meshStandardMaterial color={row % 2 ? palette.trimNeon : palette.floorAlt} roughness={0.58} />
      </mesh>
    ))}
    <mesh position={[0, 1.65, -0.68]}><boxGeometry args={[4.9, 0.16, 0.16]} /><meshStandardMaterial color={palette.accent} /></mesh>
    {[-1.8, -0.9, 0, 0.9, 1.8].map((seat) => (
      <mesh key={seat} position={[seat, 1.07, -0.38]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color="#FFF9E9" /></mesh>
    ))}
  </group>
);

/** 四種模式使用不同的空間語彙與側景配置；裝飾固定、避開跑道，不使用閃爍或脈動動畫。 */
export const EggyModeSetDressing3D: React.FC<Props> = ({ mode, palette, minZ, span }) => {
  const sectionZ = [2.0, -Math.max(10, span * 0.34), -Math.max(20, span * 0.68), minZ - 1.5];

  if (mode === 'basic') {
    return (
      <group>
        {sectionZ.slice(0, 3).map((z, index) => (
          <group key={`basic-fair-${index}`}>
            <SoftPillar x={-8.45} z={z} color={index % 2 ? palette.trimNeon : palette.floorAlt} height={2.1 + index * 0.18} />
            <SoftPillar x={8.45} z={z - 1.8} color={index % 2 ? palette.floorAlt : palette.trimNeon} height={2.1 + index * 0.18} />
            <mesh position={[-8.45, 3.12, z]}><torusGeometry args={[0.42, 0.09, 8, 20]} /><meshStandardMaterial color={palette.accent} /></mesh>
          </group>
        ))}
        <SoftPillar x={-4.55} z={5.8} color={palette.floorAlt} height={3.5} width={0.5} />
        <SoftPillar x={4.55} z={5.8} color={palette.floorAlt} height={3.5} width={0.5} />
      </group>
    );
  }

  if (mode === 'intermediate') {
    return (
      <group>
        {sectionZ.map((z, index) => (
          <group key={`island-zone-${index}`}>
            <FloatingIsland x={-8.55 - (index % 2) * 0.35} z={z} color={palette.floorAlt} accent={palette.trimNeon} />
            <FloatingIsland x={8.55 + (index % 2) * 0.35} z={z - 2.8} color={palette.floorMain} accent={palette.accent} />
            <mesh position={[-8.55, 2.0, z - 1.4]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.0, 0.08, 8, 24, Math.PI]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
          </group>
        ))}
      </group>
    );
  }

  if (mode === 'challenge') {
    return (
      <group>
        {sectionZ.map((z, index) => (
          <group key={`challenge-keep-${index}`}>
            <Tower x={-8.25} z={z} palette={palette} height={5.0 + (index % 2) * 0.7} challenge />
            <Tower x={8.25} z={z - 2.2} palette={palette} height={4.5 + (index % 2) * 0.8} challenge />
            <mesh position={[-8.25, 5.5, z]} rotation={[0, 0, Math.PI / 4]}><octahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color={palette.accent} /></mesh>
          </group>
        ))}
      </group>
    );
  }

  if (mode === 'full') {
    return (
      <group>
        {sectionZ.map((z, index) => (
          <group key={`grand-prix-${index}`}>
            <Grandstand x={-8.55} z={z} palette={palette} />
            <Grandstand x={8.55} z={z - 2.4} palette={palette} />
            <mesh position={[-5.5, 0.16, z - 0.95]}><boxGeometry args={[0.42, 0.32, 0.42]} /><meshStandardMaterial color={index % 2 ? '#FFFFFF' : '#26334D'} /></mesh>
            <mesh position={[5.5, 0.16, z - 0.95]}><boxGeometry args={[0.42, 0.32, 0.42]} /><meshStandardMaterial color={index % 2 ? '#26334D' : '#FFFFFF'} /></mesh>
          </group>
        ))}
        <Tower x={-8.1} z={minZ - 0.8} palette={palette} height={3.4} />
        <Tower x={8.1} z={minZ - 0.8} palette={palette} height={3.4} />
        <mesh position={[0, 3.3, minZ - 1.5]}><torusGeometry args={[2.0, 0.18, 10, 36]} /><meshStandardMaterial color={palette.trimNeon} /></mesh>
      </group>
    );
  }

  return null;
};
