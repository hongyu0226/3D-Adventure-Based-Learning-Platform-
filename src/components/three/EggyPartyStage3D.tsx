import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId } from '../../types/learniverse';
import { EggyStageConfig } from '../../data/eggyStageMatrix';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { ResponsivePerspectiveCamera } from './ResponsivePerspectiveCamera';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';
import {
  CandyBumperPillar,
  EggyBoostArch,
  EggyBouncePad,
  EggyConveyorStrip,
  EggyFinishArch,
  EggyStartLine,
  EggySweeperBar,
  EggyThemeScenery,
} from './EggyDecorProps3D';
import {
  CandyAirship3D,
  GrandStarCastle3D,
  ObservatoryDomeBuilding3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';
import { CityBoulevard3D } from './CityRoadway3D';
import {
  BreakableCrate3D,
  CityFloorSwitch3D,
  EggyActionStats,
  GoalRingZone3D,
  PushableStarBall3D,
} from './EggyInteractables3D';

export interface EggyPartyStage3DProps {
  config: EggyStageConfig;
  subjectId: SubjectId;
  appearance: CharacterAppearance;
  totalStages: number;
  currentStageIndex: number;
  isModalOpen: boolean;
  isBoss?: boolean;
  extraMetric?: number;
  onActionStatsChange?: (stats: EggyActionStats) => void;
  onTriggerStage: (stageIdx: number) => void;
}

interface BouncePadZone {
  x: number;
  z: number;
  y: number;
  radius: number;
}

interface ConveyorZone {
  x: number;
  z: number;
  halfW: number;
  halfL: number;
  dirZ: number;
}

interface BumperZone {
  x: number;
  z: number;
  radius: number;
}

interface SweeperZone {
  pivotX: number;
  pivotY: number;
  pivotZ: number;
  radius: number;
  speed: number;
  phase: number;
}

interface BoostArchZone {
  x: number;
  z: number;
}

interface ElevatorZone {
  x: number;
  z: number;
  phase: number;
  speed: number;
}

interface CloudBridgeZone {
  x: number;
  z: number;
  radius: number;
}

interface HexTileZone {
  id: string;
  x: number;
  z: number;
  color: string;
  isCheckpoint: boolean;
}

interface HexRuntimeState {
  status: 'idle' | 'warning' | 'dropped';
  timer: number;
}

/** 升降雲梯統一高度公式（視覺元件與角色立足物理共用，確保毫秒級精準同步） */
const getElevatorHeight = (t: number, speed: number, phase: number): number =>
  0.48 + Math.sin(t * speed + phase) * 0.62;

/** 蜂巢生存戰單片可踩踏六角磚（支援安全警示閃爍與真實掉落重生） */
const EggyHexTile3D: React.FC<{
  tile: HexTileZone;
  stateMapRef: React.MutableRefObject<Map<string, HexRuntimeState>>;
}> = ({ tile, stateMapRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const baseColor = useMemo(() => new THREE.Color(tile.color), [tile.color]);
  const warnColor = useMemo(() => new THREE.Color('#FF9F1C'), []);

  useFrame(({ clock }) => {
    if (!groupRef.current || !matRef.current) return;
    const st = stateMapRef.current.get(tile.id);
    if (!st || st.status === 'idle') {
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -0.06, 0.28);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, 1, 0.25));
      matRef.current.color.copy(baseColor);
      matRef.current.emissive.set('#000000');
      matRef.current.emissiveIntensity = 0;
    } else if (st.status === 'warning') {
      const pulse = Math.sin(clock.getElapsedTime() * 28) * 0.5 + 0.5;
      groupRef.current.position.y = -0.08 + Math.sin(clock.getElapsedTime() * 38) * 0.03;
      matRef.current.color.lerpColors(baseColor, warnColor, 0.45 + pulse * 0.55);
      matRef.current.emissive.set('#FF7B00');
      matRef.current.emissiveIntensity = 0.55 + pulse * 0.45;
    } else {
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -3.2, 0.2);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, 0.15, 0.2));
      matRef.current.emissiveIntensity = 0;
    }
  });

  return (
    <group ref={groupRef} position={[tile.x, -0.06, tile.z]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[1.56, 1.62, 0.26, 6]} />
        <meshStandardMaterial ref={matRef} color={tile.color} roughness={0.42} />
      </mesh>
      {tile.isCheckpoint && (
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.28, 1.52, 6]} />
          <meshStandardMaterial color="#FFE14D" emissive="#FFA800" emissiveIntensity={0.45} />
        </mesh>
      )}
    </group>
  );
};

/** 沿途浮動旋轉的蛋仔派對金幣裝飾（碰觸會自動收集並發出金幣音效） */
const CollectibleEggyCoin: React.FC<{
  position: [number, number, number];
  collected: boolean;
}> = ({ position, collected }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current && !collected) {
      ref.current.rotation.y = clock.getElapsedTime() * 3.2;
      ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 4 + position[2]) * 0.14;
    }
  });
  if (collected) return null;
  return (
    <mesh ref={ref} position={position} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.36, 0.36, 0.08, 18]} />
      <meshStandardMaterial color="#FFE14D" emissive="#FFA600" emissiveIntensity={0.48} metalness={0.4} roughness={0.2} />
    </mesh>
  );
};

/** 升降浮空雲梯跳台元件（與角色立足物理完全同步） */
const MovingElevatorTile: React.FC<{
  x: number;
  z: number;
  speed: number;
  phase: number;
  color: string;
  trimColor: string;
}> = ({ x, z, speed, phase, color, trimColor }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = getElevatorHeight(clock.getElapsedTime(), speed, phase) - 0.19;
    }
  });
  return (
    <group ref={ref} position={[x, 0.29, z]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.38, 3.2]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[3.36, 0.14, 3.36]} />
        <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.32} />
      </mesh>
    </group>
  );
};

/** 社會共識柱與自然巨型指南針核心（環形競技場專屬動態中央造景） */
const ArenaCenterpiece: React.FC<{
  subjectId: SubjectId;
  decorTheme: EggyStageConfig['decorTheme'];
  isBoss?: boolean;
  extraMetric?: number;
}> = ({ subjectId, decorTheme, isBoss, extraMetric = 65 }) => {
  const spinRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (spinRef.current) {
      spinRef.current.rotation.y = clock.getElapsedTime() * 0.75;
    }
  });

  if (isBoss || decorTheme === 'bossCrown') {
    return (
      <group position={[0, 0, -0.5]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[1.6, 1.9, 1.0, 24]} />
          <meshStandardMaterial color="#FF689B" roughness={0.35} />
        </mesh>
        <group ref={spinRef} position={[0, 2.1, 0]}>
          <mesh>
            <cylinderGeometry args={[0.85, 0.65, 0.6, 6]} />
            <meshStandardMaterial color="#FFD53D" metalness={0.5} roughness={0.2} emissive="#FFA800" emissiveIntensity={0.35} />
          </mesh>
          <Sparkles count={28} scale={3.6} size={4.5} color="#FFE866" />
        </group>
      </group>
    );
  }

  if (decorTheme === 'compass') {
    return (
      <group position={[0, 0.35, -0.5]}>
        <mesh>
          <cylinderGeometry args={[1.8, 1.9, 0.25, 28]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <group ref={spinRef} position={[0, 0.32, 0]}>
          <mesh position={[0, 0, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.28, 1.5, 12]} />
            <meshStandardMaterial color="#EF4444" />
          </mesh>
          <mesh position={[0, 0, -0.85]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.28, 1.5, 12]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
        </group>
      </group>
    );
  }

  const towerScale = 0.65 + (extraMetric / 100) * 1.45;
  return (
    <group position={[0, 0, -0.5]}>
      <mesh position={[-0.95, towerScale * 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.42, towerScale * 1.3, 14]} />
        <meshStandardMaterial color="#4FA8FF" emissive="#2B84E8" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, towerScale * 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.52, towerScale * 1.8, 14]} />
        <meshStandardMaterial
          color={subjectId === 'math' ? '#FFBE2E' : '#5AC476'}
          emissive={subjectId === 'math' ? '#E09412' : '#39A858'}
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0.95, towerScale * 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.42, towerScale * 1.3, 14]} />
        <meshStandardMaterial color="#FF7CA8" emissive="#E84E86" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

/** 依各科目＋蛋仔玩法動態生成對應造型的關卡交互目標台 */
const SubjectStageMarker: React.FC<{
  pos: [number, number, number];
  idx: number;
  subjectId: SubjectId;
  isBoss?: boolean;
  solved: boolean;
  active: boolean;
  onTrigger: () => void;
}> = ({ pos, idx, subjectId, isBoss, solved, active, onTrigger }) => {
  const titleMap: Record<SubjectId, [string, string]> = {
    chinese: [`線索 ${idx + 1} 已破案`, `案件線索 ${idx + 1}`],
    english: [`金鑰寶箱 ${idx + 1} 已開`, `英語寶箱 ${idx + 1}`],
    math: [`機關 ${idx + 1} 已突破`, `數學機關 ${idx + 1}`],
    social: [`回合 ${idx + 1} 共識達成`, `策略回合 ${idx + 1}`],
    science: [`裝置 ${idx + 1} 已啟動`, `實驗機關 ${idx + 1}`],
  };

  const title = isBoss
    ? solved
      ? `魔王封印 ${idx + 1} 已突破`
      : `魔王封印陣 ${idx + 1}`
    : solved
    ? titleMap[subjectId][0]
    : titleMap[subjectId][1];

  const badge = isBoss
    ? solved
      ? '👑'
      : active
      ? '⚔️'
      : '🔒'
    : solved
    ? '✅'
    : active
    ? subjectId === 'chinese'
      ? '🔍'
      : subjectId === 'english'
      ? '🗝️'
      : subjectId === 'math'
      ? '⚡'
      : subjectId === 'social'
      ? '🃏'
      : '🔬'
    : '🔒';

  return (
    <group position={pos} onClick={() => active && onTrigger()}>
      {subjectId === 'math' && !isBoss ? (
        <>
          <mesh position={[-2.2, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.28, 3.4, 12]} />
            <meshStandardMaterial color="#FFB82E" />
          </mesh>
          <mesh position={[2.2, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.28, 3.4, 12]} />
            <meshStandardMaterial color="#FFB82E" />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <boxGeometry args={[4.8, 0.5, 0.42]} />
            <meshStandardMaterial color="#5E8BF4" />
          </mesh>
          {!solved && (
            <mesh position={[0, 1.75, 0]}>
              <planeGeometry args={[4.0, 2.7]} />
              <meshBasicMaterial
                color={active ? '#FFBE2E' : '#85A7E8'}
                transparent
                opacity={active ? 0.46 : 0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </>
      ) : subjectId === 'english' && !isBoss ? (
        <>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.4, 0.72, 0.98]} />
            <meshStandardMaterial color="#A8642B" />
          </mesh>
          <mesh position={[0, solved ? 0.98 : 0.88, solved ? -0.38 : 0]} rotation={[solved ? -0.9 : 0, 0, 0]} castShadow>
            <boxGeometry args={[1.45, 0.28, 1.02]} />
            <meshStandardMaterial color="#FFD140" metalness={0.35} roughness={0.25} />
          </mesh>
        </>
      ) : subjectId === 'science' && !isBoss ? (
        <>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.6, 1.1, 1.1]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <cylinderGeometry args={[0.25, 0.42, 0.6, 16]} />
            <meshStandardMaterial
              color={solved ? '#34D399' : active ? '#6CE0FF' : '#94A3B8'}
              emissive={solved ? '#10B981' : active ? '#38BDF8' : '#000'}
              emissiveIntensity={active ? 0.75 : 0.25}
            />
          </mesh>
        </>
      ) : (
        <>
          {/* 國語書卷台／社會策略台／魔王水晶柱共用精緻基底 */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[1.05, 1.2, 0.48, 22]} />
            <meshStandardMaterial
              color={solved ? '#4ADE80' : active ? (isBoss ? '#FF4F7B' : '#FFD23F') : '#CBD5E1'}
              emissive={active ? (isBoss ? '#FF2B60' : '#FFA600') : '#000'}
              emissiveIntensity={active ? 0.45 : 0}
            />
          </mesh>
          <mesh position={[0, 0.85, 0]} rotation={[0.18, 0.35, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color={solved ? '#6BE088' : active ? '#FFE761' : '#B4C6E7'}
              emissive={active ? '#FF9A3C' : '#000'}
              emissiveIntensity={active ? 0.65 : 0}
            />
          </mesh>
        </>
      )}

      {active && <Sparkles count={18} scale={2.8} size={4.2} color="#FFE761" position={[0, 1.8, 0]} />}

      <FloatingWoodenSign3D
        position={[0, subjectId === 'math' && !isBoss ? 4.25 : 2.55, 0]}
        scale={subjectId === 'math' && !isBoss ? 1.1 : 0.95}
        title={title}
        subtitle={active ? '走近或點擊開始作答' : solved ? '已通過此機關！' : '尚未解鎖'}
        badgeEmoji={badge}
        isNearby={active}
        variant={solved ? 'cream' : active ? 'parkour' : 'wood'}
        onClick={() => active && onTrigger()}
      />
    </group>
  );
};

/** 蛋仔派對核心場景控制器（真實還原 5 大蛋仔派對玩法與物理互動） */
const EggyStageController: React.FC<EggyPartyStage3DProps> = ({
  config,
  subjectId,
  appearance,
  totalStages,
  currentStageIndex,
  isModalOpen,
  isBoss,
  extraMetric,
  onActionStatsChange,
  onTriggerStage,
}) => {
  const isArena = config.layoutStyle === 'circular_turntable';
  const isZigzag = config.layoutStyle === 'island_zigzag';
  const isHex = config.layoutStyle === 'hex_survival';
  const isConveyorCourse = config.layoutStyle === 'factory_conveyor' || config.hasConveyors;
  const stageCount = Math.max(1, totalStages);

  // 依據五種蛋仔版型嚴謹分配關卡座標與互不重疊的單純機關段
  const stageLayout = useMemo(() => {
    const spots: Array<[number, number, number]> = [];
    const bouncePads: BouncePadZone[] = [];
    const conveyors: ConveyorZone[] = [];
    const bumpers: BumperZone[] = [];
    const sweepers: SweeperZone[] = [];
    const boostArches: BoostArchZone[] = [];
    const elevators: ElevatorZone[] = [];
    const cloudBridges: CloudBridgeZone[] = [];
    const hexTiles: HexTileZone[] = [];
    const coinSpots: Array<[number, number, number]> = [];
    const crateSpots: Array<[number, number, number]> = [];
    const switchSpots: Array<[number, number, number]> = [];

    // ====== 1. 圓形大轉盤競技場 ======
    if (isArena) {
      const arenaRadius = 13.4;
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 6) : 1;
      for (let i = 0; i < stageCount; i++) {
        const norm = stageCount === 1 ? 0 : i / (stageCount - 1) - 0.5;
        const ang = norm * Math.PI * 1.28;
        const sx = Math.sin(ang) * 10.4;
        const sz = -Math.cos(ang) * 10.4 - 0.5;
        spots.push([sx, 0, sz]);

        if (i % coinStride === 0 && coinSpots.length < 6) {
          coinSpots.push([Math.sin(ang) * 8.9, 1.25, -Math.cos(ang) * 8.9 - 0.5]);
        }
        if (i % 2 === 0 && switchSpots.length < 3) {
          switchSpots.push([Math.sin(ang) * 6.5, 0, -Math.cos(ang) * 6.5 - 0.5]);
        } else if (i % 2 === 1 && crateSpots.length < 3) {
          crateSpots.push([Math.sin(ang) * 6.5, 0, -Math.cos(ang) * 6.5 - 0.5]);
        }
      }

      if (config.hasSweepers) {
        sweepers.push({ pivotX: 0, pivotY: 0, pivotZ: -0.5, radius: 7.4, speed: config.obstacleSpeed * 0.95, phase: 0 });
        if (isBoss || config.obstacleSpeed >= 1.45) {
          sweepers.push({
            pivotX: 0,
            pivotY: 0,
            pivotZ: -0.5,
            radius: 4.9,
            speed: -config.obstacleSpeed * 1.2,
            phase: Math.PI,
          });
        }
      }

      if (config.hasBumpers) {
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
          bumpers.push({ x: Math.cos(a) * 5.2, z: Math.sin(a) * 5.2 - 0.5, radius: 0.62 });
        }
      }

      bouncePads.push({ x: -4.8, z: 7.6, y: 0, radius: 1.05 });
      bouncePads.push({ x: 4.8, z: 7.6, y: 0, radius: 1.05 });
      boostArches.push({ x: -7.6, z: 3.6 });
      boostArches.push({ x: 7.6, z: 3.6 });

      // 確保轉盤競技場在各種題數下都有適中且分佈均勻的驚喜箱、開關與金幣
      if (crateSpots.length === 0) crateSpots.push([-5.6, 0, 9.0]);
      if (crateSpots.length === 1) crateSpots.push([5.6, 0, 9.0]);
      if (switchSpots.length === 0) switchSpots.push([5.4, 0, 8.8]);
      if (coinSpots.length === 0) coinSpots.push([0, 1.25, 8.6]);

      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [-3.2, 0.72, 10.1] as [number, number, number],
        goalPos: [3.2, 0, 10.1] as [number, number, number],
        minZ: -15.5,
        span: 25,
        arenaRadius,
      };
    }

    // ====== 2. 蜂巢六角踩格子生存戰（真鏤空會警告與掉落） ======
    if (isHex) {
      const colXs = [-3.4, 0, 3.4];
      const rowStep = 3.5;
      const baseZ = 0.6;
      const spotKeys = new Set<string>();
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 6) : 1;

      // 起點安全區預置熱身驚喜箱與開關，另於沿途關卡安全六角磚分佈箱子、開關與金幣
      crateSpots.push([-2.6, 0, 2.6]);
      switchSpots.push([-3.3, 0, 4.3]);

      for (let i = 0; i < stageCount; i++) {
        const rSpot = 1 + i * 3;
        const cSpot = i % 3;
        const zSpot = baseZ - rSpot * rowStep + (cSpot === 1 ? -1.15 : 0);
        spots.push([colXs[cSpot], 0, zSpot]);
        spotKeys.add(`${rSpot}_${cSpot}`);

        if (i % coinStride === 0 && coinSpots.length < 6) {
          coinSpots.push([colXs[(cSpot + 1) % 3], 1.25, zSpot + 1.6]);
        }

        // 在前中段關卡安全行（嚴格位於終點題台光牆之前）配置額外驚喜箱或開關，標記為永久實心磚確保必能取得
        if (i < stageCount - 1) {
          if (i % 2 === 1 && crateSpots.length < 3) {
            const cObj = (cSpot + 1) % 3;
            const zObj = baseZ - rSpot * rowStep + (cObj === 1 ? -1.15 : 0);
            spotKeys.add(`${rSpot}_${cObj}`);
            crateSpots.push([colXs[cObj], 0, zObj]);
          } else if (i % 2 === 0 && switchSpots.length < 3) {
            const cObj = (cSpot + 2) % 3;
            const zObj = baseZ - rSpot * rowStep + (cObj === 1 ? -1.15 : 0);
            spotKeys.add(`${rSpot}_${cObj}`);
            switchSpots.push([colXs[cObj], 0, zObj]);
          }
        }
      }

      const rowCount = stageCount * 3 + 1;
      for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < 3; c++) {
          const tileZ = baseZ - r * rowStep + (c === 1 ? -1.15 : 0);
          const isIceSide = config.decorTheme === 'iceFire' && c === 0;
          const isFireSide = config.decorTheme === 'iceFire' && c === 2;
          const tileColor = isIceSide
            ? '#78DCFF'
            : isFireSide
            ? '#FF8C4C'
            : (r + c) % 2 === 0
            ? config.palette.floorMain
            : config.palette.floorAlt;

          const key = `${r}_${c}`;
          hexTiles.push({
            id: key,
            x: colXs[c],
            z: tileZ,
            color: tileColor,
            isCheckpoint: spotKeys.has(key) || (r === rowCount - 1 && c === 1),
          });
        }
        if (config.hasBumpers && r % 3 === 2) {
          const bx = r % 2 === 0 ? -1.7 : 1.7;
          bumpers.push({ x: bx, z: baseZ - r * rowStep - 0.55, radius: 0.56 });
        }
      }

      const endZ = baseZ - rowCount * rowStep - 1.6;
      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [1.3, 0.72, 4.3] as [number, number, number],
        goalPos: [3.1, 0, 2.9] as [number, number, number],
        minZ: endZ,
        span: Math.abs(endZ) + 8,
        arenaRadius: 0,
      };
    }

    // ====== 3. 雲端梅花浮島／升降雲梯（真懸空跳躍＋跟隨升降台） ======
    if (isZigzag) {
      const stepZ = 10.6;
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 5) : 1;
      cloudBridges.push({ x: -1.35, z: 0.1, radius: 2.1 });

      // 起點雲島廣場左側＋沿途浮島皆均勻擺設任務物件（嚴格保持在最後題目台之前以確保數學關卡全數可達）
      crateSpots.push([-2.6, 0, 2.6]);
      switchSpots.push([-3.3, 0, 4.3]);
      coinSpots.push([-1.35, 1.25, 0.1]);

      for (let i = 0; i < stageCount; i++) {
        const z = -3.8 - i * stepZ;
        const x = i % 2 === 0 ? -3.0 : 3.0;
        spots.push([x, 0, z]);

        // 將箱子與開關放在浮島圓盤內側前緣（z + 1.2），兼顧好摸到且不撞上答題台與數學光牆
        const islandSideX = x + (x < 0 ? 1.35 : -1.35);
        if (i % 2 === 1 && crateSpots.length < 3) {
          crateSpots.push([islandSideX, 0, z + 1.22]);
        } else if (i % 2 === 0 && switchSpots.length < 3) {
          switchSpots.push([islandSideX, 0, z + 1.22]);
        }

        const midZ = z - stepZ * 0.5;
        if (i < stageCount - 1) {
          if (config.hasElevators) {
            elevators.push({
              x: 0,
              z: midZ,
              speed: config.obstacleSpeed * 1.35,
              phase: i * 1.25,
            });
            if (i % coinStride === 0 && coinSpots.length < 6) {
              coinSpots.push([0, 2.05, midZ]);
            }
          } else {
            cloudBridges.push({ x: 0, z: midZ, radius: 2.15 });
            if (i % 2 === 0) {
              bouncePads.push({ x: 0, z: midZ, y: 0, radius: 1.05 });
              if (i % coinStride === 0 && coinSpots.length < 6) coinSpots.push([0, 2.25, midZ]);
            } else if (i % coinStride === 0 && coinSpots.length < 6) {
              coinSpots.push([0, 1.3, midZ]);
            }
          }
        }
      }

      const lastZ = spots[spots.length - 1]?.[2] ?? -3.8;
      const endZ = lastZ - 6.8;
      cloudBridges.push({ x: (stageCount - 1) % 2 === 0 ? -1.5 : 1.5, z: lastZ - 3.2, radius: 2.15 });

      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [1.4, 0.72, 4.3] as [number, number, number],
        goalPos: [3.1, 0, 2.8] as [number, number, number],
        minZ: endZ,
        span: Math.abs(endZ) + 8,
        arenaRadius: 0,
      };
    }

    // ====== 4 & 5. 直線糖果競速 / 齒輪輸送帶大挑戰（分段清爽不打架，沿途均勻配置全數可達目標） ======
    crateSpots.push([-2.3, 0, 2.5]);
    switchSpots.push([-2.3, 0, -0.8]);

    const stepZ = 12.2;
    const coinStride = stageCount > 7 ? 3 : stageCount > 4 ? 2 : 1;
    let placedBounceArc = false;

    for (let i = 0; i < stageCount; i++) {
      const z = -(i + 1) * stepZ;
      spots.push([0, 0, z]);

      const segZ1 = z + 7.9;
      const segZ2 = z + 3.9;
      const wantCoinHere = i % coinStride === 0 && coinSpots.length < 6;

      if (isConveyorCourse) {
        const flip = i % 2 === 1;
        conveyors.push({ x: -1.85, z: segZ1, halfW: 1.5, halfL: 2.35, dirZ: flip ? 1 : -1 });
        conveyors.push({ x: 1.85, z: segZ1, halfW: 1.5, halfL: 2.35, dirZ: flip ? -1 : 1 });
        if (wantCoinHere) coinSpots.push([flip ? 1.85 : -1.85, 1.25, segZ1]);
        if (i % 2 === 0 && crateSpots.length < 3) {
          crateSpots.push([flip ? -2.2 : 2.2, 0, z + 1.9]);
        } else if (i % 2 === 1 && switchSpots.length < 3) {
          switchSpots.push([flip ? 2.2 : -2.2, 0, z + 1.9]);
        }
      } else if (i % 2 === 0) {
        boostArches.push({ x: 0, z: segZ1 });
        if (crateSpots.length < 3) {
          crateSpots.push([-2.2, 0, segZ1]);
        }
      } else {
        if (switchSpots.length < 3) {
          switchSpots.push([i % 4 === 1 ? -1.9 : 1.9, 0, segZ1]);
        }
        if (crateSpots.length < 4) {
          crateSpots.push([i % 4 === 1 ? 1.9 : -1.9, 0, segZ1]);
        }
      }

      if (config.mechanic === 'bounce_rush' || (!config.hasBumpers && !config.hasSweepers) || i % 3 === 0) {
        bouncePads.push({ x: 0, z: segZ2, y: 0, radius: 1.1 });
        if (!placedBounceArc) {
          placedBounceArc = true;
          coinSpots.push([0, 1.6, segZ2 + 0.9]);
          coinSpots.push([0, 2.5, segZ2]);
          coinSpots.push([0, 1.6, segZ2 - 0.9]);
        } else if (wantCoinHere) {
          coinSpots.push([0, 2.1, segZ2]);
        }
      } else if (config.hasSweepers && i % 2 === 1) {
        sweepers.push({
          pivotX: 0,
          pivotY: 0,
          pivotZ: segZ2,
          radius: 3.1,
          speed: (i % 4 === 1 ? 1 : -1) * config.obstacleSpeed * 1.18,
          phase: i * 1.1,
        });
        if (wantCoinHere) coinSpots.push([0, 1.65, segZ2]);
      } else {
        bumpers.push({ x: -1.75, z: segZ2, radius: 0.58 });
        bumpers.push({ x: 1.75, z: segZ2, radius: 0.58 });
        if (wantCoinHere) coinSpots.push([0, 1.25, segZ2]);
      }
    }

    if (coinSpots.length === 0) {
      coinSpots.push([0, 1.25, -4.5]);
    }

    const endZ = -(stageCount * stepZ) - 5.2;
    return {
      spots,
      bouncePads,
      conveyors,
      bumpers,
      sweepers,
      boostArches,
      elevators,
      cloudBridges,
      hexTiles,
      coinSpots,
      crateSpots,
      switchSpots,
      ballStart: [1.8, 0.72, 2.6] as [number, number, number],
      goalPos: [2.4, 0, -1.5] as [number, number, number],
      minZ: endZ,
      span: Math.abs(endZ) + 8,
      arenaRadius: 0,
    };
  }, [config, isArena, isZigzag, isHex, isConveyorCourse, isBoss, stageCount]);

  const startPos: [number, number, number] = isArena ? [0, 0.1, 11.4] : [0, 0.1, 4.6];
  const playerPos = useRef(new THREE.Vector3(...startPos));
  const velY = useRef(0);
  const jumpsUsedRef = useRef(0);
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const boostTimerRef = useRef(0);
  const lastBoostArchRef = useRef(-5);
  const shieldTimerRef = useRef(0);
  const shieldCooldownRef = useRef(0);
  const spinPitchRef = useRef(0);
  const flipPitchRef = useRef(0);
  const knockVec = useRef(new THREE.Vector2(0, 0));
  const facing = useRef(Math.PI);
  const keys = useRef<Record<string, boolean>>({});
  const triggeredRef = useRef(-1);
  const lastBounceRef = useRef(0);
  const lastBumperRef = useRef(0);
  const turntableRef = useRef<THREE.Group>(null);
  const hexStateMapRef = useRef<Map<string, HexRuntimeState>>(new Map());

  const ballPosRef = useRef(new THREE.Vector3(...stageLayout.ballStart));
  const ballVelRef = useRef(new THREE.Vector2(0, 0));

  const [moving, setMoving] = useState(false);
  const [shieldActiveUI, setShieldActiveUI] = useState(false);
  const [dashActiveUI, setDashActiveUI] = useState(false);

  const collectedCoinsRef = useRef<Set<number>>(new Set());
  const brokenCratesRef = useRef<Set<number>>(new Set());
  const pressedSwitchesRef = useRef<Set<number>>(new Set());
  const ballScoredRef = useRef(false);

  const [collectedCoins, setCollectedCoins] = useState<number[]>([]);
  const [brokenCrates, setBrokenCrates] = useState<number[]>([]);
  const [pressedSwitches, setPressedSwitches] = useState<number[]>([]);
  const [ballScored, setBallScored] = useState(false);

  const visualRef = useRef<THREE.Group>(null);
  const mascotSpinRef = useRef<THREE.Group>(null);
  const cameraGoalRef = useRef(new THREE.Vector3());
  const cameraLookTargetRef = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const { worldInputRef } = useGame();

  useEffect(() => {
    playerPos.current.set(...startPos);
    velY.current = 0;
    jumpsUsedRef.current = 0;
    dashTimerRef.current = 0;
    boostTimerRef.current = 0;
    knockVec.current.set(0, 0);
    triggeredRef.current = -1;
    hexStateMapRef.current.clear();
    ballPosRef.current.set(...stageLayout.ballStart);
    ballVelRef.current.set(0, 0);
    ballScoredRef.current = false;
    collectedCoinsRef.current.clear();
    brokenCratesRef.current.clear();
    pressedSwitchesRef.current.clear();
    setBallScored(false);
    setCollectedCoins([]);
    setBrokenCrates([]);
    setPressedSwitches([]);
  }, [stageLayout, isArena]);

  useEffect(() => {
    onActionStatsChange?.({
      crates: brokenCrates.length,
      totalCrates: stageLayout.crateSpots.length,
      switches: pressedSwitches.length,
      totalSwitches: stageLayout.switchSpots.length,
      goals: ballScored ? 1 : 0,
      totalGoals: 1,
      coins: collectedCoins.length,
      totalCoins: stageLayout.coinSpots.length,
    });
  }, [brokenCrates.length, pressedSwitches.length, ballScored, collectedCoins.length, stageLayout, onActionStatsChange]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (k === ' ' || e.code === 'Space') {
        worldInputRef.current.jumpRequested = true;
      }
      if (k === 'shift' || e.key === 'Shift' || k === 'r') {
        worldInputRef.current.dashRequested = true;
      }
      if (k === 'f') {
        worldInputRef.current.shieldRequested = true;
      }
      if (k === 'e') {
        const targetPos = stageLayout.spots[currentStageIndex];
        const player = playerPos.current;
        if (targetPos && Math.hypot(player.x - targetPos[0], player.z - targetPos[2]) < 1.85) {
          onTriggerStage(currentStageIndex);
        }
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [isModalOpen, worldInputRef, onTriggerStage, currentStageIndex, stageLayout]);

  useEffect(() => {
    if (triggeredRef.current >= currentStageIndex) {
      triggeredRef.current = currentStageIndex - 1;
    }
  }, [currentStageIndex]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    const p = playerPos.current;

    if (dashCooldownRef.current > 0) dashCooldownRef.current = Math.max(0, dashCooldownRef.current - dt);
    if (shieldCooldownRef.current > 0) shieldCooldownRef.current = Math.max(0, shieldCooldownRef.current - dt);

    if (isModalOpen) {
      if (moving) setMoving(false);
    } else {
      // 技能 1：蛋仔滾動衝刺（Shift / R / 技能按鈕）
      if (worldInputRef.current.dashRequested) {
        worldInputRef.current.dashRequested = false;
        if (dashCooldownRef.current <= 0 && dashTimerRef.current <= 0) {
          dashTimerRef.current = 0.45;
          dashCooldownRef.current = 1.4;
          setDashActiveUI(true);
          SoundService.playJump();
        }
      }

      // 技能 2：蛋仔泡泡護盾（F / 技能按鈕）
      if (worldInputRef.current.shieldRequested) {
        worldInputRef.current.shieldRequested = false;
        if (shieldCooldownRef.current <= 0 && shieldTimerRef.current <= 0) {
          shieldTimerRef.current = 3.5;
          shieldCooldownRef.current = 4.2;
          setShieldActiveUI(true);
          SoundService.playFanfare();
        }
      }

      if (dashTimerRef.current > 0) {
        dashTimerRef.current = Math.max(0, dashTimerRef.current - dt);
        spinPitchRef.current += dt * 18;
        if (dashTimerRef.current === 0) {
          setDashActiveUI(false);
          spinPitchRef.current = 0;
        }
      }

      if (shieldTimerRef.current > 0) {
        shieldTimerRef.current = Math.max(0, shieldTimerRef.current - dt);
        if (shieldTimerRef.current === 0) setShieldActiveUI(false);
      }

      let ix = worldInputRef.current.moveX;
      let iz = worldInputRef.current.moveY;
      const k = keys.current;
      if (k['a'] || k['arrowleft']) ix -= 1;
      if (k['d'] || k['arrowright']) ix += 1;
      if (k['w'] || k['arrowup']) iz += 1;
      if (k['s'] || k['arrowdown']) iz -= 1;

      const isDashing = dashTimerRef.current > 0;
      const isBoosted = boostTimerRef.current > 0;
      if (isBoosted) boostTimerRef.current = Math.max(0, boostTimerRef.current - dt);

      let vx = 0;
      let vz = 0;
      const len = Math.hypot(ix, iz);
      if (len > 0.08) {
        const moveSpeed = isDashing ? 13.2 : isBoosted ? 11.2 : 6.1;
        vx = (ix / Math.max(1, len)) * moveSpeed;
        vz = (-iz / Math.max(1, len)) * moveSpeed;
        facing.current = Math.atan2(vx, vz);
        if (!moving) setMoving(true);
      } else if (isDashing) {
        vx = Math.sin(facing.current) * 12.8;
        vz = Math.cos(facing.current) * 12.8;
        if (!moving) setMoving(true);
      } else if (isBoosted) {
        vx = Math.sin(facing.current) * 10.6;
        vz = Math.cos(facing.current) * 10.6;
        if (!moving) setMoving(true);
      } else if (moving) {
        setMoving(false);
      }

      // 蛋仔加速能量門環穿過觸發前衝加速
      for (const arch of stageLayout.boostArches) {
        if (Math.hypot(p.x - arch.x, p.z - arch.z) < 1.55 && p.y < 2.3 && t - lastBoostArchRef.current > 0.7) {
          lastBoostArchRef.current = t;
          boostTimerRef.current = 0.72;
          SoundService.playCoin();
        }
      }

      // 蛋仔輸送帶真實雙向推進力（藍色加速前進、粉色逆向考驗走位）
      for (const belt of stageLayout.conveyors) {
        if (Math.abs(p.x - belt.x) <= belt.halfW && Math.abs(p.z - belt.z) <= belt.halfL && p.y <= 0.35) {
          vz += belt.dirZ * 4.0;
        }
      }

      // 衰減彈性碰碰桿反彈殘餘速度
      vx += knockVec.current.x;
      vz += knockVec.current.y;
      knockVec.current.multiplyScalar(0.86);

      if (isArena) {
        // 圓形大轉盤中環真實旋轉角速度帶動（3.2m <= r <= 8.2m）
        const turntableOmega = isBoss ? 0.36 : Math.min(0.42, 0.25 * config.obstacleSpeed);
        if (turntableRef.current) {
          turntableRef.current.rotation.y += turntableOmega * dt;
        }
        let nx = p.x + vx * dt;
        let nz = p.z + vz * dt;
        const dxCenter = nx;
        const dzCenter = nz + 0.5;
        const rCur = Math.hypot(dxCenter, dzCenter);
        if (rCur >= 3.2 && rCur <= 8.2 && p.y <= 0.28) {
          const dTheta = turntableOmega * dt;
          const cosT = Math.cos(dTheta);
          const sinT = Math.sin(dTheta);
          nx = dxCenter * cosT + dzCenter * sinT;
          nz = -dxCenter * sinT + dzCenter * cosT - 0.5;
        }
        const maxArenaR = stageLayout.arenaRadius - 0.55;
        const dist = Math.hypot(nx, nz + 0.5);
        if (dist <= maxArenaR) {
          p.x = nx;
          p.z = nz;
        } else {
          const ang = Math.atan2(nx, nz + 0.5);
          p.x = Math.sin(ang) * maxArenaR;
          p.z = Math.cos(ang) * maxArenaR - 0.5;
        }
      } else {
        const maxHalfX = isHex ? 4.8 : isZigzag ? 4.8 : 3.65 * config.platformWidthScale;
        p.x = THREE.MathUtils.clamp(p.x + vx * dt, -maxHalfX, maxHalfX);

        const minAllowedZ =
          subjectId === 'math' && !isBoss && currentStageIndex < stageLayout.spots.length
            ? stageLayout.spots[currentStageIndex][2] + 1.05
            : stageLayout.minZ;
        p.z = THREE.MathUtils.clamp(p.z + vz * dt, minAllowedZ, 5.4);
      }

      // 互動 1：撞破可摧毀驚喜障礙箱（滾動衝刺／空中踩踏／護盾即可爆破！）
      stageLayout.crateSpots.forEach((cPos, ci) => {
        if (brokenCratesRef.current.has(ci)) return;
        const dx = p.x - cPos[0];
        const dz = p.z - cPos[2];
        const dist = Math.hypot(dx, dz);
        if (dist < 1.08 && p.y < 1.35) {
          if (isDashing || isBoosted || velY.current < -0.5 || p.y > 0.35 || shieldTimerRef.current > 0) {
            brokenCratesRef.current.add(ci);
            SoundService.playCoin();
            velY.current = Math.max(velY.current, 4.2);
            setBrokenCrates((prev) => (prev.includes(ci) ? prev : [...prev, ci]));
          } else {
            const nx = (dx / Math.max(0.05, dist)) * 4.5;
            const nz = (dz / Math.max(0.05, dist)) * 4.5;
            knockVec.current.set(nx, nz);
          }
        }
      });

      // 互動 2：踩下城市街道發光機關開關按鈕
      stageLayout.switchSpots.forEach((sPos, si) => {
        if (!pressedSwitchesRef.current.has(si) && Math.hypot(p.x - sPos[0], p.z - sPos[2]) < 1.15 && p.y < 0.7) {
          pressedSwitchesRef.current.add(si);
          SoundService.playFanfare();
          setPressedSwitches((prev) => (prev.includes(si) ? prev : [...prev, si]));
        }
      });

      // 互動 3：踢推巨大星星派對球＆滾進得分門
      const bp = ballPosRef.current;
      const bv = ballVelRef.current;
      const bdx = bp.x - p.x;
      const bdz = bp.z - p.z;
      const bdist = Math.hypot(bdx, bdz);
      if (bdist < 1.25 && p.y < 1.25) {
        const kickPower = isDashing ? 11.5 : 5.4;
        bv.set((bdx / Math.max(0.05, bdist)) * kickPower, (bdz / Math.max(0.05, bdist)) * kickPower);
        SoundService.playJump();
      }
      bp.x = THREE.MathUtils.clamp(bp.x + bv.x * dt, isArena ? -9.5 : -3.8, isArena ? 9.5 : 3.8);
      bp.z = THREE.MathUtils.clamp(bp.z + bv.y * dt, stageLayout.minZ + 1, isArena ? 11.5 : 4.8);
      bv.multiplyScalar(0.92);

      if (!ballScoredRef.current) {
        const gp = stageLayout.goalPos;
        if (Math.hypot(bp.x - gp[0], bp.z - gp[2]) < 1.55) {
          ballScoredRef.current = true;
          SoundService.playFanfare();
          setBallScored(true);
        }
      }

      // 果凍彈床彈跳檢測
      for (const pad of stageLayout.bouncePads) {
        if (Math.hypot(p.x - pad.x, p.z - pad.z) <= pad.radius && p.y <= pad.y + 0.4 && t - lastBounceRef.current > 0.35) {
          lastBounceRef.current = t;
          velY.current = config.bouncePower;
          jumpsUsedRef.current = 1;
          SoundService.playJump();
        }
      }

      // Ｑ彈碰碰柱安全碰撞彈開（開啟泡泡護盾時不受擊退！）
      for (const bmp of stageLayout.bumpers) {
        const dx = p.x - bmp.x;
        const dz = p.z - bmp.z;
        const dist = Math.hypot(dx, dz);
        if (dist < bmp.radius + 0.45 && p.y < 1.25 && t - lastBumperRef.current > 0.25) {
          lastBumperRef.current = t;
          if (shieldTimerRef.current <= 0) {
            const pushX = (dx / Math.max(0.05, dist)) * 7.5;
            const pushZ = (dz / Math.max(0.05, dist)) * 7.5;
            knockVec.current.set(pushX, pushZ);
            velY.current = Math.max(velY.current, 5.2);
          }
          SoundService.playJump();
        }
      }

      // 旋轉大擺錘Ｑ彈跳躍閃避判定（支援二段跳越過，或開泡泡護盾無傷穿過）
      for (const sw of stageLayout.sweepers) {
        if (p.y < sw.pivotY + 0.72 && t - lastBumperRef.current > 0.35) {
          const ang = t * sw.speed + sw.phase;
          const tipX = sw.pivotX + Math.cos(ang) * sw.radius;
          const tipZ = sw.pivotZ - Math.sin(ang) * sw.radius;
          const abx = tipX - sw.pivotX;
          const abz = tipZ - sw.pivotZ;
          const apx = p.x - sw.pivotX;
          const apz = p.z - sw.pivotZ;
          const abLen2 = abx * abx + abz * abz;
          const proj = THREE.MathUtils.clamp((apx * abx + apz * abz) / Math.max(0.01, abLen2), 0, 1);
          const closestX = sw.pivotX + proj * abx;
          const closestZ = sw.pivotZ + proj * abz;
          const d = Math.hypot(p.x - closestX, p.z - closestZ);
          if (d < 0.65 && shieldTimerRef.current <= 0) {
            lastBumperRef.current = t;
            const tangentX = -Math.sin(ang) * Math.sign(sw.speed) * 6.5;
            const tangentZ = -Math.cos(ang) * Math.sign(sw.speed) * 6.5;
            knockVec.current.set(tangentX, tangentZ);
            velY.current = 5.8;
            SoundService.playJump();
          }
        }
      }

      // 蜂巢六角地磚狀態機更新（警告閃爍 0.62 秒 -> 掉落 2.4 秒 -> 重新長回）
      if (isHex) {
        hexStateMapRef.current.forEach((st, id) => {
          st.timer -= dt;
          if (st.status === 'warning' && st.timer <= 0) {
            st.status = 'dropped';
            st.timer = 2.4;
          } else if (st.status === 'dropped' && st.timer <= 0) {
            hexStateMapRef.current.delete(id);
          }
        });
      }

      // 計算當下真實立足高度（支援懸空浮島、同步升降雲梯、以及可掉落蜂巢六角磚）
      let activeFloorY = 0.08;
      if (isHex) {
        let onSupport = p.z >= 2.0 && Math.abs(p.x) <= 4.5;
        if (p.z <= stageLayout.minZ + 2.7 && Math.abs(p.x) <= 4.5) onSupport = true;

        for (const tile of stageLayout.hexTiles) {
          const st = hexStateMapRef.current.get(tile.id);
          if (st?.status === 'dropped') continue;
          if (Math.hypot(p.x - tile.x, p.z - tile.z) <= 1.66) {
            onSupport = true;
            if (!tile.isCheckpoint && !st && p.y <= 0.24) {
              hexStateMapRef.current.set(tile.id, { status: 'warning', timer: 0.62 });
            }
          }
        }
        activeFloorY = onSupport && p.y >= -0.35 ? 0.08 : -6.0;
      } else if (isZigzag) {
        let floorSupport = -6.0;
        const onStartDeck = p.z >= 1.9 && Math.abs(p.x) <= 4.6;
        const onFinishDeck = p.z <= stageLayout.minZ + 2.8 && Math.abs(p.x) <= 4.6;
        if ((onStartDeck || onFinishDeck) && p.y >= -0.35) {
          floorSupport = Math.max(floorSupport, 0.08);
        }
        for (const sp of stageLayout.spots) {
          if (Math.hypot(p.x - sp[0], p.z - sp[2]) <= 2.68 && p.y >= -0.35) {
            floorSupport = Math.max(floorSupport, 0.08);
          }
        }
        for (const cb of stageLayout.cloudBridges) {
          if (Math.hypot(p.x - cb.x, p.z - cb.z) <= cb.radius + 0.12 && p.y >= -0.35) {
            floorSupport = Math.max(floorSupport, 0.08);
          }
        }
        for (const elev of stageLayout.elevators) {
          if (Math.abs(p.x - elev.x) <= 1.75 && Math.abs(p.z - elev.z) <= 1.75) {
            const elevTop = getElevatorHeight(t, elev.speed, elev.phase);
            if (p.y >= elevTop - 0.5) {
              floorSupport = Math.max(floorSupport, elevTop);
            }
          }
        }
        activeFloorY = floorSupport;
      }

      // 支援「二段跳躍＋空中前空翻旋轉」！
      if (worldInputRef.current.jumpRequested) {
        worldInputRef.current.jumpRequested = false;
        if (p.y <= activeFloorY + 0.2) {
          velY.current = 8.4;
          jumpsUsedRef.current = 1;
          SoundService.playJump();
        } else if (jumpsUsedRef.current < 2) {
          velY.current = 7.6;
          jumpsUsedRef.current = 2;
          flipPitchRef.current = Math.PI * 2;
          SoundService.playJump();
        }
      }

      velY.current -= 20 * dt;
      p.y += velY.current * dt;
      if (p.y <= activeFloorY) {
        p.y = activeFloorY;
        velY.current = 0;
        jumpsUsedRef.current = 0;
        flipPitchRef.current = 0;
      } else if (flipPitchRef.current > 0) {
        flipPitchRef.current = Math.max(0, flipPitchRef.current - dt * 13);
      }

      // 懸空跌落安全雲朵救起機制：即時回到最近安全檢查點，好玩又不卡關！
      if ((isHex || isZigzag) && p.y < -1.85) {
        const safeIdx = Math.max(0, currentStageIndex - 1);
        const safePos = currentStageIndex > 0 && stageLayout.spots[safeIdx] ? stageLayout.spots[safeIdx] : startPos;
        p.set(safePos[0], 0.6, safePos[2]);
        velY.current = 2.2;
        jumpsUsedRef.current = 0;
        knockVec.current.set(0, 0);
        SoundService.playJump();
      }

      // 收集沿途金幣（以 Ref 同步去重避免連續幀重複觸發音效）
      stageLayout.coinSpots.forEach((cPos, ci) => {
        if (!collectedCoinsRef.current.has(ci) && Math.hypot(p.x - cPos[0], p.z - cPos[2]) < 1.15) {
          collectedCoinsRef.current.add(ci);
          SoundService.playCoin();
          setCollectedCoins((prev) => (prev.includes(ci) ? prev : [...prev, ci]));
        }
      });

      // 抵達目前目標關卡台自動展開題目面板
      const targetPos = stageLayout.spots[currentStageIndex];
      if (
        targetPos &&
        Math.hypot(p.x - targetPos[0], p.z - targetPos[2]) < 1.85 &&
        triggeredRef.current !== currentStageIndex
      ) {
        triggeredRef.current = currentStageIndex;
        onTriggerStage(currentStageIndex);
      }
    }

    if (visualRef.current) {
      visualRef.current.position.copy(p);
      visualRef.current.rotation.y = THREE.MathUtils.lerp(visualRef.current.rotation.y, facing.current, 0.24);
    }
    if (mascotSpinRef.current) {
      mascotSpinRef.current.rotation.x = spinPitchRef.current + flipPitchRef.current;
    }

    // 鏡頭只追蹤玩家本身，不累加前一個鏡頭位置或下一個關卡目標，避免長距離移動時逐步偏航。
    // 使用 delta-based exponential damping，讓追蹤速度不受裝置 FPS 影響；踩格長賽道採較遠視角。
    const cameraHeight = isHex ? 6.35 : 5.2;
    const cameraDistance = isHex ? 10.4 : 8.8;
    cameraGoalRef.current.set(p.x, p.y + cameraHeight, p.z + cameraDistance);
    cameraLookTargetRef.current.set(p.x, p.y + 0.82, p.z - (isHex ? 1.35 : 1.1));
    camera.up.set(0, 1, 0);
    const followAlpha = 1 - Math.exp(-(isHex ? 11 : 9) * dt);
    camera.position.lerp(cameraGoalRef.current, followAlpha);
    camera.lookAt(cameraLookTargetRef.current);
  });

  const { palette } = config;
  const courseCenterZ = (6.0 + stageLayout.minZ) / 2;
  const courseLen = 6.0 - stageLayout.minZ + 2.0;

  return (
    <>
      {/* 玩家操控的專屬蛋仔本體＋翻滾特效環與泡泡護盾球 */}
      <group ref={visualRef} position={startPos}>
        <group ref={mascotSpinRef}>
          <ChibiBeanMascot appearance={appearance} scale={0.92} isMoving={moving} />
        </group>
        {dashActiveUI && (
          <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.85, 0.08, 8, 22]} />
            <meshBasicMaterial color="#FF78B4" transparent opacity={0.8} />
          </mesh>
        )}
        {shieldActiveUI && (
          <mesh position={[0, 0.86, 0]}>
            <sphereGeometry args={[1.08, 24, 20]} />
            <meshStandardMaterial
              color="#75EAFF"
              emissive="#3EC8FF"
              emissiveIntensity={0.45}
              transparent
              opacity={0.34}
              roughness={0.08}
            />
          </mesh>
        )}
      </group>

      {/* 下沉整齊排列的城市公園大道、斑馬線、商店、行道樹與巡航巴士背景 */}
      <CityBoulevard3D minZ={stageLayout.minZ} spanLength={stageLayout.span} isArena={isArena} />

      {/* 遠景天際線：星願大城堡、望遠天文圓頂、高空瀑布浮空島與飛船（全面退開主賽道，清爽不擋視線） */}
      <GrandStarCastle3D position={[0, -2.35, stageLayout.minZ - 26]} scale={0.95} />
      <ObservatoryDomeBuilding3D position={[24, -2.0, stageLayout.minZ - 14]} scale={0.84} rotationY={-0.6} />
      <WaterfallSkyIsland3D position={[-23, 6.4, stageLayout.minZ * 0.45 - 6]} scale={0.85} phase={0.4} withTower />
      <WaterfallSkyIsland3D position={[23, 7.0, stageLayout.minZ * 0.55 - 8]} scale={0.8} phase={2.1} withTower={false} />
      <CandyAirship3D position={[-16, 10.6, stageLayout.minZ * 0.42]} scale={0.78} />
      <EggyThemeScenery
        decorTheme={config.decorTheme}
        palette={palette}
        spanLength={stageLayout.span}
        isArena={isArena}
      />

      {/* ====== 版型 A：蛋仔圓形大轉盤／旋轉擺錘競技場 ====== */}
      {isArena && (
        <group>
          {/* 外圍主圓盤底盤 */}
          <mesh position={[0, -0.35, -0.5]} receiveShadow>
            <cylinderGeometry args={[stageLayout.arenaRadius, stageLayout.arenaRadius + 0.5, 0.7, 56]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.62} />
          </mesh>
          {/* 動態旋轉中圈轉盤帶（可視化轉動與真實帶動玩家旋轉同步） */}
          <group ref={turntableRef} position={[0, 0.02, -0.5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[3.2, 8.2, 56]} />
              <meshStandardMaterial color={palette.floorAlt} roughness={0.5} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((spokeIdx) => {
              const ang = (spokeIdx / 6) * Math.PI * 2;
              return (
                <mesh
                  key={`spoke_${spokeIdx}`}
                  position={[Math.cos(ang) * 5.7, 0.015, Math.sin(ang) * 5.7]}
                  rotation={[0, -ang, 0]}
                >
                  <boxGeometry args={[4.4, 0.02, 0.42]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.22} />
                </mesh>
              );
            })}
          </group>
          {/* 外圈霓虹發光護邊環 */}
          <mesh position={[0, 0.03, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[stageLayout.arenaRadius - 0.35, stageLayout.arenaRadius, 56]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.45} />
          </mesh>
          <ArenaCenterpiece
            subjectId={subjectId}
            decorTheme={config.decorTheme}
            isBoss={isBoss}
            extraMetric={extraMetric}
          />
          <EggyStartLine position={[0, 0.01, 11.4]} palette={palette} />
          <EggyFinishArch position={[0, 0, -13.0]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 B & E：直線糖果競速 / 齒輪輸送工坊 ====== */}
      {!isArena && !isZigzag && !isHex && (
        <group>
          <mesh position={[0, -0.3, courseCenterZ]} receiveShadow>
            <boxGeometry args={[7.4 * config.platformWidthScale, 0.6, courseLen]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.02, courseCenterZ]} receiveShadow>
            <boxGeometry args={[2.5, 0.04, courseLen - 2.4]} />
            <meshStandardMaterial color={palette.carpet} roughness={0.7} />
          </mesh>
          {/* 霓虹側邊亮條護邊 */}
          <mesh position={[-3.7 * config.platformWidthScale, 0.05, courseCenterZ]}>
            <boxGeometry args={[0.28, 0.16, courseLen]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[3.7 * config.platformWidthScale, 0.05, courseCenterZ]}>
            <boxGeometry args={[0.28, 0.16, courseLen]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.35} />
          </mesh>
          <EggyStartLine position={[0, 0.02, 3.6]} palette={palette} />
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1.8]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 C：蜂巢六角踩格子生存戰（移除底部假實心地板，真實懸空會警告並掉落！） ====== */}
      {isHex && (
        <group>
          {/* 起點寬敞出發廣場 */}
          <mesh position={[0, -0.2, 4.0]} receiveShadow>
            <boxGeometry args={[9.0, 0.42, 4.2]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.55} />
          </mesh>
          <EggyStartLine position={[0, 0.02, 3.6]} palette={palette} />

          {/* 蜂巢可掉落六角磚矩陣 */}
          {stageLayout.hexTiles.map((tile) => (
            <EggyHexTile3D key={tile.id} tile={tile} stateMapRef={hexStateMapRef} />
          ))}

          {/* 終點頒獎安全廣場 */}
          <mesh position={[0, -0.2, stageLayout.minZ + 1.1]} receiveShadow>
            <boxGeometry args={[9.0, 0.42, 3.6]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.55} />
          </mesh>
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1.4]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 D：雲端梅花浮島 / 升降雲梯 / 披薩扇形島（真實懸空浮島跳躍！） ====== */}
      {isZigzag && (
        <group>
          {/* 起點出發雲島廣場 */}
          <mesh position={[0, -0.2, 4.0]} receiveShadow>
            <boxGeometry args={[9.2, 0.42, 4.2]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.55} />
          </mesh>
          <EggyStartLine position={[0, 0.02, 3.6]} palette={palette} />

          {stageLayout.cloudBridges.map((cb, idx) => (
            <mesh key={`cbridge_${idx}`} position={[cb.x, -0.14, cb.z]} receiveShadow>
              <cylinderGeometry args={[cb.radius, cb.radius + 0.14, 0.36, 24]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
            </mesh>
          ))}

          {stageLayout.spots.map((sp, i) => (
            <group key={`island_${i}`}>
              {config.decorTheme === 'sectors' ? (
                <mesh position={[sp[0], -0.14, sp[2]]} rotation={[0, i % 2 === 0 ? -0.4 : 0.4, 0]} receiveShadow>
                  <cylinderGeometry args={[2.6, 2.6, 0.42, 26, 1, false, 0, Math.PI * 1.1]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#FF8B3D' : '#FFD243'} roughness={0.45} />
                </mesh>
              ) : (
                <mesh position={[sp[0], -0.14, sp[2]]} receiveShadow>
                  <cylinderGeometry args={[2.55, 2.7, 0.4, 26]} />
                  <meshStandardMaterial color={i % 2 === 0 ? palette.floorMain : palette.floorAlt} roughness={0.5} />
                </mesh>
              )}
            </group>
          ))}

          {stageLayout.elevators.map((elev, idx) => (
            <MovingElevatorTile
              key={`elev_${idx}`}
              x={elev.x}
              z={elev.z}
              speed={elev.speed}
              phase={elev.phase}
              color="#FFFFFF"
              trimColor={palette.trimNeon}
            />
          ))}

          {/* 終點頒獎雲端平台 */}
          <mesh position={[0, -0.2, stageLayout.minZ + 1.2]} receiveShadow>
            <boxGeometry args={[9.2, 0.42, 3.6]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.55} />
          </mesh>
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1.4]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* 可撞破障礙箱、發光踩踏開關、可推巨型星星球與得分門 */}
      {stageLayout.crateSpots.map((pos, ci) => (
        <BreakableCrate3D key={`crate_${ci}`} position={pos} broken={brokenCrates.includes(ci)} />
      ))}

      {stageLayout.switchSpots.map((pos, si) => (
        <CityFloorSwitch3D key={`switch_${si}`} position={pos} pressed={pressedSwitches.includes(si)} />
      ))}

      <PushableStarBall3D ballPosRef={ballPosRef} ballVelRef={ballVelRef} scored={ballScored} />
      <GoalRingZone3D position={stageLayout.goalPos} scored={ballScored} />

      {/* 互動機關可視實體：加速能量門、果凍彈床、雙向輸送帶、碰碰柱與旋轉擺錘 */}
      {stageLayout.boostArches.map((arch, i) => (
        <EggyBoostArch key={`arch_${i}`} position={[arch.x, 0, arch.z]} accentColor={palette.trimNeon} />
      ))}

      {stageLayout.bouncePads.map((pad, i) => (
        <EggyBouncePad key={`pad_${i}`} position={[pad.x, pad.y, pad.z]} color={palette.trimNeon} />
      ))}

      {stageLayout.conveyors.map((belt, i) => (
        <EggyConveyorStrip
          key={`belt_${i}`}
          position={[belt.x, 0.02, belt.z]}
          width={belt.halfW * 2}
          length={belt.halfL * 2}
          dirZ={belt.dirZ}
          accentColor={palette.trimNeon}
        />
      ))}

      {stageLayout.bumpers.map((bmp, i) => (
        <CandyBumperPillar key={`bmp_${i}`} position={[bmp.x, 0, bmp.z]} color={palette.floorAlt} />
      ))}

      {stageLayout.sweepers.map((sw, i) => (
        <EggySweeperBar
          key={`sw_${i}`}
          pivot={[sw.pivotX, sw.pivotY, sw.pivotZ]}
          radius={sw.radius}
          speed={sw.speed}
          phase={sw.phase}
          barColor={i % 2 === 0 ? '#FF5E7E' : '#64B5FF'}
        />
      ))}

      {/* 沿途旋轉金幣（僅已實際拾取的金幣才會消失，確保可真實完成金幣任務） */}
      {stageLayout.coinSpots.map((pos, idx) => (
        <CollectibleEggyCoin
          key={`coin_${idx}`}
          position={pos}
          collected={collectedCoins.includes(idx)}
        />
      ))}

      {/* 各關卡科目互動題目台 */}
      {stageLayout.spots.map((pos, idx) => (
        <SubjectStageMarker
          key={`stage_${idx}`}
          pos={pos}
          idx={idx}
          subjectId={subjectId}
          isBoss={isBoss}
          solved={idx < currentStageIndex}
          active={idx === currentStageIndex}
          onTrigger={() => onTriggerStage(idx)}
        />
      ))}
    </>
  );
};

/** 統一蛋仔派對 3D 冒險關卡舞台（依科目×章節×難易度自動切換玩法與美術） */
export const EggyPartyStage3D: React.FC<EggyPartyStage3DProps> = (props) => {
  const { save } = useGame();
  return (
    <div className="w-full h-full">
      <Canvas onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }} shadows={save?.settings.graphicsQuality !== 'low'} dpr={save?.settings.graphicsQuality === 'high' ? [1, 2] : save?.settings.graphicsQuality === 'balanced' ? [1, 1.5] : 1} camera={{ position: [0, 4.4, 10], fov: 46 }}>
        <GraphicsQualityController quality={save?.settings.graphicsQuality || 'high'} />
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={[props.config.palette.skyBg]} />
        <fog attach="fog" args={[props.config.palette.fogColor, 42, 138]} />
        <ambientLight intensity={0.55} color="#FFFDF5" />
        <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
        <directionalLight position={[12, 22, 14]} intensity={1.35} color="#FFF7DC" castShadow />
        <Suspense fallback={null}>
          <EggyStageController {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
};
