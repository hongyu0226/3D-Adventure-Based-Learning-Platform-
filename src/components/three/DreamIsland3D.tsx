import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { WebGLFallback } from './WebGLFallback';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, IslandLayout, IslandPlacedItem } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { ResponsivePerspectiveCamera } from './ResponsivePerspectiveCamera';
import { EggyBouncePad } from './EggyDecorProps3D';
import {
  CandyAirship3D,
  CrystalGardenLamp3D,
  FairyOakTree3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

// 單一島嶼裝飾或獎盃 3D 模型渲染元件
const IslandItemMesh: React.FC<{
  item: IslandPlacedItem;
  selected: boolean;
  onSelect: () => void;
}> = ({ item, selected, onSelect }) => {
  const renderShape = () => {
    if (item.itemId === 'furn_lantern') {
      return (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 1.4, 10]} />
            <meshStandardMaterial color="#4D5C7A" />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[0.38, 0.44, 0.38]} />
            <meshStandardMaterial color="#FFF1A8" emissive="#FFB02E" emissiveIntensity={1.2} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_flower_bush') {
      return (
        <group>
          <mesh position={[0, 0.36, 0]} castShadow>
            <sphereGeometry args={[0.52, 14, 14]} />
            <meshStandardMaterial color="#64C46A" />
          </mesh>
          <mesh position={[0.2, 0.78, 0.16]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#FF7DA8" />
          </mesh>
          <mesh position={[-0.22, 0.68, -0.1]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#FFE261" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_star_fountain') {
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.0, 0.4, 24]} />
            <meshStandardMaterial color="#EBF3FF" />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.06, 24]} />
            <meshStandardMaterial color="#59C9FF" emissive="#3BA8FF" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#FFD645" emissive="#FFA600" emissiveIntensity={0.45} />
          </mesh>
          <Sparkles count={12} scale={1.6} size={3.5} color="#A6EAFF" position={[0, 0.95, 0]} />
        </group>
      );
    }
    if (item.itemId === 'furn_bookshelf') {
      return (
        <group>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[1.1, 1.5, 0.42]} />
            <meshStandardMaterial color="#B5753C" />
          </mesh>
          <mesh position={[0, 0.95, 0.14]}>
            <boxGeometry args={[0.9, 0.25, 0.2]} />
            <meshStandardMaterial color="#FF7DA0" />
          </mesh>
          <mesh position={[0, 0.5, 0.14]}>
            <boxGeometry args={[0.9, 0.25, 0.2]} />
            <meshStandardMaterial color="#65AFFF" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_telescope') {
      return (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.22, 1.1, 8]} />
            <meshStandardMaterial color="#6D5031" />
          </mesh>
          <mesh position={[0, 1.15, 0.1]} rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.95, 14]} />
            <meshStandardMaterial color="#FFD14D" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_shiro_plush') {
      return (
        <group>
          {/* 軟萌白色圓滾滾狗狗身體與尾巴 */}
          <mesh position={[0, 0.28, -0.04]} scale={[1, 0.88, 1.32]} castShadow>
            <sphereGeometry args={[0.32, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.36, -0.44]} rotation={[-0.6, 0, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.14, 6, 8]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          {/* 可愛大頭＋垂垂狗狗耳 */}
          <mesh position={[0, 0.56, 0.28]} castShadow>
            <sphereGeometry args={[0.29, 18, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
          <mesh position={[-0.29, 0.55, 0.24]} rotation={[0, 0, 0.45]}>
            <capsuleGeometry args={[0.075, 0.16, 6, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
          </mesh>
          <mesh position={[0.29, 0.55, 0.24]} rotation={[0, 0, -0.45]}>
            <capsuleGeometry args={[0.075, 0.16, 6, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
          </mesh>
          {/* 圓亮黑眼珠與鼻子 */}
          <mesh position={[-0.1, 0.6, 0.54]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          <mesh position={[0.1, 0.6, 0.54]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          <mesh position={[0, 0.53, 0.57]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          {/* 藍色金鈴鐺項圈 */}
          <mesh position={[0, 0.42, 0.16]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
            <torusGeometry args={[0.23, 0.032, 8, 18]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
          <mesh position={[0, 0.34, 0.38]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#FFD53D" metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_bench') {
      return (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.3, 0.12, 0.55]} />
            <meshStandardMaterial color="#E0AB68" />
          </mesh>
          <mesh position={[0, 0.65, -0.22]} castShadow>
            <boxGeometry args={[1.3, 0.42, 0.1]} />
            <meshStandardMaterial color="#D69C56" />
          </mesh>
          <mesh position={[-0.5, 0.18, 0]}>
            <boxGeometry args={[0.12, 0.35, 0.45]} />
            <meshStandardMaterial color="#7C4F25" />
          </mesh>
          <mesh position={[0.5, 0.18, 0]}>
            <boxGeometry args={[0.12, 0.35, 0.45]} />
            <meshStandardMaterial color="#7C4F25" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_gazebo') {
      // 星願花園涼亭：四柱白玉涼亭＋粉金穹頂＋暖光吊燈
      return (
        <group>
          <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.18, 1.26, 0.16, 8]} />
            <meshStandardMaterial color="#FFF6E6" roughness={0.6} />
          </mesh>
          {[
            [-0.75, -0.75],
            [0.75, -0.75],
            [-0.75, 0.75],
            [0.75, 0.75],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 0.92, pz]} castShadow>
              <cylinderGeometry args={[0.075, 0.09, 1.56, 10]} />
              <meshStandardMaterial color="#FFFDF8" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 1.98, 0]} castShadow>
            <coneGeometry args={[1.42, 0.88, 8]} />
            <meshStandardMaterial color="#FF8AB8" roughness={0.4} />
          </mesh>
          <mesh position={[0, 2.48, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#FFE154" emissive="#F59E0B" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 1.46, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#FFF3B0" emissive="#FFB703" emissiveIntensity={1.1} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_swing') {
      // 夢幻雲朵鞦韆架：原木雙柱＋粉嫩坐墊與花飾
      return (
        <group>
          {([-0.75, 0.75] as const).map((x, idx) => (
            <group key={idx} position={[x, 0, 0]}>
              <mesh position={[0, 0.88, -0.22]} rotation={[0.22, 0, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.075, 1.85, 8]} />
                <meshStandardMaterial color="#9A6032" roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.88, 0.22]} rotation={[-0.22, 0, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.075, 1.85, 8]} />
                <meshStandardMaterial color="#9A6032" roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.065, 0.065, 1.78, 10]} />
            <meshStandardMaterial color="#8A5226" roughness={0.65} />
          </mesh>
          {([-0.34, 0.34] as const).map((rx, idx) => (
            <mesh key={idx} position={[rx, 1.06, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 1.25, 6]} />
              <meshStandardMaterial color="#F3E2C4" />
            </mesh>
          ))}
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.88, 0.1, 0.42]} />
            <meshStandardMaterial color="#FF9EBB" roughness={0.42} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_pond') {
      // 錦鯉睡蓮小池塘：圓石水池＋荷葉＋粉紅睡蓮
      return (
        <group>
          <mesh position={[0, 0.07, 0]} receiveShadow>
            <cylinderGeometry args={[1.15, 1.22, 0.14, 24]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.96, 0.96, 0.04, 24]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.28} roughness={0.18} />
          </mesh>
          {[
            [-0.36, 0.18, 0.24, 0.24],
            [0.4, 0.18, -0.22, 0.22],
            [0.12, 0.18, 0.42, 0.18],
          ].map(([lx, ly, lz, r], idx) => (
            <mesh key={idx} position={[lx, ly, lz]}>
              <cylinderGeometry args={[r, r, 0.025, 14]} />
              <meshStandardMaterial color="#4ADE80" roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[-0.36, 0.24, 0.24]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial color="#FF85A8" emissive="#F472B6" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[0.4, 0.23, -0.22]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#FFE066" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_windmill') {
      // 童話微風小風車：白藍圓塔＋四葉木質風車
      return (
        <group>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.62, 1.8, 16]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.55} />
          </mesh>
          <mesh position={[0, 2.02, 0]} castShadow>
            <coneGeometry args={[0.56, 0.65, 16]} />
            <meshStandardMaterial color="#4B8BFF" roughness={0.42} />
          </mesh>
          <group position={[0, 1.48, 0.48]} rotation={[0, 0, 0.4]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.12, 10]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.45} />
            </mesh>
            {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((rot, idx) => (
              <mesh key={idx} position={[Math.cos(rot) * 0.45, Math.sin(rot) * 0.45, 0.04]} rotation={[0, 0, rot]} castShadow>
                <boxGeometry args={[0.78, 0.16, 0.04]} />
                <meshStandardMaterial color="#F6D59B" roughness={0.55} />
              </mesh>
            ))}
          </group>
        </group>
      );
    }
    if (item.itemId === 'furn_campfire') {
      // 暖心營火野餐墊：格子野餐墊＋石圍發光營火
      return (
        <group>
          <mesh position={[0, 0.025, 0.35]} receiveShadow>
            <boxGeometry args={[1.35, 0.04, 0.9]} />
            <meshStandardMaterial color="#FF9EBB" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.03, 0.35]}>
            <boxGeometry args={[1.05, 0.045, 0.6]} />
            <meshStandardMaterial color="#FFF7E2" roughness={0.75} />
          </mesh>
          <group position={[0, 0, -0.45]}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.32, 0.09, Math.sin(a) * 0.32]}>
                  <sphereGeometry args={[0.1, 8, 8]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.85} />
                </mesh>
              );
            })}
            <mesh position={[0, 0.28, 0]}>
              <coneGeometry args={[0.2, 0.46, 8]} />
              <meshStandardMaterial color="#FB923C" emissive="#F97316" emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <coneGeometry args={[0.11, 0.28, 8]} />
              <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={1.3} />
            </mesh>
          </group>
        </group>
      );
    }
    if (item.itemId === 'furn_mailbox') {
      // 星光貓頭鷹郵筒：天藍圓頂復古郵筒＋金色小旗
      return (
        <group>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 0.84, 10]} />
            <meshStandardMaterial color="#8F592C" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[0.42, 0.34, 0.56]} />
            <meshStandardMaterial color="#3B82F6" roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.56, 14]} />
            <meshStandardMaterial color="#60A5FA" roughness={0.35} />
          </mesh>
          <mesh position={[0.24, 1.05, 0.05]}>
            <boxGeometry args={[0.05, 0.26, 0.14]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.35} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_sakura_arch') {
      // 櫻花迎賓花拱門：白玉雙柱＋粉櫻拱環＋金星吊飾
      return (
        <group>
          {([-0.82, 0.82] as const).map((x, idx) => (
            <mesh key={idx} position={[x, 0.78, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 1.56, 10]} />
              <meshStandardMaterial color="#FFF8EE" roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[0, 1.52, 0]} castShadow>
            <torusGeometry args={[0.82, 0.12, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#FF9EBB" roughness={0.48} />
          </mesh>
          {[0.3, 0.9, 1.57, 2.24, 2.84].map((ang, idx) => (
            <mesh key={idx} position={[Math.cos(ang) * 0.82, 1.52 + Math.sin(ang) * 0.82, 0.1]}>
              <sphereGeometry args={[0.13, 10, 10]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#FF7EA5' : '#FFF1F5'} />
            </mesh>
          ))}
          <mesh position={[0, 2.42, 0]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#FFE154" emissive="#F59E0B" emissiveIntensity={0.65} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_crystal_tree') {
      // 星辰發光水晶樹：銀白樹幹＋藍紫晶鑽葉冠＋星塵特效
      return (
        <group>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.24, 1.3, 10]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.42} />
          </mesh>
          {[
            [0, 1.65, 0, 0.56, '#A855F7'],
            [-0.42, 1.38, 0.22, 0.36, '#38BDF8'],
            [0.42, 1.42, -0.18, 0.38, '#C084FC'],
            [0.12, 1.98, 0.16, 0.32, '#67E8F9'],
          ].map(([cx, cy, cz, r, col], idx) => (
            <mesh key={idx} position={[cx as number, cy as number, cz as number]} castShadow>
              <octahedronGeometry args={[r as number, 0]} />
              <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={0.55} roughness={0.18} />
            </mesh>
          ))}
          <Sparkles count={14} scale={1.8} size={3.2} color="#E9D5FF" position={[0, 1.6, 0]} />
        </group>
      );
    }
    // 科目通關紀念獎盃 (trophy_*)
    const colorMap: Record<string, string> = {
      trophy_chinese: '#FF6B8B',
      trophy_english: '#479BFF',
      trophy_math: '#FFBE2E',
      trophy_social: '#5AC476',
      trophy_science: '#9370F0',
    };
    const tColor = colorMap[item.itemId] || '#FFD23F';
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.38, 0.4, 16]} />
          <meshStandardMaterial color="#594025" />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <octahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial color={tColor} emissive={tColor} emissiveIntensity={0.45} metalness={0.35} roughness={0.2} />
        </mesh>
      </group>
    );
  };

  return (
    <group
      position={[item.x, 0, item.z]}
      rotation={[0, item.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {renderShape()}
      {selected && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.75, 0.92, 24]} />
          <meshBasicMaterial color="#FFE252" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

/** 個人夢幻島嶼內可自由漫步、二段跳與滾動衝刺的玩家控制器（方向自動配合 360° 環繞視角） */
const DreamIslandPlayer: React.FC<{
  appearance: CharacterAppearance;
  orbitRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
}> = ({ appearance, orbitRef }) => {
  const posRef = useRef(new THREE.Vector3(0, 0.02, 1.5));
  const velYRef = useRef(0);
  const jumpsUsedRef = useRef(0);
  const flipPitchRef = useRef(0);
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const spinPitchRef = useRef(0);
  const lastBounceRef = useRef(0);
  const facingRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const dirTmpRef = useRef(new THREE.Vector3());
  const [moving, setMoving] = useState(false);

  const visualRef = useRef<THREE.Group>(null);
  const mascotSpinRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { worldInputRef, modal } = useGame();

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
  }, [modal, worldInputRef]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.getElapsedTime();
    if (dashCooldownRef.current > 0) dashCooldownRef.current = Math.max(0, dashCooldownRef.current - dt);

    const p = posRef.current;
    const prevX = p.x;
    const prevY = p.y;
    const prevZ = p.z;

    if (modal) {
      if (moving) setMoving(false);
    } else {
      if (worldInputRef.current.dashRequested) {
        worldInputRef.current.dashRequested = false;
        if (dashCooldownRef.current <= 0 && dashTimerRef.current <= 0) {
          dashTimerRef.current = 0.4;
          dashCooldownRef.current = 1.1;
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

      // 取得目前環繞攝影機的水平面朝向，使方向鍵與搖桿始終貼合螢幕視覺方向
      camera.getWorldDirection(dirTmpRef.current);
      const flatLen = Math.max(0.001, Math.hypot(dirTmpRef.current.x, dirTmpRef.current.z));
      const fwdX = dirTmpRef.current.x / flatLen;
      const fwdZ = dirTmpRef.current.z / flatLen;
      const rightX = -fwdZ;
      const rightZ = fwdX;

      if (len > 0.08) {
        const speed = isDashing ? 9.6 : 4.8;
        const nxInput = ix / Math.max(1, len);
        const nzInput = iz / Math.max(1, len);
        const vx = (rightX * nxInput + fwdX * nzInput) * speed;
        const vz = (rightZ * nxInput + fwdZ * nzInput) * speed;
        p.x += vx * dt;
        p.z += vz * dt;
        facingRef.current = Math.atan2(vx, vz);
        if (!moving) setMoving(true);
      } else if (isDashing) {
        p.x += Math.sin(facingRef.current) * 9.2 * dt;
        p.z += Math.cos(facingRef.current) * 9.2 * dt;
        if (!moving) setMoving(true);
      } else if (moving) {
        setMoving(false);
      }

      // 避開中央夢幻小屋牆體，並將蛋仔溫柔留在圓形浮空島嶼範圍內
      if (p.y < 2.2 && p.x > -2.35 && p.x < 3.05 && p.z > -4.35 && p.z < -0.55) {
        const dxL = Math.abs(p.x - -2.35);
        const dxR = Math.abs(p.x - 3.05);
        const dzF = Math.abs(p.z - -0.55);
        const dzB = Math.abs(p.z - -4.35);
        const m = Math.min(dxL, dxR, dzF, dzB);
        if (m === dzF) p.z = -0.55;
        else if (m === dzB) p.z = -4.35;
        else if (m === dxL) p.x = -2.35;
        else p.x = 3.05;
      }

      const distFromCenter = Math.hypot(p.x, p.z);
      if (distFromCenter > 6.85) {
        const clampRatio = 6.85 / distFromCenter;
        p.x *= clampRatio;
        p.z *= clampRatio;
      }

      // 跳躍與二段跳（含空中前空翻）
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

      // 左前方庭院粉紅果凍彈跳床互動
      if (Math.hypot(p.x + 4.5, p.z - 2.3) < 1.15 && p.y <= 0.45 && t - lastBounceRef.current > 0.4) {
        lastBounceRef.current = t;
        velYRef.current = 11.8;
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

    if (visualRef.current) {
      visualRef.current.position.copy(p);
      const curRot = visualRef.current.rotation.y;
      const angleDiff = Math.atan2(Math.sin(facingRef.current - curRot), Math.cos(facingRef.current - curRot));
      visualRef.current.rotation.y = curRot + angleDiff * 0.22;
    }
    if (mascotSpinRef.current) {
      mascotSpinRef.current.rotation.x = spinPitchRef.current + flipPitchRef.current;
    }

    // 讓環繞攝影機平滑跟隨角色移動位移，同時保留玩家自由拖曳旋轉的視角
    const dx = p.x - prevX;
    const dy = (p.y - prevY) * 0.45;
    const dz = p.z - prevZ;
    if ((Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001 || Math.abs(dz) > 0.0001) && orbitRef.current) {
      orbitRef.current.target.x += dx;
      orbitRef.current.target.y += dy;
      orbitRef.current.target.z += dz;
      camera.position.x += dx;
      camera.position.y += dy;
      camera.position.z += dz;
      orbitRef.current.update();
    }
  });

  return (
    <group ref={visualRef} position={[0, 0.02, 1.5]}>
      <group ref={mascotSpinRef}>
        <ChibiBeanMascot appearance={appearance} scale={0.92} isMoving={moving} />
      </group>
    </group>
  );
};

/** 依島嶼地景主題繪製高解析度手繪地表貼圖（青翠花海石徑／星光藍晶魔陣／陽光沙灘海浪） */
function createIslandGroundTexture(theme: IslandLayout['groundTheme']): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  if (theme === 'starlight') {
    grad.addColorStop(0, '#C7D2FE');
    grad.addColorStop(0.55, '#93A5FA');
    grad.addColorStop(1, '#6D7AE6');
  } else if (theme === 'beach') {
    grad.addColorStop(0, '#FFF7D6');
    grad.addColorStop(0.65, '#F9DE9C');
    grad.addColorStop(1, '#7CD8F5');
  } else {
    grad.addColorStop(0, '#A5EB8F');
    grad.addColorStop(0.6, '#7DD674');
    grad.addColorStop(1, '#5BBC5E');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // 柔和同心圓地景紋理與庭園石磚小徑
  if (theme === 'starlight') {
    ctx.strokeStyle = 'rgba(255, 250, 210, 0.55)';
    ctx.lineWidth = 6;
    [175, 315, 440].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#FFF7B8' : '#7DD3FC';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 375, cy + Math.sin(a) * 375, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'beach') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 462, 0, Math.PI * 2);
    ctx.stroke();
    // 貝殼與海星點綴
    [
      [280, 680, '#FF85A8'],
      [740, 650, '#FBBF24'],
      [340, 320, '#60A5FA'],
      [710, 350, '#FF85A8'],
    ].forEach(([sx, sy, col]) => {
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.arc(sx as number, sy as number, 12, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // 青翠花海草皮斑點與小花
    let seed = 108;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 90; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 160 + rand() * 310;
      const fx = cx + Math.cos(ang) * dist;
      const fy = cy + Math.sin(ang) * dist;
      ctx.fillStyle = i % 3 === 0 ? '#FFF49C' : i % 3 === 1 ? '#FFA3C0' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(fx, fy, 6 + rand() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 通往小屋門口的圓潤鵝卵石步道
  [
    [512, 560, 44, 30],
    [500, 645, 40, 26],
    [522, 728, 38, 26],
    [508, 808, 36, 24],
    [512, 470, 56, 36],
  ].forEach(([px, py, rx, ry]) => {
    ctx.fillStyle = '#FFF5DC';
    ctx.strokeStyle = 'rgba(160, 122, 74, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 個人夢幻島嶼浮動基地模型（全面重繪：手繪主題地表、立體結晶懸崖岩底、精緻童話城堡小屋、雕花白石欄杆與五色彩虹雲海）
const IslandStage: React.FC<{
  layout: IslandLayout;
  appearance: CharacterAppearance;
  selectedInstanceId: string | null;
  orbitRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
  onSelectInstance: (id: string) => void;
  onPlaceOrMoveTo: (x: number, z: number) => void;
}> = ({ layout, appearance, selectedInstanceId, orbitRef, onSelectInstance, onPlaceOrMoveTo }) => {
  const islandRef = useRef<THREE.Group>(null);
  const groundTex = useMemo(() => createIslandGroundTexture(layout.groundTheme), [layout.groundTheme]);

  useEffect(() => {
    return () => {
      groundTex.dispose();
    };
  }, [groundTex]);

  useFrame(({ clock }) => {
    if (islandRef.current) {
      islandRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.06;
    }
  });

  return (
    <group ref={islandRef}>
      {/* 多層次浮空島懸崖底岩＋發光魔導水晶根 */}
      <mesh position={[0, -2.45, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[7.1, 4.0, 12]} />
        <meshStandardMaterial color="#A4866C" roughness={0.9} />
      </mesh>
      {[
        [-3.4, -1.65, 2.2, 1.8, 2.2],
        [3.6, -1.75, 1.9, 1.6, 2.4],
        [0.4, -1.9, -3.5, 2.1, 2.5],
        [-2.8, -1.5, -2.6, 1.5, 1.8],
      ].map(([rx, ry, rz, rad, h], idx) => (
        <mesh key={idx} position={[rx, ry, rz]} rotation={[Math.PI, idx * 0.7, 0]}>
          <coneGeometry args={[rad, h, 7]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#93745B' : '#B29478'} roughness={0.92} />
        </mesh>
      ))}
      {/* 懸崖底端鑲嵌發光藍水晶（賦予浮空魔力感） */}
      {[
        [0, -4.45, 0, 0.55],
        [-2.5, -2.8, 1.6, 0.35],
        [2.7, -2.9, 1.2, 0.35],
      ].map(([cx, cy, cz, s], idx) => (
        <mesh key={idx} position={[cx, cy, cz]}>
          <octahedronGeometry args={[s, 0]} />
          <meshStandardMaterial color="#67E8F9" emissive="#38BDF8" emissiveIntensity={0.85} roughness={0.18} />
        </mesh>
      ))}

      {/* 主浮空島厚實土層與手繪主題地表 */}
      <mesh
        position={[0, -0.25, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onPlaceOrMoveTo(Math.round(e.point.x * 2) / 2, Math.round(e.point.z * 2) / 2);
        }}
      >
        <cylinderGeometry args={[7.8, 7.35, 0.5, 48]} />
        <meshStandardMaterial color={layout.groundTheme === 'starlight' ? '#7D8AF0' : layout.groundTheme === 'beach' ? '#F2CE85' : '#6CC86A'} roughness={0.82} />
      </mesh>
      <mesh
        position={[0, 0.008, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onPlaceOrMoveTo(Math.round(e.point.x * 2) / 2, Math.round(e.point.z * 2) / 2);
        }}
      >
        <circleGeometry args={[7.74, 48]} />
        <meshStandardMaterial map={groundTex} roughness={0.75} />
      </mesh>

      {/* 島嶼邊緣雕花白金圍邊與柔和發光星環 */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.72, 0.16, 10, 48]} />
        <meshStandardMaterial color="#FFF4DC" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.5, 7.68, 48]} />
        <meshStandardMaterial color="#FFE599" emissive="#F59E0B" emissiveIntensity={0.28} roughness={0.3} />
      </mesh>

      {/* 島嶼兩側歐風雕花小石欄杆 */}
      {[-125, -95, 95, 125].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.sin(rad) * 7.25;
        const rz = -Math.cos(rad) * 7.25;
        return (
          <group key={deg} position={[rx, 0, rz]} rotation={[0, -rad, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[1.65, 0.1, 0.16]} />
              <meshStandardMaterial color="#FFE4AC" roughness={0.45} />
            </mesh>
            {[-0.65, -0.22, 0.22, 0.65].map((bx, i) => (
              <mesh key={i} position={[bx, 0.28, 0]} castShadow>
                <cylinderGeometry args={[0.055, 0.068, 0.5, 8]} />
                <meshStandardMaterial color="#FFFBF4" roughness={0.55} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* 玩家專屬精緻童話夢想城堡小屋（雙層木樑、門前石階、暖光雕花窗、煙囪與金星風向標） */}
      <group position={[0, 0, -2.5]}>
        {/* 門前白石階梯座 */}
        <mesh position={[0, 0.12, 1.88]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.22, 0.72]} />
          <meshStandardMaterial color="#F8EFE0" roughness={0.62} />
        </mesh>
        {/* 屋身主體與暖木腰線 */}
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.85, 2.75, 3.15]} />
          <meshStandardMaterial color={layout.houseWallColor} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[4.02, 0.36, 3.3]} />
          <meshStandardMaterial color="#E5D5BC" roughness={0.72} />
        </mesh>
        {/* 歐風四坡屋頂＋金邊屋簷與小煙囪 */}
        <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.28, 2.05, 4]} />
          <meshStandardMaterial color={layout.houseRoofColor} roughness={0.38} />
        </mesh>
        <mesh position={[-1.15, 3.65, -0.55]} castShadow>
          <boxGeometry args={[0.45, 1.15, 0.45]} />
          <meshStandardMaterial color="#D9B99B" roughness={0.72} />
        </mesh>
        <mesh position={[-1.15, 4.25, -0.55]}>
          <boxGeometry args={[0.58, 0.14, 0.58]} />
          <meshStandardMaterial color="#8F592C" roughness={0.6} />
        </mesh>
        {/* 右側精靈鐘樓小尖塔 */}
        <group position={[2.28, 0, -0.35]}>
          <mesh position={[0, 1.88, 0]} castShadow>
            <cylinderGeometry args={[0.74, 0.84, 3.76, 18]} />
            <meshStandardMaterial color={layout.houseWallColor} roughness={0.58} />
          </mesh>
          <mesh position={[0, 3.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8, 0.08, 8, 24]} />
            <meshStandardMaterial color="#FFE29A" roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.35, 0]} castShadow>
            <coneGeometry args={[1.02, 1.68, 18]} />
            <meshStandardMaterial color={layout.houseRoofColor} roughness={0.36} />
          </mesh>
          <mesh position={[0, 5.28, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#FFE154" emissive="#FFA800" emissiveIntensity={0.6} />
          </mesh>
        </group>
        {/* 金框夢幻拱門＋小雨棚＋兩側暖光窗框 */}
        <mesh position={[0, 0.9, 1.59]}>
          <capsuleGeometry args={[0.52, 0.88, 8, 14]} />
          <meshStandardMaterial color="#A86932" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.82, 1.76]} rotation={[0.32, 0, 0]} castShadow>
          <boxGeometry args={[1.45, 0.12, 0.56]} />
          <meshStandardMaterial color={layout.houseRoofColor} roughness={0.42} />
        </mesh>
        <mesh position={[0, 3.0, 1.08]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#FFE354" emissive="#FFA800" emissiveIntensity={0.55} />
        </mesh>
        {([-1.14, 1.14] as const).map((wx, idx) => (
          <group key={idx} position={[wx, 1.5, 1.59]}>
            <mesh>
              <torusGeometry args={[0.38, 0.055, 8, 20]} />
              <meshStandardMaterial color="#FFE29A" roughness={0.38} />
            </mesh>
            <mesh>
              <circleGeometry args={[0.35, 18]} />
              <meshStandardMaterial color="#FFF3B0" emissive="#FFBA26" emissiveIntensity={0.65} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 島嶼後方五色粉彩小彩虹與蓬鬆棉花糖白雲 */}
      <group position={[0, 1.6, -15.5]}>
        {[
          { r: 12.2, color: '#FF8FB3' },
          { r: 11.7, color: '#FFB870' },
          { r: 11.2, color: '#FFE57F' },
          { r: 10.7, color: '#8BE8A8' },
          { r: 10.2, color: '#7AD8FF' },
        ].map((arc, idx) => (
          <mesh key={idx}>
            <torusGeometry args={[arc.r, 0.24, 8, 42, Math.PI]} />
            <meshBasicMaterial color={arc.color} transparent opacity={0.42} />
          </mesh>
        ))}
      </group>
      {[
        [-11, 7.2, -14, 1.1],
        [10.5, 8.2, -15, 1.2],
        [-3, 9.5, -16, 0.95],
      ].map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh>
            <sphereGeometry args={[1.35, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.92} />
          </mesh>
          <mesh position={[-1.15, -0.22, 0]}>
            <sphereGeometry args={[0.98, 12, 12]} />
            <meshBasicMaterial color="#FFFDF8" transparent opacity={0.9} />
          </mesh>
          <mesh position={[1.15, -0.2, 0]}>
            <sphereGeometry args={[1.02, 12, 12]} />
            <meshBasicMaterial color="#FFFDF8" transparent opacity={0.9} />
          </mesh>
        </group>
      ))}
      <Sparkles count={28} scale={[16, 7, 14]} position={[0, 3.2, -1]} size={3} speed={0.35} opacity={0.75} color="#FFF3B0" />

      {/* 島嶼周圍粉櫻花樹、翠綠大樹、藍水晶路燈與天空夢幻瀑布島嶼 */}
      <SakuraTree3D position={[-5.6, 0, -3.2]} scale={0.72} />
      <FairyOakTree3D position={[5.6, 0, -3.2]} scale={0.72} />
      <CrystalGardenLamp3D position={[-3.4, 0, 1.8]} />
      <CrystalGardenLamp3D position={[3.4, 0, 1.8]} />
      <WaterfallSkyIsland3D position={[-13.5, 3.6, -12.5]} scale={0.78} phase={0.8} withTower />
      <WaterfallSkyIsland3D position={[13.5, 4.2, -11.5]} scale={0.74} phase={2.4} withTower={false} />
      <CandyAirship3D position={[9.2, 6.8, -11.5]} scale={0.68} />

      {/* 庭院左前方的蛋仔派對Ｑ彈果凍彈跳床 */}
      <EggyBouncePad position={[-4.5, 0.02, 2.3]} color="#FF78B4" />

      {/* 玩家角色可在個人夢幻島嶼自由走動、二段跳躍與彈跳 */}
      <DreamIslandPlayer appearance={appearance} orbitRef={orbitRef} />

      {/* 已放置的家具與學習成就獎盃 */}
      {layout.placedItems.map((item) => (
        <IslandItemMesh
          key={item.instanceId}
          item={item}
          selected={selectedInstanceId === item.instanceId}
          onSelect={() => onSelectInstance(item.instanceId)}
        />
      ))}
    </group>
  );
};

export const DreamIsland3D: React.FC<{
  layout: IslandLayout;
  appearance: CharacterAppearance;
  selectedInstanceId: string | null;
  onSelectInstance: (id: string) => void;
  onPlaceOrMoveTo: (x: number, z: number) => void;
}> = (props) => {
  const orbitRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { save } = useGame();

  return (
    <Canvas fallback={<WebGLFallback sceneName="夢幻島嶼" />} gl={{ antialias: false, powerPreference: 'default' }} onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }} shadows={save?.settings.graphicsQuality !== 'low'} dpr={save?.settings.graphicsQuality === 'high' ? [1.25, 2] : save?.settings.graphicsQuality === 'balanced' ? [1.25, 1.75] : [1.25, 1.5]} camera={{ position: [0, 6.2, 11.5], fov: 46 }}>
        <GraphicsQualityController quality={save?.settings.graphicsQuality || 'high'} />
      <ResponsivePerspectiveCamera baseFov={46} />
      <color attach="background" args={['#7EC8FF']} />
      <ambientLight intensity={0.55} color="#FFFDF5" />
      <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
      <directionalLight position={[12, 22, 14]} intensity={1.35} color="#FFF7DC" castShadow />
      <Suspense fallback={null}>
        <IslandStage {...props} orbitRef={orbitRef} />
        <OrbitControls
          ref={orbitRef}
          enablePan={false}
          minDistance={5.8}
          maxDistance={18}
          maxPolarAngle={Math.PI * 0.46}
        />
      </Suspense>
    </Canvas>
  );
};
