import React from 'react';

export const MascotHairLayer: React.FC<{ hairId?: string }> = ({ hairId }) => {
  if (!hairId || hairId === 'hair_none') return null;

  if (hairId === 'hair_wavy_brown') {
    return (
      <group position={[0, 1.21, -0.02]}>
        <mesh position={[0, 0.06, -0.06]} scale={[1.08, 0.85, 1.02]}>
          <sphereGeometry args={[0.58, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#8C5230" roughness={0.62} />
        </mesh>
        {[-0.22, -0.1, 0.1, 0.22].map((x, idx) => (
          <mesh
            key={x}
            position={[x, 0.08 - (idx === 1 || idx === 2 ? 0.02 : 0.06), 0.47]}
            rotation={[0.25, 0, x * -0.9]}
            scale={[1, 1.6, 0.7]}
          >
            <capsuleGeometry args={[0.065, 0.14, 6, 10]} />
            <meshStandardMaterial color="#8C5230" roughness={0.6} />
          </mesh>
        ))}
        {[-0.6, -0.56, 0.56, 0.6].map((x, idx) => (
          <mesh
            key={`side_${idx}`}
            position={[x, -0.16 - (idx % 2) * 0.08, 0.02]}
            rotation={[0, 0, x < 0 ? 0.35 : -0.35]}
          >
            <capsuleGeometry args={[0.09, 0.22, 6, 10]} />
            <meshStandardMaterial color="#7C4527" roughness={0.62} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_curly_short') {
    const curls: [number, number, number][] = [
      [0, 0.34, 0.15],
      [-0.2, 0.31, 0.22],
      [0.2, 0.31, 0.22],
      [-0.39, 0.22, 0.18],
      [0.39, 0.22, 0.18],
      [-0.52, 0.08, 0.1],
      [0.52, 0.08, 0.1],
      [-0.25, 0.24, -0.15],
      [0.25, 0.24, -0.15],
      [0, 0.28, -0.25],
    ];
    return (
      <group position={[0, 1.21, 0]}>
        {curls.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[0.165, 14, 14]} />
            <meshStandardMaterial color="#5C3624" roughness={0.75} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_pigtails') {
    return (
      <group position={[0, 1.21, 0]}>
        <mesh position={[0, 0.05, -0.05]} scale={[1.07, 0.8, 1]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#B85C30" roughness={0.55} />
        </mesh>
        {[-0.22, 0, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.06, 0.49]} rotation={[0.3, 0, -x * 0.6]}>
            <capsuleGeometry args={[0.055, 0.12, 6, 8]} />
            <meshStandardMaterial color="#B85C30" roughness={0.55} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} position={[dir * 0.58, 0.12, -0.04]} rotation={[0, 0, -dir * 0.45]}>
            <mesh position={[0, 0, 0.08]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial color="#FFD83B" emissive="#FFA800" emissiveIntensity={0.2} />
            </mesh>
            <mesh position={[dir * 0.15, -0.1, 0]} rotation={[0, 0, -dir * 0.55]} scale={[1, 1.5, 0.9]}>
              <coneGeometry args={[0.16, 0.36, 12]} />
              <meshStandardMaterial color="#B85C30" roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_baby_curl') {
    return (
      <group position={[0, 1.46, 0.12]}>
        <mesh position={[0, -0.24, -0.12]}>
          <torusGeometry args={[0.56, 0.032, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#FFE169" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.08, 0.18]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.11, 0.055, 12, 20]} />
          <meshStandardMaterial color="#D4783C" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.08, 0.22]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#D4783C" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (hairId === 'hair_idol_gradient') {
    return (
      <group position={[0, 1.19, -0.02]}>
        <mesh position={[0, 0.05, -0.06]} scale={[1.09, 0.85, 1.03]}>
          <sphereGeometry args={[0.58, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#B682FF" roughness={0.45} />
        </mesh>
        {[-0.25, 0.05, 0.28].map((x) => (
          <mesh key={x} position={[x, 0.07, 0.48]} rotation={[0.25, 0, -x * 0.7]}>
            <capsuleGeometry args={[0.06, 0.13, 6, 10]} />
            <meshStandardMaterial color="#EA9CFF" roughness={0.4} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <mesh key={dir} position={[dir * 0.58, -0.2, 0.06]} rotation={[0, 0, -dir * 0.25]}>
            <capsuleGeometry args={[0.105, 0.34, 8, 12]} />
            <meshStandardMaterial color="#DC8FFF" roughness={0.4} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_neon_spiky') {
    return (
      <group position={[0, 1.24, 0]}>
        <mesh position={[0, 0.06, -0.05]} scale={[1.08, 0.85, 1.02]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
        {[
          [0, 0.42, 0.2, -0.25, 0],
          [-0.24, 0.38, 0.24, -0.2, 0.35],
          [0.24, 0.38, 0.24, -0.2, -0.35],
          [-0.45, 0.22, 0.14, 0, 0.7],
          [0.45, 0.22, 0.14, 0, -0.7],
          [0, 0.34, -0.28, 0.45, 0],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
            <coneGeometry args={[0.13, 0.38, 8]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22D3EE' : '#38BDF8'}
              emissive="#0891B2"
              emissiveIntensity={0.35}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_panda_buns') {
    return (
      <group position={[0, 1.22, -0.02]}>
        <mesh position={[0, 0.05, -0.05]} scale={[1.07, 0.82, 1.0]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#27272A" roughness={0.55} />
        </mesh>
        {[-0.18, 0, 0.18].map((x) => (
          <mesh key={x} position={[x, 0.06, 0.48]} rotation={[0.3, 0, -x * 0.6]}>
            <capsuleGeometry args={[0.058, 0.12, 6, 8]} />
            <meshStandardMaterial color="#27272A" roughness={0.55} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} position={[dir * 0.46, 0.34, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.19, 14, 14]} />
              <meshStandardMaterial color="#27272A" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.17, 0.032, 8, 18]} />
              <meshStandardMaterial color="#EF4444" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_mermaid_wave') {
    // 極光人魚公主：海藍漸層幻紫波浪長捲髮
    return (
      <group position={[0, 1.2, -0.04]}>
        <mesh position={[0, 0.06, -0.05]} scale={[1.08, 0.85, 1.02]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.38} />
        </mesh>
        {([-1, 1] as const).map((dir) => (
          <group key={dir}>
            <mesh position={[dir * 0.52, -0.18, -0.06]} rotation={[0.12, 0, dir * 0.22]} castShadow>
              <capsuleGeometry args={[0.14, 0.46, 8, 12]} />
              <meshStandardMaterial color="#38BDF8" roughness={0.38} />
            </mesh>
            <mesh position={[dir * 0.56, -0.45, -0.14]} rotation={[0.2, 0, dir * 0.3]} castShadow>
              <sphereGeometry args={[0.16, 12, 12]} />
              <meshStandardMaterial color="#C084FC" roughness={0.35} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.32, -0.46]} castShadow>
          <capsuleGeometry args={[0.24, 0.42, 8, 14]} />
          <meshStandardMaterial color="#67E8F9" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (hairId === 'hair_vampire_silver') {
    // 幻月吸血鬼伯爵：銀白貴族微捲瀏海短髮
    return (
      <group position={[0, 1.22, -0.02]}>
        <mesh position={[0, 0.05, -0.04]} scale={[1.08, 0.84, 1.02]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.32} metalness={0.18} />
        </mesh>
        {[-0.22, -0.07, 0.08, 0.24].map((x, idx) => (
          <mesh key={idx} position={[x, 0.02, 0.48]} rotation={[0.35, 0, -x * 0.7]}>
            <coneGeometry args={[0.075, 0.24, 8]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.32} />
          </mesh>
        ))}
      </group>
    );
  }

  return null;
};

/** 全身服裝層（貼合蛋仔 [0, 0.90, 0] 與 [1.06, 1.0, 0.96] 身形，領緣避開圓形粉嫩臉盤！） */
