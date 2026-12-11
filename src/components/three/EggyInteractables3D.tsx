import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** 關卡 3D 動作互動統計（同時記錄已完成與場景總數量，支援全場景通關目標檢查） */
export interface EggyActionStats {
  crates: number;
  totalCrates: number;
  switches: number;
  totalSwitches: number;
  goals: number;
  totalGoals: number;
  coins: number;
  totalCoins: number;
}

/** 奇幻鑲金驚喜木箱（可用衝刺或跳躍撞破） */
export const BreakableCrate3D: React.FC<{
  position: [number, number, number];
  broken: boolean;
}> = ({ position, broken }) => {
  const gemRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (gemRef.current) {
      gemRef.current.rotation.y = clock.getElapsedTime() * 1.8;
      gemRef.current.position.y = 1.32 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
    }
  });
  if (broken) return null;

  return (
    <group position={position}>
      {/* 溫潤橡木箱本體 */}
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 1.06, 1.06]} />
        <meshStandardMaterial color="#D99041" roughness={0.52} />
      </mesh>
      {/* 十字雕金強化綁帶 */}
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[1.12, 0.18, 1.12]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.55} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.18, 1.12, 1.12]} />
        <meshStandardMaterial color="#8F5524" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[1.12, 1.12, 0.18]} />
        <meshStandardMaterial color="#8F5524" roughness={0.62} />
      </mesh>
      {/* 前後發光星晶徽章 */}
      <mesh position={[0, 0.54, 0.57]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[0, 0.54, -0.57]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.75} />
      </mesh>
      {/* 懸浮驚喜星晶指示 */}
      <mesh ref={gemRef} position={[0, 1.32, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#FF7DA8" emissive="#F43F5E" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
};

/** 星光符文踩踏機關踏板（重繪：金屬八角底座＋發光符文光環＋晶體壓板） */
export const CityFloorSwitch3D: React.FC<{
  position: [number, number, number];
  pressed: boolean;
}> = ({ position, pressed }) => {
  return (
    <group position={position}>
      {/* 八角金屬底座 */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[1.1, 1.24, 0.16, 8]} />
        <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.5} />
      </mesh>
      {/* 外圍發光狀態光圈 */}
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.02, 0.06, 8, 28]} />
        <meshStandardMaterial
          color={pressed ? '#34D399' : '#FACC15'}
          emissive={pressed ? '#10B981' : '#F59E0B'}
          emissiveIntensity={0.7}
        />
      </mesh>
      {/* 中央晶體感應按鈕 */}
      <mesh position={[0, pressed ? 0.15 : 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.88, pressed ? 0.08 : 0.22, 24]} />
        <meshStandardMaterial
          color={pressed ? '#22C55E' : '#FF5C8D'}
          emissive={pressed ? '#10B981' : '#FF3B74'}
          emissiveIntensity={pressed ? 0.9 : 0.55}
          roughness={0.2}
        />
      </mesh>
      {/* 中央星標裝飾 */}
      <mesh position={[0, pressed ? 0.2 : 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.045, 8, 20]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
};

/** 星耀派對巨型推球（重繪：珠光星球＋雙重鎏金赤道環＋極點星冠） */
export const PushableStarBall3D: React.FC<{
  ballPosRef: React.MutableRefObject<THREE.Vector3>;
  ballVelRef: React.MutableRefObject<THREE.Vector2>;
  scored: boolean;
}> = ({ ballPosRef, ballVelRef, scored }) => {
  const meshRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.position.copy(ballPosRef.current);
    const speed = ballVelRef.current.length();
    if (speed > 0.05) {
      meshRef.current.rotation.x -= ballVelRef.current.y * delta * 1.4;
      meshRef.current.rotation.z -= ballVelRef.current.x * delta * 1.4;
    }
  });

  return (
    <group ref={meshRef} position={[ballPosRef.current.x, ballPosRef.current.y, ballPosRef.current.z]}>
      <mesh castShadow>
        <sphereGeometry args={[0.68, 24, 24]} />
        <meshStandardMaterial
          color={scored ? '#34D399' : '#FF6FA8'}
          emissive={scored ? '#10B981' : '#F43F5E'}
          emissiveIntensity={0.32}
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.69, 0.068, 10, 28]} />
        <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.45} metalness={0.6} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.69, 0.058, 10, 28]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#BAE6FD" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.69, 0.058, 10, 28]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#BAE6FD" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
};

/** 榮耀得分光圈門（重繪：雙柱星光門框＋發光地面符文圈＋頂部懸浮星冠） */
export const GoalRingZone3D: React.FC<{
  position: [number, number, number];
  scored: boolean;
  rotationY?: number;
}> = ({ position, scored, rotationY = 0 }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 地面發光得分陣 */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.56, 32]} />
        <meshBasicMaterial
          color={scored ? '#22C55E' : '#FACC15'}
          side={THREE.DoubleSide}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* 雙側雕金門柱 */}
      {([-1.42, 1.42] as const).map((xPos, idx) => (
        <group key={`goal_post_${idx}`} position={[xPos, 0, 0]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.28, 0.32, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.16, 2.1, 12]} />
            <meshStandardMaterial color={scored ? '#22C55E' : '#F59E0B'} metalness={0.55} roughness={0.25} />
          </mesh>
          <mesh position={[0, 2.38, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={scored ? '#6EE7B7' : '#FEF08A'}
              emissive={scored ? '#10B981' : '#F59E0B'}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}
      {/* 雙層發光拱門 */}
      <mesh position={[0, 2.32, 0]}>
        <torusGeometry args={[1.42, 0.15, 10, 28, Math.PI]} />
        <meshStandardMaterial
          color={scored ? '#34D399' : '#FF78B4'}
          emissive={scored ? '#10B981' : '#FF4F88'}
          emissiveIntensity={0.62}
        />
      </mesh>
      <mesh position={[0, 2.32, 0]}>
        <torusGeometry args={[1.18, 0.06, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
};
