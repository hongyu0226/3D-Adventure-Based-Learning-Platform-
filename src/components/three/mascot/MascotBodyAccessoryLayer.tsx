import React from 'react';

/** 身體胸前／臉部配件（已配合蛋仔粉嫩臉盤與胸口下緣位置微調） */
export const MascotBodyAccessoryLayer: React.FC<{ accessoryId: string }> = ({ accessoryId }) => {
  switch (accessoryId) {
    case 'acc_round_glasses':
      return (
        <group position={[0, 1.04, 0.61]} rotation={[-0.17, 0, 0]}>
          <mesh position={[-0.165, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 10, 24]} />
            <meshStandardMaterial color="#2E3D2F" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0.165, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 10, 24]} />
            <meshStandardMaterial color="#2E3D2F" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.12, 0.02, 0.02]} />
            <meshStandardMaterial color="#2E3D2F" />
          </mesh>
        </group>
      );

    case 'acc_star_cheek':
      return (
        <mesh position={[0.31, 0.92, 0.56]} rotation={[0, 0.45, 0]}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshStandardMaterial color="#FFE44D" emissive="#FFA800" emissiveIntensity={0.4} />
        </mesh>
      );

    case 'acc_bell_collar':
      return (
        <group position={[0, 0.65, 0.03]}>
          <mesh rotation={[Math.PI / 2 + 0.1, 0, 0]} scale={[1.05, 0.95, 1]}>
            <torusGeometry args={[0.56, 0.038, 10, 28]} />
            <meshStandardMaterial color="#3C8CE7" roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.07, 0.57]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial color="#FFD538" metalness={0.45} roughness={0.22} />
          </mesh>
        </group>
      );

    case 'acc_flower_pin':
      return (
        <group position={[0.22, 0.62, 0.57]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0]}>
                <sphereGeometry args={[0.038, 10, 10]} />
                <meshStandardMaterial color="#FF7CA8" />
              </mesh>
            );
          })}
          <mesh position={[0, 0, 0.02]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#FFE14F" />
          </mesh>
        </group>
      );

    case 'acc_red_bow':
      return (
        <group position={[0, 0.64, 0.58]}>
          <mesh position={[-0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.075, 0.14, 10]} />
            <meshStandardMaterial color="#EB3B4A" />
          </mesh>
          <mesh position={[0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.075, 0.14, 10]} />
            <meshStandardMaterial color="#EB3B4A" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#D42838" />
          </mesh>
        </group>
      );

    case 'acc_pirate_gear':
      // 黃金海盜船長：左眼金框黑皮獨眼罩＋斜掛綁帶（黃銅望遠鏡另於手持道具層渲染）
      return (
        <group>
          <group position={[-0.17, 1.045, 0.618]} rotation={[-0.17, 0.16, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.028, 16]} />
              <meshStandardMaterial color="#1D1F27" roughness={0.55} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]}>
              <torusGeometry args={[0.092, 0.014, 8, 20]} />
              <meshStandardMaterial color="#F2C14E" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
          <mesh position={[-0.1, 1.13, 0.61]} rotation={[-0.18, 0.08, -0.45]}>
            <boxGeometry args={[0.66, 0.025, 0.022]} />
            <meshStandardMaterial color="#1F222C" roughness={0.6} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
};
