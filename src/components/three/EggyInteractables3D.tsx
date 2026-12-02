import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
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

/** 可用滾動衝刺或跳躍踩踏撞破的蛋仔條紋驚喜箱 */
export const BreakableCrate3D: React.FC<{
  position: [number, number, number];
  broken: boolean;
}> = ({ position, broken }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !broken) {
      ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 1.4 + position[2]) * 0.08;
    }
  });

  if (broken) return null;

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 1.04, 1.04]} />
        <meshStandardMaterial color="#E5A24B" roughness={0.65} />
      </mesh>
      {/* 外框木條與驚喜問號／星星徽章 */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[1.1, 0.2, 1.1]} />
        <meshStandardMaterial color="#8F5524" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.52, 0.54]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFA800" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#FF7DA8" />
      </mesh>
    </group>
  );
};

/** 城市街道踩踏機關按鈕踏板（踩下即轉綠燈發光） */
export const CityFloorSwitch3D: React.FC<{
  position: [number, number, number];
  pressed: boolean;
}> = ({ position, pressed }) => {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.18, 0.16, 22]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      <mesh position={[0, pressed ? 0.14 : 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.85, pressed ? 0.08 : 0.2, 22]} />
        <meshStandardMaterial
          color={pressed ? '#22C55E' : '#FF5C8D'}
          emissive={pressed ? '#10B981' : '#FF3B74'}
          emissiveIntensity={pressed ? 0.75 : 0.45}
        />
      </mesh>
      {!pressed && <Sparkles count={12} scale={1.8} size={3.2} color="#FF9EB8" position={[0, 0.65, 0]} />}
      {pressed && <Sparkles count={16} scale={2.0} size={3.8} color="#4ADE80" position={[0, 0.85, 0]} />}
    </group>
  );
};

/** 可靠著蛋仔碰撞推動或滾動衝刺射門的巨型星星派對球 */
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
        <sphereGeometry args={[0.68, 20, 20]} />
        <meshStandardMaterial
          color={scored ? '#4ADE80' : '#FF78B4'}
          emissive={scored ? '#10B981' : '#FF4F88'}
          emissiveIntensity={0.22}
          roughness={0.35}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.68, 0.065, 8, 22]} />
        <meshStandardMaterial color="#FFE14D" />
      </mesh>
      <mesh>
        <torusGeometry args={[0.68, 0.065, 8, 22]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
};

/** 星星巨球推進得分光圈門 */
export const GoalRingZone3D: React.FC<{
  position: [number, number, number];
  scored: boolean;
}> = ({ position, scored }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3.5) * 0.06;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={position}>
      <mesh ref={ringRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.5, 28]} />
        <meshBasicMaterial
          color={scored ? '#22C55E' : '#FFD13F'}
          side={THREE.DoubleSide}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[-1.4, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.3, 10]} />
        <meshStandardMaterial color={scored ? '#22C55E' : '#FFBE2E'} />
      </mesh>
      <mesh position={[1.4, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 2.3, 10]} />
        <meshStandardMaterial color={scored ? '#22C55E' : '#FFBE2E'} />
      </mesh>
      <mesh position={[0, 2.25, 0]}>
        <torusGeometry args={[1.4, 0.14, 10, 24, Math.PI]} />
        <meshStandardMaterial
          color={scored ? '#34D399' : '#FF78B4'}
          emissive={scored ? '#10B981' : '#FF4F88'}
          emissiveIntensity={0.4}
        />
      </mesh>
      {scored && <Sparkles count={22} scale={3.0} size={4.2} color="#6EE7B7" position={[0, 1.2, 0]} />}
    </group>
  );
};
