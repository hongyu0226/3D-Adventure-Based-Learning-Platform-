import React, { Suspense, useEffect, useRef, useState } from 'react';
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
      visualRef.current.rotation.y = THREE.MathUtils.lerp(visualRef.current.rotation.y, facingRef.current, 0.22);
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

// 個人夢幻島嶼浮動基地模型
const IslandStage: React.FC<{
  layout: IslandLayout;
  appearance: CharacterAppearance;
  selectedInstanceId: string | null;
  orbitRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
  onSelectInstance: (id: string) => void;
  onPlaceOrMoveTo: (x: number, z: number) => void;
}> = ({ layout, appearance, selectedInstanceId, orbitRef, onSelectInstance, onPlaceOrMoveTo }) => {
  const islandRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (islandRef.current) {
      islandRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.06;
    }
  });

  const groundColor =
    layout.groundTheme === 'starlight'
      ? '#A3A8F5'
      : layout.groundTheme === 'beach'
      ? '#F7DC9C'
      : '#82D478';

  return (
    <group ref={islandRef}>
      {/* 浮空島底部岩石（頂面徹底壓低在 y=-0.45 以下，避免與草坪產生重疊閃爍 Z-Fighting） */}
      <mesh position={[0, -2.55, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[7.15, 4.2, 24]} />
        <meshStandardMaterial color="#9C846E" roughness={0.92} />
      </mesh>
      <mesh
        position={[0, -0.25, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onPlaceOrMoveTo(Math.round(e.point.x * 2) / 2, Math.round(e.point.z * 2) / 2);
        }}
      >
        <cylinderGeometry args={[7.8, 7.35, 0.5, 48]} />
        <meshStandardMaterial color={groundColor} roughness={0.82} />
      </mesh>
      {/* 島嶼邊緣可愛圓石圍邊 */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.72, 0.14, 10, 48]} />
        <meshStandardMaterial color="#F7E6C4" roughness={0.75} />
      </mesh>

      {/* 玩家專屬可愛夢想城堡小屋（呼應參考圖白牆藍頂塔尖與金色裝飾風格） */}
      <group position={[0, 0, -2.5]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 2.7, 3.1]} />
          <meshStandardMaterial color={layout.houseWallColor} roughness={0.62} />
        </mesh>
        <mesh position={[0, 3.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.2, 2.0, 4]} />
          <meshStandardMaterial color={layout.houseRoofColor} roughness={0.4} />
        </mesh>
        {/* 右側精靈鐘樓小尖塔 */}
        <group position={[2.25, 0, -0.35]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.82, 3.7, 16]} />
            <meshStandardMaterial color={layout.houseWallColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 4.3, 0]} castShadow>
            <coneGeometry args={[0.98, 1.65, 16]} />
            <meshStandardMaterial color={layout.houseRoofColor} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.22, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#FFE154" emissive="#FFA800" emissiveIntensity={0.45} />
          </mesh>
        </group>
        {/* 金框夢幻拱門與發光圓窗 */}
        <mesh position={[0, 0.88, 1.57]}>
          <capsuleGeometry args={[0.52, 0.85, 8, 14]} />
          <meshStandardMaterial color="#A86932" />
        </mesh>
        <mesh position={[0, 2.95, 1.05]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#FFE354" emissive="#FFA800" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-1.12, 1.5, 1.57]}>
          <circleGeometry args={[0.36, 16]} />
          <meshStandardMaterial color="#FFE98A" emissive="#FFBA26" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[1.12, 1.5, 1.57]}>
          <circleGeometry args={[0.36, 16]} />
          <meshStandardMaterial color="#FFE98A" emissive="#FFBA26" emissiveIntensity={0.35} />
        </mesh>
      </group>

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
    <Canvas fallback={<WebGLFallback sceneName="夢幻島嶼" />} gl={{ antialias: false, powerPreference: 'default' }} onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }} shadows={save?.settings.graphicsQuality !== 'low'} dpr={save?.settings.graphicsQuality === 'high' ? [1, 2] : save?.settings.graphicsQuality === 'balanced' ? [1, 1.5] : 1} camera={{ position: [0, 6.2, 11.5], fov: 46 }}>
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
