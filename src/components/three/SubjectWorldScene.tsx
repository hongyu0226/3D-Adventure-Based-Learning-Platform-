import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { WebGLFallback } from './WebGLFallback';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId, SubjectInfo } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { ResponsivePerspectiveCamera } from './ResponsivePerspectiveCamera';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';
import { EggyBouncePad } from './EggyDecorProps3D';
import {
  BookAcademyBuilding3D,
  CandyAirship3D,
  ClocktowerBuilding3D,
  CrystalGardenLamp3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

const SUBJECT_BIOMES: Record<SubjectId, { sky: string; fog: string; ground: string; accent: string; secondary: string }> = {
  chinese: { sky: '#F6C8D8', fog: '#FCE7EF', ground: '#F3D9C2', accent: '#D95A7A', secondary: '#F3B64B' },
  english: { sky: '#9CD8F7', fog: '#DDF4FF', ground: '#E8DCC5', accent: '#3E8FE8', secondary: '#FFD45C' },
  math: { sky: '#BFCBFF', fog: '#E9ECFF', ground: '#E9E4FA', accent: '#8D6DE8', secondary: '#FFD45C' },
  social: { sky: '#BDE8C5', fog: '#E9F8E8', ground: '#E7E0C9', accent: '#48A76D', secondary: '#4D98D9' },
  science: { sky: '#A8E7ED', fog: '#E2FAFB', ground: '#DCE8F4', accent: '#438DCB', secondary: '#A27AE6' },
};

// 各科目專屬 3D 主題地標佈景
const SubjectLandmarks: React.FC<{ subjectId: SubjectId }> = ({ subjectId }) => {
  const floatRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (floatRef.current) {
      floatRef.current.rotation.y = clock.getElapsedTime() * 0.45;
      floatRef.current.position.y = 2.6 + Math.sin(clock.getElapsedTime() * 1.4) * 0.18;
    }
  });

  if (subjectId === 'chinese') {
    // 知識魔法圖書館：書櫃與飄浮魔法書
    return (
      <group>
        {[-6, 6].map((x) => (
          <group key={x} position={[x, 0, -4]}>
            <mesh position={[0, 2.2, 0]} castShadow>
              <boxGeometry args={[2.6, 4.4, 0.8]} />
              <meshStandardMaterial color="#9E6234" roughness={0.75} />
            </mesh>
            {[1.2, 2.2, 3.2].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0.25]}>
                <boxGeometry args={[2.1, 0.55, 0.45]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#FF80A0' : '#FFD166'} />
              </mesh>
            ))}
          </group>
        ))}
        <group ref={floatRef} position={[0, 2.6, -4.5]}>
          <mesh>
            <boxGeometry args={[1.4, 0.22, 1.0]} />
            <meshStandardMaterial color="#FFF6E0" emissive="#FF85A8" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  if (subjectId === 'english') {
    // English Adventure Town：歐風港口燈塔與寶箱
    return (
      <group>
        <group position={[-6.2, 0, -4.5]}>
          <mesh position={[0, 2.6, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.35, 5.2, 16]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <cylinderGeometry args={[1.04, 1.16, 1.1, 16]} />
            <meshStandardMaterial color="#FF6B7B" />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.9, 12]} />
            <meshStandardMaterial color="#FFF387" emissive="#FFBA26" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0, 6.45, 0]}>
            <coneGeometry args={[1.05, 1.1, 16]} />
            <meshStandardMaterial color="#479BFF" />
          </mesh>
        </group>
        <group position={[6.2, 0, -4]} rotation={[0, -0.4, 0]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[1.6, 1.0, 1.1]} />
            <meshStandardMaterial color="#A8662E" />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <boxGeometry args={[1.66, 0.2, 1.16]} />
            <meshStandardMaterial color="#FFD13F" metalness={0.3} />
          </mesh>
        </group>
      </group>
    );
  }

  if (subjectId === 'math') {
    // 數字王國：浮空幾何星冠與金色算式拱門
    return (
      <group>
        <group ref={floatRef} position={[0, 2.6, -5.2]}>
          <mesh>
            <icosahedronGeometry args={[1.1, 0]} />
            <meshStandardMaterial color="#FFD23F" metalness={0.3} roughness={0.2} emissive="#FFA800" emissiveIntensity={0.3} />
          </mesh>
        </group>
        {[-5.5, 5.5].map((x) => (
          <mesh key={x} position={[x, 1.6, -4]} castShadow>
            <torusGeometry args={[1.15, 0.22, 12, 24]} />
            <meshStandardMaterial color="#FFD86B" roughness={0.3} />
          </mesh>
        ))}
      </group>
    );
  }

  if (subjectId === 'social') {
    // 時光探索城：羅馬公民柱與地球儀紀念碑
    return (
      <group>
        {[-5.8, -3.6, 3.6, 5.8].map((x) => (
          <group key={x} position={[x, 0, -4.5]}>
            <mesh position={[0, 2.0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.48, 4.0, 14]} />
              <meshStandardMaterial color="#F4EBDC" />
            </mesh>
            <mesh position={[0, 4.15, 0]}>
              <boxGeometry args={[1.15, 0.35, 1.15]} />
              <meshStandardMaterial color="#D8C3A5" />
            </mesh>
          </group>
        ))}
        <group ref={floatRef} position={[0, 2.6, -5.2]}>
          <mesh>
            <sphereGeometry args={[1.15, 24, 24]} />
            <meshStandardMaterial color="#4CA9FF" roughness={0.4} />
          </mesh>
          <mesh rotation={[0.4, 0, 0.3]}>
            <torusGeometry args={[1.45, 0.08, 10, 32]} />
            <meshStandardMaterial color="#73E088" />
          </mesh>
        </group>
      </group>
    );
  }

  // 自然科學實驗島：電磁線圈塔與指北針廣場
  return (
    <group>
      <group position={[-5.8, 0, -4.2]}>
        <mesh position={[0, 2.1, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 4.2, 16]} />
          <meshStandardMaterial color="#8A99AD" metalness={0.5} roughness={0.3} />
        </mesh>
        {[1.1, 1.7, 2.3, 2.9, 3.5].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.12, 10, 24]} />
            <meshStandardMaterial color="#E07D2B" metalness={0.4} />
          </mesh>
        ))}
      </group>
      <group ref={floatRef} position={[5.8, 2.4, -4.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.1, 1.1, 0.25, 24]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.25, 1.2, 8]} />
          <meshStandardMaterial color="#FF5252" emissive="#FF3333" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
};

/** 五科採用不同地貌語彙與大型環境道具，不再共用同一圈櫻花樹、綠樹與飛空艇。 */
const SubjectBiomeDecor: React.FC<{ subjectId: SubjectId }> = ({ subjectId }) => {
  const palette = SUBJECT_BIOMES[subjectId];
  if (subjectId === 'chinese') {
    return (
      <group>
        <SakuraTree3D position={[-9.3, 0, -2.6]} scale={0.9} />
        <SakuraTree3D position={[9.3, 0, 3.5]} scale={0.78} />
        <WaterfallSkyIsland3D position={[-15.5, 5.2, -11.5]} scale={0.86} phase={0.5} withTower />
        <WaterfallSkyIsland3D position={[15.5, 5.8, -11.5]} scale={0.82} phase={2.2} withTower={false} />
        {[-5.4, 5.4].map((x) => (
          <group key={x} position={[x, 0.25, 5.0]} rotation={[0, x < 0 ? 0.2 : -0.2, 0]}>
            <mesh position={[0, 1.15, 0]} rotation={[0, 0, -0.34]} castShadow>
              <capsuleGeometry args={[0.18, 2.8, 6, 12]} />
              <meshStandardMaterial color="#8C4D33" roughness={0.65} />
            </mesh>
            <mesh position={[0, 2.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.07, 8, 24]} />
              <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  if (subjectId === 'english') {
    return (
      <group>
        <CandyAirship3D position={[10.5, 7.6, -12.5]} scale={0.82} />
        <WaterfallSkyIsland3D position={[-15.2, 4.4, -12.2]} scale={0.72} phase={1.4} withTower={false} />
        {[-7.2, -2.4, 2.4, 7.2].map((x, i) => (
          <group key={x} position={[x, 0, -6.5 - (i % 2) * 1.2]}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <boxGeometry args={[1.25, 2.1, 1.05]} />
              <meshStandardMaterial color={i % 2 ? '#5C9FE8' : '#F3A8C2'} roughness={0.42} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <octahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={0.34} />
            </mesh>
            <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.72, 0.9, 24]} />
              <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.28} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  if (subjectId === 'math') {
    return (
      <group>
        {[-7.5, 7.5].map((x, i) => (
          <group key={x} position={[x, 0, -5.5]}>
            <mesh position={[0, 2.0, 0]} castShadow>
              <octahedronGeometry args={[1.4, 1]} />
              <meshStandardMaterial color={i ? '#65C9F5' : '#9C7AF0'} metalness={0.18} roughness={0.25} />
            </mesh>
            <mesh position={[0, 2.0, 0]} rotation={[0.5, 0, 0.3]}>
              <torusGeometry args={[2.0, 0.09, 10, 48]} />
              <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0, 2.0, 0]} rotation={[1.1, 0.4, 0]}>
              <torusGeometry args={[2.35, 0.065, 10, 48]} />
              <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.36} />
            </mesh>
          </group>
        ))}
        {[-5, 0, 5].map((x, i) => (
          <mesh key={x} position={[x, 0.7 + (i % 2) * 0.45, 6.2]} rotation={[0, 0, i % 2 ? 0.2 : -0.2]}>
            <boxGeometry args={[1.1, 1.1, 1.1]} />
            <meshStandardMaterial color={i === 1 ? '#FFD45C' : '#8C7BE8'} roughness={0.32} metalness={0.16} />
          </mesh>
        ))}
      </group>
    );
  }
  if (subjectId === 'social') {
    return (
      <group>
        {[-7.2, 7.2].map((x, i) => (
          <group key={x} position={[x, 0, -6.3]}>
            <mesh position={[0, 2.35, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.22, 4.7, 12]} />
              <meshStandardMaterial color="#E8E0C9" />
            </mesh>
            <group position={[0, 4.65, 0]}>
              {[0, 1, 2].map((blade) => (
                <mesh key={blade} position={[Math.cos(blade * Math.PI * 2 / 3) * 0.68, Math.sin(blade * Math.PI * 2 / 3) * 0.68, 0]} rotation={[0, 0, -blade * Math.PI * 2 / 3]}>
                  <boxGeometry args={[1.25, 0.22, 0.12]} />
                  <meshStandardMaterial color={i ? '#69B97B' : '#4D9BD8'} />
                </mesh>
              ))}
              <mesh><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color={palette.secondary} /></mesh>
            </group>
          </group>
        ))}
        {[-5.6, 5.6].map((x) => (
          <group key={x} position={[x, 0, 4.8]}>
            <mesh position={[0, 1.2, 0]} castShadow>
              <boxGeometry args={[2.2, 2.4, 1.7]} />
              <meshStandardMaterial color="#E9E0C9" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.55, 0]}>
              <coneGeometry args={[1.5, 0.65, 4]} />
              <meshStandardMaterial color={palette.accent} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  return (
    <group>
      {[-7, 7].map((x, i) => (
        <group key={x} position={[x, 0, -5.8]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.82, 1.05, 3.6, 18]} />
            <meshStandardMaterial color="#839BB7" metalness={0.34} roughness={0.35} />
          </mesh>
          {[0, 1, 2, 3].map((ring) => (
            <mesh key={ring} position={[0, 0.55 + ring * 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.2 + ring * 0.08, 0.095, 10, 32]} />
              <meshStandardMaterial color={i ? '#A77BEA' : '#52D7E7'} emissive={i ? '#8A5DCE' : '#28B8D5'} emissiveIntensity={0.55} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 5.6, -10.5]}>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color={palette.secondary} emissive={palette.secondary} emissiveIntensity={0.6} metalness={0.22} />
      </mesh>
      <Sparkles count={36} scale={[14, 8, 12]} size={3.2} speed={0.45} color={palette.accent} position={[0, 3.4, -7]} />
    </group>
  );
};

// 科目世界內可自由漫步、跳躍與走入傳送門自動進入下一關的 3D 玩家與攝影機
const SubjectWorldPlayer: React.FC<{
  subjectId: SubjectId;
  appearance: CharacterAppearance;
  onNearGate: (near: boolean) => void;
  onEnterGate: () => void;
}> = ({ subjectId, appearance, onNearGate, onEnterGate }) => {
  const posRef = useRef(new THREE.Vector3(0, 0.02, 4.2));
  const velYRef = useRef(0);
  const jumpsUsedRef = useRef(0);
  const flipPitchRef = useRef(0);
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const spinPitchRef = useRef(0);
  const lastBounceRef = useRef(0);
  const elapsedRef = useRef(0);
  const enteredGateRef = useRef(false);
  const facingRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const nearRef = useRef(false);
  const [moving, setMoving] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const mascotSpinRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { worldInputRef, modal } = useGame();

  // 切換科目時重置出生位置與傳送防重入鎖
  useEffect(() => {
    posRef.current.set(0, 0.02, 4.2);
    velYRef.current = 0;
    jumpsUsedRef.current = 0;
    flipPitchRef.current = 0;
    dashTimerRef.current = 0;
    enteredGateRef.current = false;
    elapsedRef.current = 0;
  }, [subjectId]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (modal) return;
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === ' ' || e.code === 'Space') {
        e.preventDefault();
        worldInputRef.current.jumpRequested = true;
      }
      if (k === 'shift' || e.key === 'Shift' || k === 'r') {
        worldInputRef.current.dashRequested = true;
      }
      if (k === 'e' && nearRef.current && !enteredGateRef.current) {
        enteredGateRef.current = true;
        SoundService.playFanfare();
        onEnterGate();
      }
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [modal, worldInputRef, onEnterGate]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    elapsedRef.current += dt;
    if (dashCooldownRef.current > 0) dashCooldownRef.current = Math.max(0, dashCooldownRef.current - dt);

    const p = posRef.current;

    if (modal) {
      if (moving) setMoving(false);
    } else {
      // 滾動衝刺（Shift / R / 衝刺按鈕）
      if (worldInputRef.current.dashRequested) {
        worldInputRef.current.dashRequested = false;
        if (dashCooldownRef.current <= 0 && dashTimerRef.current <= 0) {
          dashTimerRef.current = 0.42;
          dashCooldownRef.current = 1.2;
          SoundService.playJump();
        }
      }
      if (dashTimerRef.current > 0) {
        dashTimerRef.current = Math.max(0, dashTimerRef.current - dt);
        spinPitchRef.current += dt * 18;
        if (dashTimerRef.current === 0) spinPitchRef.current = 0;
      }

      let ix = worldInputRef.current.moveX;
      let iz = worldInputRef.current.moveY;
      const k = keysRef.current;
      if (k['a'] || k['arrowleft']) ix -= 1;
      if (k['d'] || k['arrowright']) ix += 1;
      if (k['w'] || k['arrowup']) iz += 1;
      if (k['s'] || k['arrowdown']) iz -= 1;

      const isDashing = dashTimerRef.current > 0;
      const len = Math.hypot(ix, iz);
      if (len > 0.08) {
        const speed = isDashing ? 10.8 : 5.4;
        const vx = (ix / Math.max(1, len)) * speed;
        const vz = (-iz / Math.max(1, len)) * speed;
        p.x = THREE.MathUtils.clamp(p.x + vx * dt, -10.2, 10.2);
        p.z = THREE.MathUtils.clamp(p.z + vz * dt, -7.5, 7.5);
        facingRef.current = Math.atan2(vx, vz);
        if (!moving) setMoving(true);
      } else if (isDashing) {
        const vx = Math.sin(facingRef.current) * 10.4;
        const vz = Math.cos(facingRef.current) * 10.4;
        p.x = THREE.MathUtils.clamp(p.x + vx * dt, -10.2, 10.2);
        p.z = THREE.MathUtils.clamp(p.z + vz * dt, -7.5, 7.5);
        if (!moving) setMoving(true);
      } else if (moving) {
        setMoving(false);
      }

      // 跳躍與二段跳（支援鍵盤空白鍵 Space 及右下角蛋仔跳躍圓鈕）
      const floorY = 0.02;
      if (worldInputRef.current.jumpRequested) {
        worldInputRef.current.jumpRequested = false;
        if (p.y <= floorY + 0.14) {
          velYRef.current = 8.4;
          jumpsUsedRef.current = 1;
          SoundService.playJump();
        } else if (jumpsUsedRef.current < 2) {
          velYRef.current = 7.6;
          jumpsUsedRef.current = 2;
          flipPitchRef.current = Math.PI * 2;
          SoundService.playJump();
        }
      }

      // 左右兩座蛋仔派對果凍彈床彈飛互動
      const nearPad =
        Math.hypot(p.x + 5.2, p.z - 4.4) < 1.15 || Math.hypot(p.x - 5.2, p.z - 4.4) < 1.15;
      if (nearPad && p.y <= 0.45 && t - lastBounceRef.current > 0.4) {
        lastBounceRef.current = t;
        velYRef.current = 12.2;
        jumpsUsedRef.current = 1;
        SoundService.playJump();
      }

      velYRef.current -= 20 * dt;
      p.y += velYRef.current * dt;
      if (p.y <= floorY) {
        p.y = floorY;
        velYRef.current = 0;
        jumpsUsedRef.current = 0;
        flipPitchRef.current = 0;
      } else if (flipPitchRef.current > 0) {
        flipPitchRef.current = Math.max(0, flipPitchRef.current - dt * 13);
      }
    }

    if (groupRef.current) {
      groupRef.current.position.copy(p);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, facingRef.current, 0.2);
    }
    if (mascotSpinRef.current) {
      mascotSpinRef.current.rotation.x = spinPitchRef.current + flipPitchRef.current;
    }

    camera.position.lerp(new THREE.Vector3(p.x * 0.65, 3.6 + p.y * 0.55, p.z + 6.8), 0.12);
    camera.lookAt(p.x * 0.5, 1.3 + p.y * 0.4, p.z - 3.0);

    const gateDist = Math.hypot(p.x, p.z + 2.2);
    const isNear = gateDist < 2.9;
    if (isNear !== nearRef.current) {
      nearRef.current = isNear;
      onNearGate(isNear);
    }

    // 直接走進或跳進關卡傳送拱門光環（距離 < 2.25）立即自動跳轉至章節地圖！
    if (!modal && !enteredGateRef.current && elapsedRef.current > 0.3 && gateDist < 2.25) {
      enteredGateRef.current = true;
      onNearGate(false);
      onEnterGate();
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.02, 4.2]}>
      <group ref={mascotSpinRef}>
        <ChibiBeanMascot appearance={appearance} scale={1.02} isMoving={moving} />
      </group>
    </group>
  );
};

export const SubjectWorldScene: React.FC<{
  subject: SubjectInfo;
  onEnterChapterMap: () => void;
}> = ({ subject, onEnterChapterMap }) => {
  const { save, setNearbyTarget } = useGame();
  const [npcDialogOpen, setNpcDialogOpen] = useState(false);

  // 離開科目世界時立即清除靠近傳送提示狀態
  useEffect(() => {
    return () => {
      setNearbyTarget(null);
    };
  }, [setNearbyTarget]);

  const guardianAppearance = useMemo<CharacterAppearance>(() => {
    switch (subject.id) {
      case 'chinese':
        return { bodyColor: '#FF8DAA', hatId: 'hat_pink_bow', accessoryId: 'acc_none', backpackId: 'none', shoesId: 'shoes_white_sneaker', expressionId: 'happy' };
      case 'english':
        return { bodyColor: '#69A8FF', hatId: 'hat_english_headphones', accessoryId: 'acc_none', backpackId: 'none', shoesId: 'shoes_white_sneaker', expressionId: 'happy' };
      case 'math':
        return { bodyColor: '#FFD24D', hatId: 'hat_math_crown', accessoryId: 'acc_none', backpackId: 'none', shoesId: 'shoes_gold_boots', expressionId: 'sparkle' };
      case 'social':
        return { bodyColor: '#7FD18B', hatId: 'hat_english_headphones', accessoryId: 'acc_round_glasses', backpackId: 'none', shoesId: 'shoes_white_sneaker', expressionId: 'curious' };
      case 'science':
        return { bodyColor: '#A78BFA', hatId: 'hat_science_goggles', accessoryId: 'acc_none', backpackId: 'none', shoesId: 'shoes_white_sneaker', expressionId: 'cool' };
    }
  }, [subject.id]);

  if (!save) return null;

  return (
    <div className="fixed inset-0 z-0">
      <Canvas fallback={<WebGLFallback sceneName="科目世界" />} gl={{ antialias: false, powerPreference: 'default' }} onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }} shadows={save.settings.graphicsQuality !== 'low'} dpr={save.settings.graphicsQuality === 'high' ? [1, 2] : save.settings.graphicsQuality === 'balanced' ? [1, 1.5] : 1} camera={{ position: [0, 3.8, 10.6], fov: 46 }}>
        <GraphicsQualityController quality={save.settings.graphicsQuality} />
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={[SUBJECT_BIOMES[subject.id].sky]} />
        <fog attach="fog" args={[SUBJECT_BIOMES[subject.id].fog, 28, 78]} />
        <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
        {/* 補足角色在科目場景中的環境填光，避免切場景後標準材質顯得過暗 */}
        <ambientLight intensity={0.55} color="#FFFDF5" />
        <directionalLight position={[12, 22, 14]} intensity={1.35} color="#FFF7DC" castShadow />

        <Suspense fallback={null}>
          {/* 五科使用不同島型／城市地貌，地面輪廓不再全部相同。 */}
          {subject.id === 'chinese' && (
            <group>
              <mesh position={[0, -0.5, 0]} receiveShadow>
                <cylinderGeometry args={[12.5, 10.8, 1.0, 12]} />
                <meshStandardMaterial color={SUBJECT_BIOMES.chinese.ground} roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[8.5, 11.7, 48]} />
                <meshStandardMaterial color="#D77A92" />
              </mesh>
            </group>
          )}
          {subject.id === 'english' && (
            <group>
              <mesh position={[0, -0.55, 0]} receiveShadow>
                <cylinderGeometry args={[13.2, 11.8, 1.1, 40]} />
                <meshStandardMaterial color={SUBJECT_BIOMES.english.ground} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.12, 7.6]} rotation={[-0.08, 0, 0]} receiveShadow>
                <boxGeometry args={[11.5, 0.32, 4.3]} />
                <meshStandardMaterial color="#B98C5D" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[8.5, 11.8, 48]} />
                <meshStandardMaterial color="#5CB8E6" />
              </mesh>
            </group>
          )}
          {subject.id === 'math' && (
            <group>
              <mesh position={[0, -0.5, 0]} receiveShadow>
                <cylinderGeometry args={[13, 13.8, 1.0, 8]} />
                <meshStandardMaterial color={SUBJECT_BIOMES.math.ground} roughness={0.48} metalness={0.08} />
              </mesh>
              {[8.7, 10.4, 12.0].map((r, i) => (
                <mesh key={r} position={[0, 0.04 + i * 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[r, r + 0.12, 8]} />
                  <meshStandardMaterial color={i === 1 ? '#FFD45C' : '#8D6DE8'} emissive={i === 1 ? '#DFAE2F' : '#6648C5'} emissiveIntensity={0.28} />
                </mesh>
              ))}
            </group>
          )}
          {subject.id === 'social' && (
            <group>
              <mesh position={[0, -0.5, 0]} receiveShadow>
                <boxGeometry args={[23.5, 1.0, 22.5]} />
                <meshStandardMaterial color={SUBJECT_BIOMES.social.ground} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[8.3, 8.9, 4]} />
                <meshStandardMaterial color="#65B57A" />
              </mesh>
              <mesh position={[0, 0.04, 0]} receiveShadow>
                <boxGeometry args={[2.2, 0.08, 20]} />
                <meshStandardMaterial color="#C6B99B" />
              </mesh>
              <mesh position={[0, 0.045, 0]} receiveShadow>
                <boxGeometry args={[22, 0.08, 2.2]} />
                <meshStandardMaterial color="#C6B99B" />
              </mesh>
            </group>
          )}
          {subject.id === 'science' && (
            <group>
              <mesh position={[0, -0.5, 0]} receiveShadow>
                <cylinderGeometry args={[12.8, 13.6, 1.0, 6]} />
                <meshStandardMaterial color={SUBJECT_BIOMES.science.ground} roughness={0.5} metalness={0.12} />
              </mesh>
              {[8.1, 9.6, 11.2].map((r, i) => (
                <mesh key={r} position={[0, 0.04 + i * 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[r, r + 0.1, 6]} />
                  <meshStandardMaterial color={i % 2 ? '#A27AE6' : '#49C8DD'} emissive={i % 2 ? '#7C59C0' : '#2CA8BE'} emissiveIntensity={0.28} />
                </mesh>
              ))}
            </group>
          )}

          {/* 每科地標建築的輪廓也分開：數學改成幾何觀測塔，社會改成議事廳。 */}
          {subject.id === 'chinese' && <BookAcademyBuilding3D position={[0, 0, -9.8]} scale={0.95} />}
          {subject.id === 'english' && <ClocktowerBuilding3D position={[0, 0, -9.8]} scale={0.98} />}
          {subject.id === 'math' && <ObservatoryDomeBuilding3D position={[0, 0, -11.2]} scale={0.88} />}
          {subject.id === 'social' && (
            <group position={[0, 0, -10.8]}>
              <mesh position={[0, 1.2, 0]} castShadow>
                <boxGeometry args={[7.2, 2.5, 4.0]} />
                <meshStandardMaterial color="#EDE3C9" roughness={0.8} />
              </mesh>
              {[-2.5, -0.85, 0.85, 2.5].map((x) => (
                <mesh key={x} position={[x, 2.15, 1.3]} castShadow>
                  <cylinderGeometry args={[0.3, 0.38, 2.0, 12]} />
                  <meshStandardMaterial color="#F8F0DB" />
                </mesh>
              ))}
              <mesh position={[0, 2.55, 0]}>
                <coneGeometry args={[4.3, 1.1, 4]} />
                <meshStandardMaterial color="#4B9E70" />
              </mesh>
            </group>
          )}
          {subject.id === 'science' && <ObservatoryDomeBuilding3D position={[0, 0, -9.8]} scale={1.02} />}

          <SubjectBiomeDecor subjectId={subject.id} />
          {subject.id === 'chinese' && (
            <>
              <CrystalGardenLamp3D position={[-4.5, 0, 1.8]} />
              <CrystalGardenLamp3D position={[4.5, 0, 1.8]} />
            </>
          )}
          {subject.id === 'english' && (
            <>
              <CrystalGardenLamp3D position={[-4.5, 0, 1.8]} />
              <CrystalGardenLamp3D position={[4.5, 0, 1.8]} />
            </>
          )}
          {subject.id === 'science' && (
            <>
              <CrystalGardenLamp3D position={[-4.5, 0, 1.8]} />
              <CrystalGardenLamp3D position={[4.5, 0, 1.8]} />
            </>
          )}
          <EggyBouncePad position={[-5.2, 0.04, 4.4]} color={SUBJECT_BIOMES[subject.id].accent} />
          <EggyBouncePad position={[5.2, 0.04, 4.4]} color={SUBJECT_BIOMES[subject.id].secondary} />
          <SubjectLandmarks subjectId={subject.id} />

          {/* 科目關卡入口傳送拱門（附地面光圈與走入自動傳送） */}
          <group position={[0, 0, -2.2]} onClick={onEnterChapterMap}>
            <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <ringGeometry args={[1.15, 1.75, 32]} />
              <meshStandardMaterial color={subject.accentColor} emissive={subject.themeColor} emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.15, 32]} />
              <meshBasicMaterial color={subject.themeColor} transparent opacity={0.32} />
            </mesh>
            <mesh position={[0, 1.6, 0]}>
              <torusGeometry args={[1.65, 0.22, 12, 32, Math.PI]} />
              <meshStandardMaterial color={subject.themeColor} emissive={subject.glowColor} emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
              <circleGeometry args={[1.4, 28]} />
              <meshBasicMaterial color={subject.accentColor} transparent opacity={0.42} side={THREE.DoubleSide} />
            </mesh>
            <Sparkles count={24} scale={3.2} size={4} color="#FFFFFF" position={[0, 1.5, 0]} />
            <FloatingWoodenSign3D
              position={[0, 3.65, 0]}
              scale={1.15}
              title="選擇單元關卡地圖"
              subtitle="走進傳送門自動進入"
              subjectId={subject.id}
              variant="cream"
              onClick={() => {
                SoundService.playClick();
                onEnterChapterMap();
              }}
            />
          </group>

          {/* 科目守護導師 NPC */}
          <group position={[-2.6, 0, -0.8]}>
            <ChibiBeanMascot
              appearance={guardianAppearance}
              rotationY={0.45}
              scale={0.96}
              isBouncing
              isLabCoat={subject.id === 'science'}
              onClick={() => {
                SoundService.playClick();
                setNpcDialogOpen((v) => !v);
              }}
            />
            <FloatingWoodenSign3D
              position={[0, 2.22, 0]}
              scale={0.85}
              title={subject.mascotName}
              badgeEmoji="💬"
              variant="cream"
              onClick={() => {
                SoundService.playClick();
                setNpcDialogOpen((v) => !v);
              }}
            />
          </group>

          <SubjectWorldPlayer
            subjectId={subject.id}
            appearance={save.profile.appearance}
            onNearGate={() => {}}
            onEnterGate={() => {
              setNearbyTarget(null);
              onEnterChapterMap();
            }}
          />
        </Suspense>
      </Canvas>

      {/* NPC 對話泡泡 */}
      {npcDialogOpen && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md modal-card rounded-3xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-black text-[#4B2C08]">{subject.mascotName}（{subject.worldName}）</div>
              <p className="text-sm font-bold text-[#6A4A20] mt-1">「{subject.mascotQuote}」</p>
              <p className="text-xs text-[#8D6835] mt-1">{subject.gameModeDescription}</p>
            </div>
            <button onClick={() => setNpcDialogOpen(false)} className="text-xs font-black px-2 py-1 rounded-full bg-[#F5E0B8]">
              收起
            </button>
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={onEnterChapterMap} className="gold-cta px-4 py-1.5 rounded-full text-xs font-black text-[#4B2C08]">
              進入 {subject.gameModeName} →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
