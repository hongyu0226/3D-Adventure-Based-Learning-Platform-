import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { WebGLFallback } from './WebGLFallback';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId } from '../../types/learniverse';
import { EggyStageConfig, StageMissionStat } from '../../data/eggyStageMatrix';
import { createEggyStageLayout, CoursePlatformZone, HexTileZone, HexRuntimeState, getCourseLiftHeight } from './EggyStageLayout';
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
} from './EggyDecorProps3D';
import { EggyWorldCore3D, EggyWorldScenery3D } from './EggyWorldScenery3D';
import { EggyModeSetDressing3D } from './EggyModeSetDressing3D';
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
  missionStat?: StageMissionStat;
  extraMetric?: number;
  bossDamageCount?: number;
  bossAttackSignal?: number;
  onActionStatsChange?: (stats: EggyActionStats) => void;
  onTriggerStage: (stageIdx: number) => boolean | void;
}

/** 蜂巢生存戰單片可踩踏六角磚（支援安全警示閃爍與真實掉落重生） */
const EggyHexTile3D: React.FC<{
  tile: HexTileZone;
  stateMapRef: React.MutableRefObject<Map<string, HexRuntimeState>>;
}> = ({ tile, stateMapRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const baseColor = useMemo(() => new THREE.Color(tile.color), [tile.color]);
  const warnColor = useMemo(() => new THREE.Color('#FF9F1C'), []);
  const baseScale = useMemo(() => new THREE.Vector3(tile.width / 3.2, 1, tile.depth / 3.2), [tile.width, tile.depth]);

  useFrame(({ clock }) => {
    if (!groupRef.current || !matRef.current) return;
    const st = stateMapRef.current.get(tile.id);
    if (!st || st.status === 'idle') {
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -0.06, 0.28);
      const scale = THREE.MathUtils.lerp(groupRef.current.scale.y, 1, 0.25);
      groupRef.current.scale.set(baseScale.x * scale, baseScale.y * scale, baseScale.z * scale);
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
      const scale = THREE.MathUtils.lerp(groupRef.current.scale.y, 0.15, 0.2);
      groupRef.current.scale.set(baseScale.x * scale, baseScale.y * scale, baseScale.z * scale);
      matRef.current.emissiveIntensity = 0;
    }
  });

  return (
    <group ref={groupRef} position={[tile.x, -0.06, tile.z]} rotation={[0, tile.rotation, 0]} scale={[tile.width / 3.2, 1, tile.depth / 3.2]}>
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

/** 單元專屬路線平台：依平台形狀、旋轉角度與升降狀態建立不同的可走地形。 */
const CoursePlatform3D: React.FC<{
  platform: CoursePlatformZone;
  palette: EggyStageConfig['palette'];
}> = ({ platform, palette }) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current || !platform.moving) return;
    const liftHeight = getCourseLiftHeight(clock.getElapsedTime(), platform.moveSpeed, platform.movePhase);
    groupRef.current.position.y = liftHeight - 0.28;
  });

  const isRect = platform.shape === 'rect' || platform.shape === 'diamond';
  const radius = Math.min(platform.width, platform.depth) * 0.5;
  const segments = platform.shape === 'hex' ? 6 : platform.shape === 'octagon' ? 8 : platform.shape === 'triangle' ? 3 : 28;
  const baseY = platform.moving ? getCourseLiftHeight(0, platform.moveSpeed, platform.movePhase) - 0.28 : platform.y - 0.28;
  return (
    <group ref={groupRef} position={[platform.x, baseY, platform.z]} rotation={[0, platform.rotation, 0]} scale={isRect ? [1, 1, 1] : [platform.width / (radius * 2), 1, platform.depth / (radius * 2)]}>
      {isRect ? (
        <>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[platform.width, 0.56, platform.depth]} />
            <meshStandardMaterial color={palette.floorAlt} roughness={0.48} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.295, 0]}>
            <boxGeometry args={[platform.width * 0.91, 0.08, platform.depth * 0.9]} />
            <meshStandardMaterial color={platform.kind === 'question' ? palette.accent : palette.floorMain} roughness={0.42} />
          </mesh>
      {platform.kind !== 'start' && (
        <mesh position={[0, 0.355, 0]}>
          <boxGeometry args={[platform.width * 0.82, 0.035, 0.12]} />
          <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.3} />
        </mesh>
      )}
        </>
      ) : (
        <>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[radius, radius * 1.07, 0.56, segments]} />
            <meshStandardMaterial color={palette.floorAlt} roughness={0.48} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.295, 0]}>
            <cylinderGeometry args={[radius * 0.9, radius * 0.9, 0.08, segments]} />
            <meshStandardMaterial color={platform.kind === 'question' ? palette.accent : palette.floorMain} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius * 0.83, 0.065, 8, segments * 3]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.36} />
          </mesh>
        </>
      )}
      {platform.kind === 'question' && (
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 0.36, radius * 0.43, 28]} />
          <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
      )}
      {platform.moving && (
        <mesh position={[0, -0.02, 0]}>
          <torusGeometry args={[radius * 0.72, 0.055, 8, 28]} />
          <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.52} />
        </mesh>
      )}
    </group>
  );
};

/** 五科魔王本體：答對題目時會受擊震動、閃光；全部命中後倒下退場。 */
const BossGuardian3D: React.FC<{
  subjectId: SubjectId;
  playerAppearance: CharacterAppearance;
  damageCount: number;
  totalHealth: number;
}> = ({ subjectId, playerAppearance, damageCount, totalHealth }) => {
  const rootRef = useRef<THREE.Group>(null);
  const hitTimerRef = useRef(0);
  const previousDamageRef = useRef(damageCount);
  const defeated = damageCount >= totalHealth;
  const themedCostume: Record<SubjectId, Partial<CharacterAppearance>> = {
    chinese: { outfitId: 'outfit_paladin_gold', hatId: 'hat_knight_plume', accessoryId: 'acc_star_shield', backpackId: 'bag_red_cape', shoesId: 'shoes_knight_greaves' },
    english: { outfitId: 'outfit_pirate_captain', hatId: 'hat_pirate_captain', accessoryId: 'acc_pirate_gear', backpackId: 'bag_treasure_chest', shoesId: 'shoes_gold_boots' },
    math: { outfitId: 'outfit_archmage_star', hatId: 'hat_archmage_moon', accessoryId: 'acc_magic_wand', backpackId: 'bag_star_cape', shoesId: 'shoes_gold_boots' },
    social: { outfitId: 'outfit_forest_ranger', hatId: 'hat_forest_hood', accessoryId: 'acc_none', backpackId: 'bag_none', shoesId: 'shoes_brown_loafers' },
    science: { outfitId: 'outfit_cyber_mech', hatId: 'hat_cyber_visor', accessoryId: 'acc_laser_blade', backpackId: 'bag_mech_wings', shoesId: 'shoes_cyber_boots' },
  };
  const bossAppearance: CharacterAppearance = {
    ...playerAppearance,
    ...themedCostume[subjectId],
    expressionId: 'determined',
  };
  const theme = {
    chinese: { accent: '#E65B54', halo: '#FFD77A' },
    english: { accent: '#3D9FE5', halo: '#FFE08A' },
    math: { accent: '#9068E8', halo: '#E3C7FF' },
    social: { accent: '#47AD78', halo: '#D0F3A0' },
    science: { accent: '#3EC5D9', halo: '#B2F6FF' },
  }[subjectId];

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    if (damageCount > previousDamageRef.current) hitTimerRef.current = 0.48;
    previousDamageRef.current = damageCount;
    hitTimerRef.current = Math.max(0, hitTimerRef.current - delta);
    const time = clock.getElapsedTime();
    const recoil = hitTimerRef.current > 0 ? Math.sin(time * 48) * hitTimerRef.current * 0.18 : 0;
    rootRef.current.position.y = defeated ? 0.03 : Math.sin(time * 1.6) * 0.025;
    rootRef.current.rotation.y = Math.sin(time * 0.28) * 0.08;
    rootRef.current.rotation.z = defeated ? -0.72 : recoil;
    const pulse = hitTimerRef.current > 0 ? 1 + Math.sin(time * 34) * 0.035 : 1;
    rootRef.current.scale.setScalar((defeated ? 1.18 : 1) * pulse);
  });

  return (
    <group ref={rootRef} position={[0, 0.08, -0.6]}>
      <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.0, 2.16, 0.22, 48]} />
        <meshStandardMaterial color="#27385F" roughness={0.44} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.95, 0.095, 10, 48]} />
        <meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={0.3} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.56, 0.035, 8, 48]} />
        <meshStandardMaterial color={theme.halo} emissive={theme.halo} emissiveIntensity={0.18} />
      </mesh>
      {/* 魔王直接使用遊戲玩家的 ChibiBean 本體，放大並換上各科主題服裝。 */}
      <group position={[0, 0.2, 0]} scale={1.62}>
        <ChibiBeanMascot appearance={bossAppearance} scale={1.12} />
      </group>
      <mesh position={[0, 4.0, -0.08]}>
        <torusGeometry args={[0.76, 0.085, 8, 32]} />
        <meshStandardMaterial color={theme.halo} emissive={theme.halo} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 4.06, -0.08]}>
        <octahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={0.22} metalness={0.3} />
      </mesh>
    </group>
  );
};

/** 玩家走近魔王後在命中位置播放短暫的近身撞擊光效。 */
const BossAttackEffect3D: React.FC<{ signal: number; color: string }> = ({ signal, color }) => {
  const groupRef = useRef<THREE.Group>(null);
  const activeRef = useRef(false);
  const elapsedRef = useRef(0);
  const previousSignalRef = useRef(signal);
  useEffect(() => {
    if (signal !== previousSignalRef.current) {
      previousSignalRef.current = signal;
      elapsedRef.current = 0;
      activeRef.current = true;
      if (groupRef.current) groupRef.current.visible = true;
    }
  }, [signal]);
  useFrame((_, delta) => {
    if (!groupRef.current || !activeRef.current) return;
    elapsedRef.current += delta;
    // 等玩家走到魔王身前才播放命中爆光，不在行走途中提前放出特效。
    if (elapsedRef.current < 1.42) { groupRef.current.scale.setScalar(0.001); return; }
    const progress = THREE.MathUtils.clamp((elapsedRef.current - 1.42) / 0.48, 0, 1);
    const pulse = Math.sin(progress * Math.PI);
    groupRef.current.scale.setScalar(0.45 + pulse * 1.2);
    groupRef.current.rotation.y += delta * 2.8;
    if (progress >= 1) {
      activeRef.current = false;
      groupRef.current.visible = false;
    }
  });
  return <group ref={groupRef} visible={false} position={[0, 1.9, -0.6]}>
    <mesh><icosahedronGeometry args={[0.62, 1]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} metalness={0.35} roughness={0.2} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.94, 0.09, 10, 28]} /><meshStandardMaterial color="#FFF4A8" emissive="#FFCF45" emissiveIntensity={0.95} /></mesh>
    {Array.from({ length: 6 }, (_, index) => <mesh key={index} rotation={[0, index * Math.PI / 3, 0]} position={[Math.cos(index * Math.PI / 3) * 1.05, 0, Math.sin(index * Math.PI / 3) * 1.05]}><octahedronGeometry args={[0.16, 0]} /><meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.55} /></mesh>)}
  </group>;
};

/** 社會共識柱與自然巨型指南針核心（環形關卡專屬靜態中央造景） */
const ArenaCenterpiece: React.FC<{
  decorTheme: EggyStageConfig['decorTheme'];
  sceneId: string;
  palette: EggyStageConfig['palette'];
  isBoss?: boolean;
  extraMetric?: number;
}> = ({ decorTheme, sceneId, palette, isBoss, extraMetric = 65 }) => {

  if (isBoss || decorTheme === 'bossCrown') {
    const bossCore = sceneId.includes('chinese')
      ? <><mesh><torusGeometry args={[0.82, 0.2, 10, 24]} /><meshStandardMaterial color="#FF8A55" /></mesh><mesh position={[-0.72, 0.85, 0]}><coneGeometry args={[0.28, 1.05, 8]} /><meshStandardMaterial color="#FF8A55" /></mesh><mesh position={[0.72, 0.85, 0]}><coneGeometry args={[0.28, 1.05, 8]} /><meshStandardMaterial color="#FF8A55" /></mesh></>
      : null;
    return (
      <group position={[0, 0, -0.5]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[1.8, 2.05, 1.0, 28]} />
          <meshStandardMaterial color={sceneId.includes('english') ? '#4D9BFF' : sceneId.includes('math') ? '#8A70E8' : sceneId.includes('social') ? '#4ABF91' : sceneId.includes('science') ? '#42B8D8' : '#FF689B'} roughness={0.35} />
        </mesh>
        <group position={[0, 2.1, 0]}>
          {sceneId.includes('english') ? (
            <><mesh><boxGeometry args={[1.45, 0.85, 0.9]} /><meshStandardMaterial color="#C98743" /></mesh><mesh position={[0, 0.48, 0]} rotation={[0, 0, -0.12]}><boxGeometry args={[1.55, 0.18, 1.0]} /><meshStandardMaterial color="#FFD45B" /></mesh></>
          ) : sceneId.includes('math') ? (
            <><mesh><icosahedronGeometry args={[0.9, 1]} /><meshStandardMaterial color="#FFE05A" metalness={0.4} emissive="#E8A900" emissiveIntensity={0.4} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.25, 0.09, 8, 32]} /><meshStandardMaterial color="#63D8FF" emissive="#63D8FF" emissiveIntensity={0.5} /></mesh></>
          ) : sceneId.includes('social') ? (
            <><mesh><cylinderGeometry args={[0.12, 0.12, 1.7, 12]} /><meshStandardMaterial color="#FFD45B" /></mesh><mesh position={[0, 0.82, 0]}><boxGeometry args={[2.2, 0.16, 0.16]} /><meshStandardMaterial color="#FFD45B" /></mesh><mesh position={[-0.78, -0.05, 0]}><torusGeometry args={[0.42, 0.1, 8, 20]} /><meshStandardMaterial color="#62D8A8" /></mesh><mesh position={[0.78, -0.05, 0]}><torusGeometry args={[0.42, 0.1, 8, 20]} /><meshStandardMaterial color="#62D8A8" /></mesh></>
          ) : sceneId.includes('science') ? (
            <><mesh><cylinderGeometry args={[0.58, 0.58, 1.0, 18]} /><meshStandardMaterial color="#54D8FF" emissive="#239ACF" emissiveIntensity={0.55} /></mesh>{[-0.48, 0, 0.48].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.11, 8, 24]} /><meshStandardMaterial color="#C38BFF" emissive="#8A5BDB" emissiveIntensity={0.35} /></mesh>)}</>
          ) : (
            <><mesh><cylinderGeometry args={[0.85, 0.65, 0.6, 6]} /><meshStandardMaterial color="#FFD53D" metalness={0.5} roughness={0.2} emissive="#FFA800" emissiveIntensity={0.35} /></mesh>{bossCore}</>
          )}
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
        <group position={[0, 0.32, 0]}>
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

  // 環形關卡的中央地標也依單元切換，避免所有轉盤場景都出現相同三根柱子。
  return <EggyWorldCore3D sceneId={sceneId} palette={palette} position={[0, 0, -0.5]} scale={0.78 + (extraMetric / 100) * 0.12} />;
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
  missionStat,
  extraMetric,
  bossDamageCount = 0,
  bossAttackSignal = 0,
  onActionStatsChange,
  onTriggerStage,
}) => {
  const isArena = Boolean(isBoss || config.mechanic === 'boss_colosseum');
  const arenaSpokeCount = config.sceneId.includes('chinese') ? 8 : config.sceneId.includes('english') ? 5 : config.sceneId.includes('math') ? 10 : config.sceneId.includes('social') ? 4 : 12;
  const sequenceLength = Math.max(1, config.mechanicSequence?.length || 1);
  const sequenceSegmentSize = Math.ceil(Math.max(1, totalStages) / sequenceLength);
  const mechanicSequenceIndex = Math.min(sequenceLength - 1, Math.floor(currentStageIndex / sequenceSegmentSize));
  const currentStageMechanic = config.mechanicSequence?.[mechanicSequenceIndex] ?? config.mechanic;
  const isHex = currentStageMechanic === 'memory_tiles';
  // 舞台佈局由純函式產生，避免把座標規則與 3D 畫面控制耦合。
  const stageLayout = useMemo(() => createEggyStageLayout(config, totalStages, isBoss, missionStat), [config, totalStages, isBoss, missionStat]);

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
  const nextStageArmedRef = useRef(true);
  const lastBounceRef = useRef(0);
  const lastBumperRef = useRef(0);
  const turntableRef = useRef<THREE.Group>(null);
  const hexStateMapRef = useRef<Map<string, HexRuntimeState>>(new Map());
  const elevatorLastHeightRef = useRef<Map<string, number>>(new Map());

  const ballPosRef = useRef(new THREE.Vector3(...stageLayout.ballStart));
  const ballVelRef = useRef(new THREE.Vector2(0, 0));

  const [moving, setMoving] = useState(false);
  const [bossPunching, setBossPunching] = useState(false);
  const bossMotionPhaseRef = useRef<'idle' | 'approach' | 'impact' | 'retreat'>('idle');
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
  const lastBossAttackSignalRef = useRef(bossAttackSignal);
  const bossAttackElapsedRef = useRef(-1);
  const bossAttackOriginRef = useRef(new THREE.Vector3(...startPos));
  const bossAttackTargetRef = useRef(new THREE.Vector3(0, 0.1, 2.2));
  const cameraGoalRef = useRef(new THREE.Vector3());
  const cameraLookTargetRef = useRef(new THREE.Vector3());
  const { camera, gl } = useThree();
  const { worldInputRef } = useGame();
  // 相機環繞角度獨立於角色移動，拖曳視角不會改變角色座標或移動方向。
  const cameraYawRef = useRef(0);
  const cameraPitchRef = useRef(0.42);
  const cameraDragRef = useRef<{ pointerId: number; x: number; y: number; moved: boolean } | null>(null);

  const requestStageTrigger = (stageIdx: number) => {
    if (triggeredRef.current === stageIdx || !nextStageArmedRef.current) return false;
    const accepted = onTriggerStage(stageIdx);
    // 父層若明確回傳 false，代表目前不應開啟題目；不消耗觸發鎖，之後仍可重試。
    if (accepted !== false) triggeredRef.current = stageIdx;
    return accepted;
  };

  // 滑鼠／觸控拖曳 3D 畫面即可環視關卡；搖桿與技能按鈕仍保留原本操作。
  useEffect(() => {
    const canvas = gl.domElement;
    const previousTouchAction = canvas.style.touchAction;
    const previousCursor = canvas.style.cursor;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';

    const onPointerDown = (event: PointerEvent) => {
      if (isModalOpen || (event.pointerType === 'mouse' && event.button !== 0)) return;
      cameraDragRef.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      };
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: PointerEvent) => {
      const drag = cameraDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId || isModalOpen) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
      if (!drag.moved) return;
      event.preventDefault();
      const sensitivity = event.pointerType === 'touch' ? 0.006 : 0.005;
      cameraYawRef.current -= dx * sensitivity;
      cameraPitchRef.current = THREE.MathUtils.clamp(
        cameraPitchRef.current + dy * sensitivity * 0.72,
        0.16,
        1.08,
      );
    };

    const onPointerUp = (event: PointerEvent) => {
      if (cameraDragRef.current?.pointerId !== event.pointerId) return;
      cameraDragRef.current = null;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.style.touchAction = previousTouchAction;
      canvas.style.cursor = previousCursor;
      cameraDragRef.current = null;
    };
  }, [gl, isModalOpen]);

  useEffect(() => {
    playerPos.current.set(...startPos);
    velY.current = 0;
    jumpsUsedRef.current = 0;
    dashTimerRef.current = 0;
    boostTimerRef.current = 0;
    knockVec.current.set(0, 0);
    triggeredRef.current = -1;
    cameraYawRef.current = 0;
    cameraPitchRef.current = 0.42;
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
        if (targetPos && Math.hypot(player.x - targetPos[0], player.z - targetPos[2]) < 2.15) {
          requestStageTrigger(currentStageIndex);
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
    if (bossAttackSignal !== lastBossAttackSignalRef.current && isBoss) {
      lastBossAttackSignalRef.current = bossAttackSignal;
      // 答題視窗關閉後，角色自動衝向魔王、近身命中，再退回原本站位。
      bossAttackOriginRef.current.copy(playerPos.current);
      bossAttackTargetRef.current.set(0, 0.1, 2.12);
      facing.current = Math.PI;
      dashTimerRef.current = 0;
      boostTimerRef.current = 0;
      bossAttackElapsedRef.current = 0;
      bossMotionPhaseRef.current = 'approach';
      setBossPunching(false);
      setMoving(true);
    }
  }, [bossAttackSignal, isBoss]);

  useEffect(() => {
    // 每次題目索引變更，都讓新關卡擁有自己的觸發狀態。
    triggeredRef.current = currentStageIndex - 1;
    // 下一題必須先離開上一題的平台安全半徑，再靠近新題目台，避免解答後立即連跳。
    nextStageArmedRef.current = currentStageIndex === 0;
  }, [currentStageIndex]);

  useEffect(() => {
    hexStateMapRef.current.clear();
    elevatorLastHeightRef.current.clear();
  }, [stageLayout]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    const p = playerPos.current;
    const autoBossAttackActive = isArena && bossAttackElapsedRef.current >= 0;
    if (autoBossAttackActive) {
      bossAttackElapsedRef.current += dt;
      const elapsed = bossAttackElapsedRef.current;
      const approachDuration = 1.42;
      const impactDuration = 0.46;
      const retreatDuration = 1.16;
      const totalDuration = approachDuration + impactDuration + retreatDuration;
      if (elapsed < approachDuration) {
        // 以平穩步速行走到魔王面前，不做浮空滑行或瞬間衝刺。
        const progress = THREE.MathUtils.clamp(elapsed / approachDuration, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        p.lerpVectors(bossAttackOriginRef.current, bossAttackTargetRef.current, eased);
        p.y = THREE.MathUtils.lerp(bossAttackOriginRef.current.y, bossAttackTargetRef.current.y, eased);
        if (bossMotionPhaseRef.current !== 'approach') { bossMotionPhaseRef.current = 'approach'; setMoving(true); setBossPunching(false); }
        facing.current = Math.PI;
      } else if (elapsed < approachDuration + impactDuration) {
        p.copy(bossAttackTargetRef.current);
        if (bossMotionPhaseRef.current !== 'impact') { bossMotionPhaseRef.current = 'impact'; setMoving(false); setBossPunching(true); }
        facing.current = Math.PI;
        spinPitchRef.current = Math.sin((elapsed - approachDuration) / impactDuration * Math.PI) * 0.18;
      } else if (elapsed < totalDuration) {
        setBossPunching(false);
        const progress = THREE.MathUtils.clamp((elapsed - approachDuration - impactDuration) / retreatDuration, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        p.lerpVectors(bossAttackTargetRef.current, bossAttackOriginRef.current, eased);
        p.y = THREE.MathUtils.lerp(bossAttackTargetRef.current.y, bossAttackOriginRef.current.y, eased);
        if (bossMotionPhaseRef.current !== 'retreat') { bossMotionPhaseRef.current = 'retreat'; setMoving(true); setBossPunching(false); }
        facing.current = 0;
      } else {
        p.copy(bossAttackOriginRef.current);
        bossAttackElapsedRef.current = -1;
        bossMotionPhaseRef.current = 'idle';
        facing.current = Math.PI;
        spinPitchRef.current = 0;
        setBossPunching(false);
        setMoving(false);
      }
    }

    // 升降平台不只會動，角色站在平台上時也會被平台帶動；開啟題目面板時則只同步高度快照。
    for (const platform of stageLayout.coursePlatforms) {
      if (!platform.moving) continue;
      const currentHeight = getCourseLiftHeight(t, platform.moveSpeed, platform.movePhase);
      const previousHeight = elevatorLastHeightRef.current.get(platform.id);
      if (!isModalOpen && previousHeight !== undefined) {
        const dx = p.x - platform.x;
        const dz = p.z - platform.z;
        const cos = Math.cos(platform.rotation);
        const sin = Math.sin(platform.rotation);
        const localX = dx * cos + dz * sin;
        const localZ = -dx * sin + dz * cos;
        const isStandingOnLift = Math.abs(localX) <= platform.width * 0.44
          && Math.abs(localZ) <= platform.depth * 0.44
          && Math.abs(p.y - previousHeight) <= 0.24;
        if (isStandingOnLift) p.y += currentHeight - previousHeight;
      }
      elevatorLastHeightRef.current.set(platform.id, currentHeight);
    }

    if (dashCooldownRef.current > 0) dashCooldownRef.current = Math.max(0, dashCooldownRef.current - dt);
    if (shieldCooldownRef.current > 0) shieldCooldownRef.current = Math.max(0, shieldCooldownRef.current - dt);

    if (autoBossAttackActive) {
      // 自動攻擊期間鎖住搖桿／鍵盤輸入，讓鏡頭跟隨角色完整呈現衝刺與回位。
    } else if (isModalOpen) {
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
        const maxHalfX = 5.1 * config.platformWidthScale;
        p.x = THREE.MathUtils.clamp(p.x + vx * dt, -maxHalfX, maxHalfX);
        p.z = THREE.MathUtils.clamp(p.z + vz * dt, stageLayout.minZ - 0.6, 6.2);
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
      if (stageLayout.hexTiles.length > 0) {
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

      // 以實際生成的平台作為唯一立足判定；無平台處會墜落並回到最近的題目檢查點。
      let activeFloorY = isArena ? 0.08 : -6.0;
      if (isArena) {
        const arenaDistance = Math.hypot(p.x, p.z + 0.5);
        activeFloorY = arenaDistance <= stageLayout.arenaRadius - 0.55 ? 0.08 : -6.0;
      } else {
        for (const platform of stageLayout.coursePlatforms) {
          let platformTop = platform.moving
            ? getCourseLiftHeight(t, platform.moveSpeed, platform.movePhase)
            : platform.y;
          const worldDx = p.x - platform.x;
          const worldDz = p.z - platform.z;
          const cos = Math.cos(platform.rotation);
          const sin = Math.sin(platform.rotation);
          const localX = worldDx * cos + worldDz * sin;
          const localZ = -worldDx * sin + worldDz * cos;
          const halfW = platform.width * 0.5;
          const halfD = platform.depth * 0.5;
          let onRect = false;
          if (platform.shape === 'rect' || platform.shape === 'diamond') {
            onRect = Math.abs(localX) <= halfW && Math.abs(localZ) <= halfD;
          } else if (platform.shape === 'round') {
            onRect = (localX * localX) / (halfW * halfW) + (localZ * localZ) / (halfD * halfD) <= 1;
          } else {
            const normalizedRadius = Math.hypot(localX / Math.max(0.1, halfW), localZ / Math.max(0.1, halfD));
            const sides = platform.shape === 'hex' ? 6 : platform.shape === 'octagon' ? 8 : 3;
            const sector = (Math.atan2(localZ / Math.max(0.1, halfD), localX / Math.max(0.1, halfW)) + Math.PI * 2) % (Math.PI * 2);
            const edgeAngle = ((sector + Math.PI / sides) % (Math.PI * 2 / sides)) - Math.PI / sides;
            onRect = normalizedRadius <= Math.cos(Math.PI / sides) / Math.max(0.2, Math.cos(edgeAngle));
          }
          if (!onRect || p.y < platformTop - 0.55) continue;

          if (platform.memoryTile) {
            const state = hexStateMapRef.current.get(platform.id);
            if (state?.status === 'dropped') continue;
            activeFloorY = Math.max(activeFloorY, platformTop);
            if (platform.kind === 'step' && !state && p.y <= platformTop + 0.24) {
              hexStateMapRef.current.set(platform.id, { status: 'warning', timer: 0.62 });
            }
          } else {
            activeFloorY = Math.max(activeFloorY, platformTop);
          }
        }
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
      if (!isArena && p.y < -1.85) {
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

      // 解答後先離開上一題平台 3.4m 才啟用下一題觸發，避免玩家原地就被帶入下一題。
      if (currentStageIndex > 0 && !nextStageArmedRef.current) {
        const previousPos = stageLayout.spots[currentStageIndex - 1];
        if (previousPos && Math.hypot(p.x - previousPos[0], p.z - previousPos[2]) > 3.4) {
          nextStageArmedRef.current = true;
        }
      }

      // 抵達目前目標關卡台自動展開題目面板（必須先完成離場條件）。
      const targetPos = stageLayout.spots[currentStageIndex];
      if (
        nextStageArmedRef.current && targetPos &&
        Math.hypot(p.x - targetPos[0], p.z - targetPos[2]) < 2.15 &&
        triggeredRef.current !== currentStageIndex
      ) {
        requestStageTrigger(currentStageIndex);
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
    const orbitDistance = isHex ? 12.4 : isArena ? 12.0 : 10.8;
    const yaw = cameraYawRef.current;
    const pitch = cameraPitchRef.current;
    const horizontalDistance = orbitDistance * Math.cos(pitch);
    cameraLookTargetRef.current.set(p.x, p.y + 0.82, p.z - (isHex ? 1.35 : 1.1));
    cameraGoalRef.current.set(
      cameraLookTargetRef.current.x + Math.sin(yaw) * horizontalDistance,
      cameraLookTargetRef.current.y + Math.sin(pitch) * orbitDistance,
      cameraLookTargetRef.current.z + Math.cos(yaw) * horizontalDistance,
    );
    camera.up.set(0, 1, 0);
    const followAlpha = 1 - Math.exp(-(isHex ? 11 : 9) * dt);
    camera.position.lerp(cameraGoalRef.current, followAlpha);
    camera.lookAt(cameraLookTargetRef.current);
  });

  const palette = useMemo(() => {
    const base = config.palette;
    // 以模式作為整張地圖的主視覺調色，不只更換機關；科目 accent 仍保留辨識度。
    if (config.modeVariant === 'basic') return {
      ...base,
      skyBg: '#F7C9D6', fogColor: '#FFF0F4', floorMain: '#FFF4E9', floorAlt: '#F3B8C7', trimNeon: base.trimNeon,
      accent: base.accent, carpet: '#F58FAE',
    };
    if (config.modeVariant === 'intermediate') return {
      ...base,
      skyBg: '#8ED0F3', fogColor: '#E5F7FF', floorMain: '#E8F7FF', floorAlt: '#75BBD2', trimNeon: '#8CE5D2',
      accent: base.accent, carpet: '#6FA9D5',
    };
    if (config.modeVariant === 'challenge') return {
      ...base,
      skyBg: '#6B6497', fogColor: '#D6D0F2', floorMain: '#45445F', floorAlt: '#665A83', trimNeon: '#FFD16B',
      accent: base.accent, carpet: '#35344F',
    };
    if (config.modeVariant === 'full') return {
      ...base,
      skyBg: '#A7C6EA', fogColor: '#F0F6FF', floorMain: '#F5F4EE', floorAlt: '#344B70', trimNeon: '#FFD76B',
      accent: '#F27860', carpet: '#263957',
    };
    return base;
  }, [config.palette, config.modeVariant]);

  return (
    <>
      {/* 玩家操控的專屬蛋仔本體＋翻滾特效環與泡泡護盾球 */}
      <group ref={visualRef} position={startPos}>
        <group ref={mascotSpinRef}>
          <ChibiBeanMascot appearance={appearance} scale={0.92} isMoving={moving} isAttacking={bossPunching} />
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

      {/* 單元專屬世界地標：不再在所有關卡重複載入同一組城市大道、城堡、天文台與飛船。 */}
      <EggyWorldScenery3D
        sceneId={config.sceneId}
        palette={palette}
        minZ={stageLayout.minZ}
        spanLength={stageLayout.span}
        isArena={isArena}
      />
      {!isArena && <EggyModeSetDressing3D mode={config.modeVariant} palette={palette} minZ={stageLayout.minZ} span={stageLayout.span} />}

      {/* 魔王關保留大型決戰圓盤；一般單元改用各自生成的多段平台路線。 */}
      {isArena && (
        <group>
          <mesh position={[0, -0.35, -0.5]} receiveShadow>
            <cylinderGeometry args={[stageLayout.arenaRadius, stageLayout.arenaRadius + 0.5, 0.7, 56]} />
            <meshStandardMaterial color={palette.floorMain} roughness={0.62} />
          </mesh>
          <group ref={turntableRef} position={[0, 0.02, -0.5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[3.2, 8.2, 56]} />
              <meshStandardMaterial color={palette.floorAlt} roughness={0.5} />
            </mesh>
            {Array.from({ length: arenaSpokeCount }, (_, spokeIdx) => {
              const angle = (spokeIdx / arenaSpokeCount) * Math.PI * 2;
              return (
                <mesh key={`spoke_${spokeIdx}`} position={[Math.cos(angle) * 5.7, 0.015, Math.sin(angle) * 5.7]} rotation={[0, -angle, 0]}>
                  <boxGeometry args={[4.4, 0.02, 0.42]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.22} />
                </mesh>
              );
            })}
          </group>
          <mesh position={[0, 0.03, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[stageLayout.arenaRadius - 0.35, stageLayout.arenaRadius, 56]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.45} />
          </mesh>
          {!isBoss && <ArenaCenterpiece decorTheme={config.decorTheme} sceneId={config.sceneId} palette={palette} isBoss={false} extraMetric={extraMetric} />}
          {isBoss && <><BossGuardian3D subjectId={subjectId} playerAppearance={appearance} damageCount={bossDamageCount} totalHealth={totalStages} /><BossAttackEffect3D signal={bossAttackSignal} color={palette.accent} /></>}
          <EggyStartLine position={[0, 0.01, 10.1]} palette={palette} size={[10.4, 7.2]} isArena />
          <EggyFinishArch position={[0, 0, -13.0]} palette={palette} />
        </group>
      )}

      {!isArena && (
        <group>
          {stageLayout.coursePlatforms.filter((platform) => !platform.memoryTile).map((platform) => <CoursePlatform3D key={platform.id} platform={platform} palette={palette} />)}
          {stageLayout.hexTiles.map((tile) => <EggyHexTile3D key={tile.id} tile={tile} stateMapRef={hexStateMapRef} />)}
          <EggyStartLine
            position={[0, (stageLayout.coursePlatforms[0]?.y ?? 0.08) + 0.055, 4.1]}
            palette={palette}
            size={[stageLayout.coursePlatforms[0]?.width || 7.2, stageLayout.coursePlatforms[0]?.depth || 4.8]}
          />
          <EggyFinishArch position={[0, 0, stageLayout.minZ + 2.8]} palette={palette} />
        </group>
      )}

      {/* 可撞破障礙箱、發光踩踏開關、可推巨型星星球與得分門 */}
      {(!isBoss && (missionStat === 'crates' || !missionStat)) && stageLayout.crateSpots.map((pos, ci) => (
        <BreakableCrate3D key={`crate_${ci}`} position={pos} broken={brokenCrates.includes(ci)} />
      ))}

      {(!isBoss && (missionStat === 'switches' || !missionStat)) && stageLayout.switchSpots.map((pos, si) => (
        <CityFloorSwitch3D key={`switch_${si}`} position={pos} pressed={pressedSwitches.includes(si)} />
      ))}

      {!isBoss && (missionStat === 'goals' || !missionStat) && <><PushableStarBall3D ballPosRef={ballPosRef} ballVelRef={ballVelRef} scored={ballScored} /><GoalRingZone3D position={stageLayout.goalPos} scored={ballScored} /></>}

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
          onTrigger={() => requestStageTrigger(idx)}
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
      <Canvas fallback={<WebGLFallback sceneName="冒險關卡" />} gl={{ antialias: false, powerPreference: 'default' }} onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }} shadows={save?.settings.graphicsQuality !== 'low'} dpr={save?.settings.graphicsQuality === 'high' ? [1, 2] : save?.settings.graphicsQuality === 'balanced' ? [1, 1.5] : 1} camera={{ position: [0, 4.4, 10], fov: 46 }}>
        <GraphicsQualityController quality={save?.settings.graphicsQuality || 'high'} />
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={[props.config.modeVariant === 'challenge' ? '#6B6497' : props.config.modeVariant === 'intermediate' ? '#8ED0F3' : props.config.modeVariant === 'full' ? '#A7C6EA' : '#F7C9D6']} />
        <fog attach="fog" args={[props.config.modeVariant === 'challenge' ? '#D6D0F2' : props.config.modeVariant === 'intermediate' ? '#E5F7FF' : props.config.modeVariant === 'full' ? '#F0F6FF' : '#FFF0F4', 42, 138]} />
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
