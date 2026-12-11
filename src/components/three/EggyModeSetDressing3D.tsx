import React from 'react';
import type { EggyModeVariant, EggyPalette } from '../../data/eggyStageMatrix';

interface Props {
  mode: EggyModeVariant;
  palette: EggyPalette;
  minZ: number;
  span: number;
}

/** 重繪童話星光燈籠柱（底部搭配浮空石岩底座，不平切懸空） */
const SoftPillar: React.FC<{ x: number; z: number; color: string; height?: number; width?: number }> = ({ x, z, color, height = 2.7, width = 0.72 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, -0.45, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[width * 1.05, 0.78, 8]} />
      <meshStandardMaterial color="#6D5E78" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.18, 0]} castShadow receiveShadow><cylinderGeometry args={[width * 0.82, width * 1.05, 0.36, 14]} /><meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.35} /></mesh>
    <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[width * 0.78, 0.07, 8, 20]} /><meshStandardMaterial color="#FACC15" metalness={0.6} roughness={0.24} /></mesh>
    <mesh position={[0, height / 2 + 0.32, 0]} castShadow><cylinderGeometry args={[width * 0.38, width * 0.48, height, 14]} /><meshStandardMaterial color={color} roughness={0.36} /></mesh>
    <mesh position={[0, height + 0.36, 0]}><cylinderGeometry args={[width * 0.68, width * 0.44, 0.24, 12]} /><meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.22} /></mesh>
    <mesh position={[0, height + 0.82, 0]} castShadow><octahedronGeometry args={[width * 0.56, 0]} /><meshStandardMaterial color="#FFFDF7" emissive="#FDE047" emissiveIntensity={0.55} roughness={0.18} /></mesh>
  </group>
);

/** 重繪浮空水晶島嶼造景 */
const FloatingIsland: React.FC<{ x: number; z: number; color: string; accent: string }> = ({ x, z, color, accent }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, -0.32, 0]} castShadow><coneGeometry args={[1.38, 1.15, 7]} /><meshStandardMaterial color="#5B4B3A" roughness={0.85} /></mesh>
    <mesh position={[0, 0.34, 0]} castShadow receiveShadow><cylinderGeometry args={[1.55, 1.38, 0.28, 7]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
    <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.38, 0.07, 8, 24]} /><meshStandardMaterial color="#FACC15" metalness={0.55} roughness={0.25} /></mesh>
    <mesh position={[0, 1.18, 0]}><octahedronGeometry args={[0.62, 0]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} roughness={0.2} metalness={0.25} /></mesh>
    <mesh position={[0, 1.25, 0]} rotation={[0.45, 0.3, 0]}><torusGeometry args={[0.92, 0.065, 8, 28]} /><meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.45} /></mesh>
  </group>
);

/** 重繪奇幻星耀尖塔（底部搭配浮空石岩底座，不平切懸空） */
const Tower: React.FC<{ x: number; z: number; palette: EggyPalette; height: number; challenge?: boolean }> = ({ x, z, palette, height, challenge }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, -0.58, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[1.32, 1.05, 8]} />
      <meshStandardMaterial color="#4B3E6B" roughness={0.86} />
    </mesh>
    <mesh position={[0, 0.24, 0]} castShadow><cylinderGeometry args={[1.12, 1.32, 0.48, 8]} /><meshStandardMaterial color={challenge ? '#241B3E' : '#1E293B'} roughness={0.45} metalness={0.35} /></mesh>
    <mesh position={[0, height / 2 + 0.42, 0]} castShadow><cylinderGeometry args={[0.74, 0.96, height, 8]} /><meshStandardMaterial color={challenge ? '#3E3366' : palette.floorMain} roughness={0.42} /></mesh>
    <mesh position={[0, height * 0.45 + 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.07, 8, 24]} /><meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} /></mesh>
    <mesh position={[0, height + 0.38, 0]}><cylinderGeometry args={[1.04, 0.78, 0.28, 8]} /><meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.22} /></mesh>
    <mesh position={[0, height + 0.96, 0]} castShadow><coneGeometry args={[1.14, 1.05, 8]} /><meshStandardMaterial color={challenge ? palette.accent : palette.trimNeon} roughness={0.32} /></mesh>
    <mesh position={[0, height + 1.65, 0]}><octahedronGeometry args={[0.32, 0]} /><meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.75} /></mesh>
  </group>
);

/** 重繪嘉年華星光看台（附完整浮空底台與支撐錐岩） */
const Grandstand: React.FC<{ x: number; z: number; palette: EggyPalette }> = ({ x, z, palette }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.04, -0.3]} receiveShadow>
      <boxGeometry args={[5.2, 0.28, 1.8]} />
      <meshStandardMaterial color="#243554" roughness={0.62} />
    </mesh>
    <mesh position={[0, -0.55, -0.3]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[1.85, 0.95, 8]} />
      <meshStandardMaterial color="#64748B" roughness={0.85} />
    </mesh>
    {[0, 1, 2].map((row) => (
      <mesh key={row} position={[0, 0.34 + row * 0.36, -row * 0.3]} castShadow>
        <boxGeometry args={[4.8, 0.34, 0.76]} />
        <meshStandardMaterial color={row % 2 ? palette.trimNeon : '#1E3A6E'} roughness={0.42} />
      </mesh>
    ))}
    <mesh position={[0, 1.75, -0.72]}><boxGeometry args={[5.1, 0.16, 0.18]} /><meshStandardMaterial color="#FACC15" metalness={0.6} roughness={0.22} /></mesh>
    {[-2.2, 2.2].map((px) => (
      <mesh key={`gs_post_${px}`} position={[px, 1.05, -0.72]}><cylinderGeometry args={[0.09, 0.11, 1.5, 10]} /><meshStandardMaterial color="#F59E0B" metalness={0.55} /></mesh>
    ))}
    {[-1.8, -0.9, 0, 0.9, 1.8].map((seat, si) => (
      <mesh key={seat} position={[seat, 1.12, -0.38]}><sphereGeometry args={[0.24, 12, 10]} /><meshStandardMaterial color={si % 2 === 0 ? '#FFF9E9' : '#FDE68A'} /></mesh>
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
            <group position={[-8.55, 2.2, z - 1.4]} rotation={[0.25, 0.4, 0]}>
              <mesh>
                <torusGeometry args={[0.92, 0.075, 10, 28]} />
                <meshStandardMaterial color="#FFFFFF" emissive={palette.trimNeon} emissiveIntensity={0.45} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.75} />
              </mesh>
            </group>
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
            <mesh position={[-5.5, 0.2, z - 0.95]}><boxGeometry args={[0.42, 0.4, 0.42]} /><meshStandardMaterial color={index % 2 ? '#FFFFFF' : '#26334D'} /></mesh>
            <mesh position={[-5.5, -0.25, z - 0.95]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.32, 0.5, 6]} /><meshStandardMaterial color="#64748B" /></mesh>
            <mesh position={[5.5, 0.2, z - 0.95]}><boxGeometry args={[0.42, 0.4, 0.42]} /><meshStandardMaterial color={index % 2 ? '#26334D' : '#FFFFFF'} /></mesh>
            <mesh position={[5.5, -0.25, z - 0.95]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.32, 0.5, 6]} /><meshStandardMaterial color="#64748B" /></mesh>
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
