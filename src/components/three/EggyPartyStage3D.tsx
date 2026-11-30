import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId } from '../../types/learniverse';
import { EggyStageConfig } from '../../data/eggyStageMatrix';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';
import {
  CandyBumperPillar,
  EggyBouncePad,
  EggyConveyorStrip,
  EggyFinishArch,
  EggySweeperBar,
  EggyThemeScenery,
} from './EggyDecorProps3D';
import {
  CandyAirship3D,
  GrandStarCastle3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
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

/** 升降浮空雲梯跳台元件 */
const MovingElevatorTile: React.FC<{
  basePos: [number, number, number];
  speed: number;
  phase: number;
  color: string;
  trimColor: string;
}> = ({ basePos, speed, phase, color, trimColor }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = basePos[1] + Math.sin(clock.getElapsedTime() * speed + phase) * 0.55;
    }
  });
  return (
    <group ref={ref} position={basePos}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[2.6, 0.38, 2.6]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[2.72, 0.12, 2.72]} />
        <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.25} />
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

/** 蛋仔派對核心場景控制器（統合果凍彈床、輸送帶、碰碰柱、擺錘與升降平台物理互動） */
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
  const stageCount = Math.max(1, totalStages);

  // 依據蛋仔地形版型計算每一關的座標、彈床區、輸送帶、碰碰柱、擺錘、木箱與踩踏開關
  const stageLayout = useMemo(() => {
    const spots: Array<[number, number, number]> = [];
    const bouncePads: BouncePadZone[] = [];
    const conveyors: ConveyorZone[] = [];
    const bumpers: BumperZone[] = [];
    const sweepers: SweeperZone[] = [];
    const coinSpots: Array<[number, number, number]> = [];
    const crateSpots: Array<[number, number, number]> = [];
    const switchSpots: Array<[number, number, number]> = [];

    if (isArena) {
      for (let i = 0; i < stageCount; i++) {
        const ang = (i / Math.max(1, stageCount)) * Math.PI * 1.55 - Math.PI * 0.775;
        spots.push([Math.sin(ang) * 5.8, 0, -Math.cos(ang) * 5.8 - 0.5]);
        coinSpots.push([Math.sin(ang) * 3.8, 1.15, -Math.cos(ang) * 3.8 - 0.5]);
        if (i % 2 === 0) {
          switchSpots.push([Math.sin(ang) * 4.4, 0, -Math.cos(ang) * 4.4 + 0.6]);
        } else {
          crateSpots.push([Math.sin(ang) * 4.4, 0, -Math.cos(ang) * 4.4 - 0.2]);
        }
      }
      if (config.hasSweepers) {
        sweepers.push({ pivotX: 0, pivotY: 0, pivotZ: -0.5, radius: 5.5, speed: config.obstacleSpeed * 1.05, phase: 0 });
        if (isBoss || config.obstacleSpeed >= 1.5) {
          sweepers.push({
            pivotX: 0,
            pivotY: 0,
            pivotZ: -0.5,
            radius: 3.4,
            speed: -config.obstacleSpeed * 1.35,
            phase: Math.PI,
          });
        }
      }
      if (config.hasBumpers) {
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + 0.4;
          bumpers.push({ x: Math.cos(a) * 3.1, z: Math.sin(a) * 3.1 - 0.5, radius: 0.62 });
        }
      }
      bouncePads.push({ x: -3.2, z: 3.8, y: 0, radius: 1.0 });
      bouncePads.push({ x: 3.2, z: 3.8, y: 0, radius: 1.0 });
      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [-1.8, 0.72, 2.8] as [number, number, number],
        goalPos: [2.4, 0, 2.8] as [number, number, number],
        minZ: -9.5,
        span: 15,
      };
    }

    const stepZ = isZigzag ? 5.6 : 7.0;
    for (let i = 0; i < stageCount; i++) {
      const z = isZigzag ? 1.5 - i * stepZ : -(i + 1) * stepZ;
      const x = isZigzag ? (i % 2 === 0 ? -2.6 : 2.6) : isHex ? (i % 3 === 0 ? -2.6 : i % 3 === 1 ? 0 : 2.6) : 0;
      spots.push([x, 0, z]);

      const midZ = z + stepZ * 0.52;
      const midX = isZigzag ? 0 : x * 0.5;
      coinSpots.push([midX, 1.35, midZ]);

      if (i % 2 === 0) {
        crateSpots.push([midX - 1.2, 0, midZ]);
        crateSpots.push([midX + 1.2, 0, midZ]);
      } else {
        switchSpots.push([midX + (i % 3 === 1 ? -1.8 : 1.8), 0, midZ]);
      }

      if (config.hasConveyors && i % 2 === 0) {
        conveyors.push({ x: midX, z: midZ, halfW: 1.7, halfL: 2.3, dirZ: -1 });
      } else if (config.mechanic === 'bounce_rush' || i % 3 === 1) {
        bouncePads.push({ x: midX, z: midZ, y: 0, radius: 1.05 });
      }

      if (config.hasBumpers && !isZigzag) {
        bumpers.push({ x: i % 2 === 0 ? -1.35 : 1.35, z: midZ, radius: 0.58 });
      }

      if (config.hasSweepers && i < stageCount - 1 && i % 2 === 0) {
        sweepers.push({
          pivotX: 0,
          pivotY: 0,
          pivotZ: midZ,
          radius: 3.0,
          speed: (i % 4 === 0 ? 1 : -1) * config.obstacleSpeed * 1.25,
          phase: i * 1.1,
        });
      }
    }

    const endZ = isZigzag ? 1.5 - stageCount * stepZ : -(stageCount + 1) * stepZ;
    return {
      spots,
      bouncePads,
      conveyors,
      bumpers,
      sweepers,
      coinSpots,
      crateSpots,
      switchSpots,
      ballStart: [-1.4, 0.72, -1.8] as [number, number, number],
      goalPos: [1.8, 0, -4.5] as [number, number, number],
      minZ: endZ,
      span: Math.abs(endZ) + 6,
    };
  }, [config, isArena, isZigzag, isHex, isBoss, stageCount]);

  const startPos: [number, number, number] = isArena ? [0, 0.1, 6.2] : [0, 0.1, 3.2];
  const playerPos = useRef(new THREE.Vector3(...startPos));
  const velY = useRef(0);
  const jumpsUsedRef = useRef(0);
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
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
  const { camera } = useThree();
  const { worldInputRef } = useGame();

  useEffect(() => {
    onActionStatsChange?.({
      crates: brokenCrates.length,
      switches: pressedSwitches.length,
      goals: ballScored ? 1 : 0,
      coins: collectedCoins.length,
    });
  }, [brokenCrates.length, pressedSwitches.length, ballScored, collectedCoins.length, onActionStatsChange]);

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
        onTriggerStage(currentStageIndex);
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
  }, [isModalOpen, worldInputRef, onTriggerStage, currentStageIndex]);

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
      let vx = 0;
      let vz = 0;
      const len = Math.hypot(ix, iz);
      if (len > 0.08) {
        const moveSpeed = isDashing ? 13.0 : 5.8;
        vx = (ix / Math.max(1, len)) * moveSpeed;
        vz = (-iz / Math.max(1, len)) * moveSpeed;
        facing.current = Math.atan2(vx, vz);
        if (!moving) setMoving(true);
      } else if (isDashing) {
        vx = Math.sin(facing.current) * 12.6;
        vz = Math.cos(facing.current) * 12.6;
        if (!moving) setMoving(true);
      } else if (moving) {
        setMoving(false);
      }

      // 蛋仔加速輸送帶推動力
      for (const belt of stageLayout.conveyors) {
        if (Math.abs(p.x - belt.x) <= belt.halfW && Math.abs(p.z - belt.z) <= belt.halfL && p.y <= 0.35) {
          vz += belt.dirZ * 3.1;
        }
      }

      // 衰減彈性碰碰桿反彈殘餘速度
      vx += knockVec.current.x;
      vz += knockVec.current.y;
      knockVec.current.multiplyScalar(0.86);

      if (isArena) {
        const nx = p.x + vx * dt;
        const nz = p.z + vz * dt;
        const dist = Math.hypot(nx, nz + 0.5);
        if (dist <= 8.5) {
          p.x = nx;
          p.z = nz;
        } else {
          const ang = Math.atan2(nx, nz + 0.5);
          p.x = Math.sin(ang) * 8.4;
          p.z = Math.cos(ang) * 8.4 - 0.5;
        }
      } else {
        const maxHalfX = isHex ? 4.4 : isZigzag ? 4.4 : 3.2 * config.platformWidthScale;
        p.x = THREE.MathUtils.clamp(p.x + vx * dt, -maxHalfX, maxHalfX);

        const minAllowedZ =
          subjectId === 'math' && !isBoss && currentStageIndex < stageLayout.spots.length
            ? stageLayout.spots[currentStageIndex][2] + 1.05
            : stageLayout.minZ;
        p.z = THREE.MathUtils.clamp(p.z + vz * dt, minAllowedZ, 4.6);
      }

      // 互動 1：撞破可摧毀驚喜障礙箱（滾動衝刺／空中踩踏／護盾即可爆破！）
      stageLayout.crateSpots.forEach((cPos, ci) => {
        if (brokenCratesRef.current.has(ci)) return;
        const dx = p.x - cPos[0];
        const dz = p.z - cPos[2];
        const dist = Math.hypot(dx, dz);
        if (dist < 1.08 && p.y < 1.35) {
          if (isDashing || velY.current < -0.5 || p.y > 0.35 || shieldTimerRef.current > 0) {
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
      bp.x = THREE.MathUtils.clamp(bp.x + bv.x * dt, -3.5, 3.5);
      bp.z = THREE.MathUtils.clamp(bp.z + bv.y * dt, stageLayout.minZ + 1, 3.8);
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

      // 計算當下立足高度（支援雲端升降浮台即時載著蛋仔上下移動）
      let activeFloorY = 0.08;
      if (isZigzag && config.hasElevators) {
        stageLayout.spots.forEach((sp, i) => {
          if (i < stageCount - 1) {
            const ez = sp[2] - 2.8;
            if (Math.abs(p.x) <= 1.35 && Math.abs(p.z - ez) <= 1.35) {
              const elevTop = 0.27 + Math.sin(t * config.obstacleSpeed * 1.4 + i * 1.3) * 0.55;
              if (p.y >= elevTop - 0.36) {
                activeFloorY = Math.max(activeFloorY, elevTop);
              }
            }
          }
        });
      }

      // 支援「二段跳躍＋空中前空翻旋轉」！
      if (worldInputRef.current.jumpRequested) {
        worldInputRef.current.jumpRequested = false;
        if (p.y <= activeFloorY + 0.16) {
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

    const nextTarget = stageLayout.spots[currentStageIndex] || [0, 0, -4];
    camera.position.lerp(new THREE.Vector3(p.x * 0.52, p.y + 4.1, p.z + 7.1), 0.12);
    camera.lookAt(
      THREE.MathUtils.lerp(p.x, nextTarget[0], 0.28),
      p.y + 1.0,
      THREE.MathUtils.lerp(p.z - 2.6, nextTarget[2], 0.35)
    );
  });

  const { palette } = config;
  const courseCenterZ = (4 + stageLayout.minZ) / 2;
  const courseLen = Math.abs(stageLayout.minZ) + 10;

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

      {/* 城市大道、斑馬線、雙側商店、紅綠燈、行道樹與巡航巴士背景 */}
      <CityBoulevard3D minZ={stageLayout.minZ} spanLength={stageLayout.span} isArena={isArena} />

      {/* 各章節專屬豪華造景群＋遠方星願大城堡、櫻花與瀑布浮空島天際線 */}
      <GrandStarCastle3D position={[0, -1.5, stageLayout.minZ - 16]} scale={0.92} />
      <ObservatoryDomeBuilding3D position={[17, -1.2, stageLayout.minZ - 10]} scale={0.85} rotationY={-0.6} />
      <WaterfallSkyIsland3D position={[-17, 5.2, stageLayout.minZ * 0.45 - 6]} scale={0.85} phase={0.4} withTower />
      <WaterfallSkyIsland3D position={[17, 6.0, stageLayout.minZ * 0.55 - 8]} scale={0.8} phase={2.1} withTower={false} />
      <CandyAirship3D position={[-12, 8.2, stageLayout.minZ * 0.35]} scale={0.78} />
      <SakuraTree3D position={[-8.6, -0.5, 2.5]} scale={0.78} />
      <SakuraTree3D position={[8.6, -0.5, 2.5]} scale={0.78} />
      <EggyThemeScenery
        decorTheme={config.decorTheme}
        palette={palette}
        spanLength={stageLayout.span}
        isArena={isArena}
      />

      {/* ====== 版型 A：圓形大轉盤／旋轉擺錘／皇冠擂台 ====== */}
      {isArena && (
        <group>
          <mesh position={[0, -0.35, -0.5]} receiveShadow>
            <cylinderGeometry args={[9.0, 9.5, 0.7, 44]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.02, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[5.4, 8.7, 44]} />
            <meshStandardMaterial color={palette.floorAlt} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.03, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[8.75, 9.05, 44]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.45} />
          </mesh>
          <ArenaCenterpiece
            subjectId={subjectId}
            decorTheme={config.decorTheme}
            isBoss={isBoss}
            extraMetric={extraMetric}
          />
          <EggyFinishArch position={[0, 0, -9.2]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 B：直線糖果競速 / 齒輪輸送工坊 ====== */}
      {!isArena && !isZigzag && !isHex && (
        <group>
          <mesh position={[0, -0.3, courseCenterZ]} receiveShadow>
            <boxGeometry args={[6.4 * config.platformWidthScale, 0.6, courseLen]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.02, courseCenterZ]} receiveShadow>
            <boxGeometry args={[2.3, 0.04, courseLen - 2]} />
            <meshStandardMaterial color={palette.carpet} roughness={0.7} />
          </mesh>
          {/* 霓虹側邊亮條護邊 */}
          <mesh position={[-3.2 * config.platformWidthScale, 0.05, courseCenterZ]}>
            <boxGeometry args={[0.25, 0.14, courseLen]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[3.2 * config.platformWidthScale, 0.05, courseCenterZ]}>
            <boxGeometry args={[0.25, 0.14, courseLen]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.35} />
          </mesh>
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 C：閃耀魔方踩格陣 ====== */}
      {isHex && (
        <group>
          {/* 底部安全彩網平台避免視覺鏤空 */}
          <mesh position={[0, -0.45, courseCenterZ]} receiveShadow>
            <boxGeometry args={[10.2, 0.35, courseLen + 2]} />
            <meshStandardMaterial color={palette.trimNeon} transparent opacity={0.25} />
          </mesh>
          {Array.from({ length: stageCount * 2 + 2 }).map((_, rIdx) =>
            [-2.8, 0, 2.8].map((colX, cIdx) => {
              const tileZ = 3.2 - rIdx * 3.4;
              const isIceSide = config.decorTheme === 'iceFire' && cIdx === 0;
              const isFireSide = config.decorTheme === 'iceFire' && cIdx === 2;
              const tileColor = isIceSide
                ? '#78DCFF'
                : isFireSide
                ? '#FF8C4C'
                : (rIdx + cIdx) % 2 === 0
                ? palette.floorMain
                : palette.floorAlt;
              return (
                <mesh key={`${rIdx}_${cIdx}`} position={[colX, -0.08, tileZ]} receiveShadow>
                  <cylinderGeometry args={[1.42, 1.48, 0.24, 6]} />
                  <meshStandardMaterial color={tileColor} roughness={0.45} />
                </mesh>
              );
            })
          )}
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1]} palette={palette} isBoss={isBoss} />
        </group>
      )}

      {/* ====== 版型 D：雲端梅花浮島 / 升降雲梯 / 披薩扇形島 ====== */}
      {isZigzag && (
        <group>
          <mesh position={[0, -0.45, courseCenterZ]} receiveShadow>
            <boxGeometry args={[9.4, 0.35, courseLen + 2]} />
            <meshStandardMaterial color={palette.floorMain} transparent opacity={0.55} />
          </mesh>
          {stageLayout.spots.map((sp, i) => (
            <group key={`island_${i}`}>
              {config.decorTheme === 'sectors' ? (
                <mesh position={[sp[0], -0.1, sp[2]]} rotation={[0, i % 2 === 0 ? -0.4 : 0.4, 0]} receiveShadow>
                  <cylinderGeometry args={[2.25, 2.25, 0.42, 24, 1, false, 0, Math.PI * 0.88]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#FF8B3D' : '#FFD243'} roughness={0.45} />
                </mesh>
              ) : (
                <mesh position={[sp[0], -0.1, sp[2]]} receiveShadow>
                  <cylinderGeometry args={[2.1, 2.3, 0.4, 22]} />
                  <meshStandardMaterial color={i % 2 === 0 ? palette.floorMain : palette.floorAlt} roughness={0.5} />
                </mesh>
              )}
              {config.hasElevators && i < stageCount - 1 && (
                <MovingElevatorTile
                  basePos={[0, 0.08, sp[2] - 2.8]}
                  speed={config.obstacleSpeed * 1.4}
                  phase={i * 1.3}
                  color="#FFFFFF"
                  trimColor={palette.trimNeon}
                />
              )}
            </group>
          ))}
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 1]} palette={palette} isBoss={isBoss} />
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

      {/* 互動機關可視實體：果凍彈床、輸送帶、碰碰柱與旋轉擺錘 */}
      {stageLayout.bouncePads.map((pad, i) => (
        <EggyBouncePad key={`pad_${i}`} position={[pad.x, pad.y, pad.z]} color={palette.trimNeon} />
      ))}

      {stageLayout.conveyors.map((belt, i) => (
        <EggyConveyorStrip
          key={`belt_${i}`}
          position={[belt.x, 0.02, belt.z]}
          width={belt.halfW * 2}
          length={belt.halfL * 2}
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

      {/* 沿途旋轉金幣 */}
      {stageLayout.coinSpots.map((pos, idx) => (
        <CollectibleEggyCoin
          key={`coin_${idx}`}
          position={pos}
          collected={collectedCoins.includes(idx) || idx < currentStageIndex}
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
  return (
    <div className="w-full h-full">
      <Canvas shadows camera={{ position: [0, 4.4, 10], fov: 46 }}>
        <color attach="background" args={[props.config.palette.skyBg]} />
        <fog attach="fog" args={[props.config.palette.fogColor, 30, 108]} />
        <ambientLight intensity={0.68} />
        <hemisphereLight args={['#FFFFFF', props.config.palette.skyBg, 0.96]} />
        <directionalLight position={[10, 18, 12]} intensity={1.32} castShadow />
        <Suspense fallback={null}>
          <EggyStageController {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
};
