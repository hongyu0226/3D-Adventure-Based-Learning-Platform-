import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { CapsuleCollider, CuboidCollider, CylinderCollider, Physics, RapierRigidBody, RigidBody } from '@react-three/rapier';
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
  FairyOakTree3D,
  GrandStarCastle3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

// 地面大廳廣場的中央五芒星鑲嵌磁磚與石磚紋理
const PlazaFloorMesh: React.FC = () => {
  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 2.45;
    const innerR = 1.05;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  return (
    <group>
      {/* 外圍青綠草原浮空大陸底盤 */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[28, 22, 0.9, 48]} />
        <meshStandardMaterial color="#83D47E" roughness={0.88} />
      </mesh>
      {/* 廣場奶油米白主石磚圓台 */}
      <mesh position={[0, 0.01, 0.4]} receiveShadow>
        <cylinderGeometry args={[12.8, 13.2, 0.14, 48]} />
        <meshStandardMaterial color="#F2DFBE" roughness={0.78} />
      </mesh>
      {/* 淡藍紫廣場邊緣裝飾磚環（高度嚴格分層避免任何 Z-Fighting 閃爍） */}
      <mesh position={[0, 0.084, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[11.4, 12.75, 48]} />
        <meshStandardMaterial color="#A3B6EB" roughness={0.72} />
      </mesh>
      {/* 內圈金黃邊線 */}
      <mesh position={[0, 0.087, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.75, 48]} />
        <meshStandardMaterial color="#FFD269" roughness={0.45} />
      </mesh>
      {/* 前景中央大星星地磚徽章 */}
      <mesh geometry={starGeo} position={[0, 0.091, 4.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#FFCC57" roughness={0.42} metalness={0.08} />
      </mesh>
    </group>
  );
};

// 背景夢幻知識學園主城堡群（還原參考圖星願大城堡、書本學院、天文望遠鏡圓頂與鐘樓）
const FairytaleCastle: React.FC = () => {
  return (
    <group>
      <GrandStarCastle3D position={[0, 0, -19.5]} scale={1.06} />
      <BookAcademyBuilding3D position={[-15.2, 0, -10.5]} scale={0.86} rotationY={0.48} />
      <ObservatoryDomeBuilding3D position={[15.2, 0, -10.5]} scale={0.92} rotationY={-0.48} />
      <ClocktowerBuilding3D position={[-19.5, 0, -16.8]} scale={0.94} rotationY={0.35} />
    </group>
  );
};

// 天空瀑布浮空島嶼、星願飛空艇與夢幻彩虹（呼應蛋仔派對與城堡天際線）
const SkyWorldBackdrop: React.FC<{ lowQuality?: boolean }> = ({ lowQuality }) => {
  return (
    <group>
      {/* 左側與右側瀑布浮空小島 */}
      <WaterfallSkyIsland3D position={[-20.5, 7.2, -16.5]} scale={1.05} phase={0} withTower />
      <WaterfallSkyIsland3D position={[20.5, 6.8, -15.5]} scale={1.0} phase={2.1} withTower={false} />

      {/* 空中巡航星願飛空艇 */}
      <CandyAirship3D position={[13.8, 9.8, -14.5]} scale={0.88} />

      {/* 城堡後方的粉彩雙色星願彩虹 */}
      {!lowQuality && (
        <group position={[0, 3.2, -26.5]}>
          <mesh>
            <torusGeometry args={[18.5, 0.36, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#FF9EBB" transparent opacity={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[17.8, 0.34, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#FFE47A" transparent opacity={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[17.1, 0.34, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#7AD8FF" transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {/* 蓬鬆的白雲群 */}
      {!lowQuality &&
        [
          [-16, 11.2, -25, 1.45],
          [-6, 13.5, -27, 1.25],
          [8, 12.6, -26, 1.55],
          [21, 10.2, -23, 1.35],
        ].map(([x, y, z, s], idx) => (
          <group key={idx} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.6, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.92} />
            </mesh>
            <mesh position={[-1.4, -0.3, 0]}>
              <sphereGeometry args={[1.15, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
            </mesh>
            <mesh position={[1.4, -0.25, 0]}>
              <sphereGeometry args={[1.2, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
    </group>
  );
};

// 歐風藍水晶花園路燈、櫻花／綠樹、雕花石欄杆與蛋仔廣場彈床
const PlazaDecorations: React.FC = () => {
  const lanterns: Array<[number, number, number]> = [
    [-9.2, 0, 1.0],
    [9.2, 0, 1.0],
    [-5.2, 0, -4.4],
    [5.2, 0, -4.4],
  ];

  const bushes: Array<{ pos: [number, number, number]; flowerColor: string }> = [
    { pos: [-10.2, 0, 2.2], flowerColor: '#FF82A9' },
    { pos: [-7.6, 0, 0.4], flowerColor: '#FFD859' },
    { pos: [10.2, 0, 2.2], flowerColor: '#FF82A9' },
    { pos: [7.6, 0, 0.4], flowerColor: '#75C3FF' },
    { pos: [-5.6, 0, -5.2], flowerColor: '#FF91B8' },
    { pos: [5.6, 0, -5.2], flowerColor: '#FFE066' },
  ];

  return (
    <group>
      {/* 廣場周圍雕花石頭欄杆環飾（預留正面入口與中央階梯開口） */}
      {[-110, -90, -70, -50, 50, 70, 90, 110].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.sin(rad) * 12.2;
        const rz = -Math.cos(rad) * 12.2 + 0.4;
        return (
          <group key={deg} position={[rx, 0, rz]} rotation={[0, -rad, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[2.1, 0.72, 0.35]} />
              <meshStandardMaterial color="#F5EDE6" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[2.25, 0.16, 0.44]} />
              <meshStandardMaterial color="#FFE2AA" roughness={0.5} />
            </mesh>
          </group>
        );
      })}

      {lanterns.map((pos, idx) => (
        <CrystalGardenLamp3D key={idx} position={pos} />
      ))}

      {bushes.map((b, idx) => (
        <group key={idx} position={b.pos}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.68, 14, 14]} />
            <meshStandardMaterial color="#67BF6A" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 0.35, 0.25]} castShadow>
            <sphereGeometry args={[0.48, 12, 12]} />
            <meshStandardMaterial color="#59B35C" roughness={0.85} />
          </mesh>
          <mesh position={[-0.38, 0.32, 0.22]} castShadow>
            <sphereGeometry args={[0.44, 12, 12]} />
            <meshStandardMaterial color="#7AD47C" roughness={0.85} />
          </mesh>
          <mesh position={[0.15, 0.95, 0.28]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color={b.flowerColor} />
          </mesh>
          <mesh position={[-0.28, 0.72, 0.48]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#FFF387" />
          </mesh>
        </group>
      ))}

      {/* 廣場周圍交替栽種夢幻粉櫻花樹與翠綠大樹（呼應素材右中植被造型） */}
      <SakuraTree3D position={[-11.8, 0, -5.8]} scale={0.95} />
      <FairyOakTree3D position={[-13.5, 0, -1.8]} scale={0.9} />
      <SakuraTree3D position={[11.8, 0, -5.8]} scale={0.95} />
      <FairyOakTree3D position={[13.5, 0, -1.8]} scale={0.9} />
      <SakuraTree3D position={[-10.8, 0, 5.5]} scale={0.85} />
      <SakuraTree3D position={[10.8, 0, 5.5]} scale={0.85} />

      {/* 蛋仔派對趣味廣場雙側彈跳果凍床 */}
      <EggyBouncePad position={[-6.8, 0.08, 6.2]} color="#FF78B4" />
      <EggyBouncePad position={[6.8, 0.08, 6.2]} color="#5AD2FF" />
    </group>
  );
};

// 單一科目發光全息底座、守護吉祥物與木框懸浮招牌
const SubjectPedestalNode: React.FC<{
  subject: SubjectInfo;
  position: [number, number, number];
  elevated?: boolean;
  progressText: string;
  hasWeakness?: boolean;
  isNearby: boolean;
  onSelect: () => void;
}> = ({ subject, position, elevated = false, progressText, hasWeakness, isNearby, onSelect }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const mascotAppearance = useMemo<CharacterAppearance>(() => {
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

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.8;
    }
  });

  // 面對玩家出生點方向朝前轉向
  const faceAngle = Math.atan2(-position[0], 4.6 - position[2]);

  return (
    <group position={position}>
      {/* 若為中央數學高台，加上金色階梯座 */}
      {elevated && (
        <mesh position={[0, -0.28, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.15, 2.45, 0.58, 32]} />
          <meshStandardMaterial color="#F4DEBA" roughness={0.65} />
        </mesh>
      )}

      {/* 發光科技底座 */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow onClick={onSelect}>
        <cylinderGeometry args={[1.45, 1.62, 0.32, 32]} />
        <meshStandardMaterial color="#37519E" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.06, 32]} />
        <meshStandardMaterial color={subject.themeColor} emissive={subject.glowColor} emissiveIntensity={isNearby ? 1.4 : 0.75} />
      </mesh>

      {/* 全息旋轉光環 */}
      <mesh ref={ringRef} position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.56, 36]} />
        <meshBasicMaterial color={subject.accentColor} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {/* 科目榮耀直立垂旗裝飾（呼應慶典掛旗視覺素材） */}
      <group position={[1.76, 0, -0.35]} rotation={[0, faceAngle * 0.45, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 2.1, 10]} />
          <meshStandardMaterial color="#9A683B" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.14, 0]}>
          <sphereGeometry args={[0.085, 10, 10]} />
          <meshStandardMaterial color="#FFD54A" metalness={0.4} roughness={0.25} />
        </mesh>
        <mesh position={[0.24, 1.98, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.56, 8]} />
          <meshStandardMaterial color="#FFD54A" roughness={0.35} />
        </mesh>
        <mesh position={[0.26, 1.48, 0]} castShadow>
          <boxGeometry args={[0.42, 0.92, 0.035]} />
          <meshStandardMaterial color={subject.themeColor} roughness={0.5} />
        </mesh>
        <mesh position={[0.26, 0.96, 0]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.22, 0.22, 4]} />
          <meshStandardMaterial color={subject.accentColor} roughness={0.4} />
        </mesh>
        <mesh position={[0.26, 1.54, 0.028]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#FFF6C4" emissive={subject.accentColor} emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* 科目守護小吉祥物 */}
      <ChibiBeanMascot
        appearance={mascotAppearance}
        position={[0, 0.36, 0]}
        rotationY={faceAngle}
        scale={0.84}
        isBouncing={isNearby || subject.id === 'math'}
        isLabCoat={subject.id === 'science'}
        onClick={onSelect}
      />

      {/* 數學中央高台專屬星塵特效 */}
      {(elevated || isNearby) && <Sparkles count={18} scale={2.4} size={4} speed={0.5} color={subject.accentColor} position={[0, 1.3, 0]} />}

      {/* 吉祥物頭上懸浮的原生 3D 立體木牌招牌（一比一重現截圖頂部木牌風格） */}
      <FloatingWoodenSign3D
        position={[0, 2.26, 0]}
        scale={1.12}
        title={subject.name}
        subtitle={progressText}
        subjectId={subject.id}
        hasWeakness={hasWeakness}
        isNearby={isNearby}
        variant="wood"
        onClick={() => {
          SoundService.playClick();
          onSelect();
        }}
      />
    </group>
  );
};

// 個人夢幻島嶼水晶傳送門與任務公告板
const ExtraLobbyPortals: React.FC<{
  nearbyId: string | null;
  onOpenIsland: () => void;
  onOpenTasks: () => void;
}> = ({ nearbyId, onOpenIsland, onOpenTasks }) => {
  return (
    <group>
      {/* 右側：個人夢幻島嶼傳送門 */}
      <group position={[8.6, 0, 3.6]} rotation={[0, -0.6, 0]} onClick={onOpenIsland}>
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <cylinderGeometry args={[1.4, 1.55, 0.28, 24]} />
          <meshStandardMaterial color="#83D9F7" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <torusGeometry args={[1.05, 0.16, 12, 28, Math.PI]} />
          <meshStandardMaterial color="#FFE18C" emissive="#FFB028" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-1.05, 0.85, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 1.4, 12]} />
          <meshStandardMaterial color="#F2E2C4" />
        </mesh>
        <mesh position={[1.05, 0.85, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 1.4, 12]} />
          <meshStandardMaterial color="#F2E2C4" />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <circleGeometry args={[0.92, 24]} />
          <meshBasicMaterial color="#73ECFF" transparent opacity={0.48} side={THREE.DoubleSide} />
        </mesh>
        <FloatingWoodenSign3D
          position={[0, 2.75, 0]}
          scale={0.95}
          title="個人夢幻島嶼"
          badgeEmoji="🏝️"
          isNearby={nearbyId === 'dream-island'}
          variant="sky"
          onClick={onOpenIsland}
        />
      </group>

      {/* 左側：每日任務與考前學習公告板 */}
      <group position={[-8.6, 0, 3.6]} rotation={[0, 0.6, 0]} onClick={onOpenTasks}>
        <mesh position={[-0.7, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.8, 10]} />
          <meshStandardMaterial color="#8F592C" />
        </mesh>
        <mesh position={[0.7, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.8, 10]} />
          <meshStandardMaterial color="#8F592C" />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[1.85, 1.15, 0.14]} />
          <meshStandardMaterial color="#DFAC6B" />
        </mesh>
        <mesh position={[0, 1.35, 0.08]}>
          <boxGeometry args={[1.6, 0.92, 0.04]} />
          <meshStandardMaterial color="#FFF7E4" />
        </mesh>
        <FloatingWoodenSign3D
          position={[0, 2.38, 0]}
          scale={0.95}
          title="任務與考前公告"
          badgeEmoji="📜"
          isNearby={nearbyId === 'notice-board'}
          variant="cream"
          onClick={onOpenTasks}
        />
      </group>
    </group>
  );
};

// 主角玩家控制器（支援 Rapier 物理碰撞 + WASD/搖桿移動 + Space 跳躍 + 滑鼠拖曳轉向鏡頭 + E 互動）
const PlayerControllerAndCamera: React.FC<{
  appearance: CharacterAppearance;
  subjects: SubjectInfo[];
  pedestalPositions: Record<SubjectId, [number, number, number]>;
  onInteractSubject: (id: SubjectId) => void;
  onOpenIsland: () => void;
  onOpenTasks: () => void;
}> = ({ appearance, subjects, pedestalPositions, onInteractSubject, onOpenIsland, onOpenTasks }) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualGroupRef = useRef<THREE.Group>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0); // 初始鏡頭正對後方五科弧形與前方主角正面
  const pitchRef = useRef(0.22);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const facingRef = useRef(0); // 0 = 面向正前方鏡頭方向（如截圖展示姿態）
  const lastBounceRef = useRef(0);
  const autoEnteredRef = useRef(false);
  const lobbyElapsedRef = useRef(0);
  const [isMoving, setIsMoving] = useState(false);

  const { camera, gl } = useThree();
  const { worldInputRef, modal, nearbyTarget, setNearbyTarget } = useGame();
  const nearbyRef = useRef(nearbyTarget);
  nearbyRef.current = nearbyTarget;

  // 鍵盤移動與 E 鍵互動監聽
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal) return;
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === ' ' || e.code === 'Space') {
        worldInputRef.current.jumpRequested = true;
      }
      if (k === 'e') {
        const cur = nearbyRef.current;
        if (cur?.kind === 'subject') {
          onInteractSubject(cur.id as SubjectId);
        } else if (cur?.kind === 'island') {
          onOpenIsland();
        } else if (cur?.kind === 'tasks') {
          onOpenTasks();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [modal, worldInputRef, onInteractSubject, onOpenIsland, onOpenTasks]);

  // 滑鼠拖曳旋轉 3D 鏡頭
  useEffect(() => {
    const dom = gl.domElement;
    let activePointerId: number | null = null;
    const previousTouchAction = dom.style.touchAction;
    // 場景只允許單指旋轉；雙指縮放／捏合不交給鏡頭，避免誤觸造成 360 度亂轉。
    dom.style.touchAction = 'none';
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) {
        // 第二根手指進入時立即取消本次旋轉，不累積雙指位移。
        isDraggingRef.current = false;
        activePointerId = null;
        return;
      }
      activePointerId = e.pointerId;
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      try { dom.setPointerCapture(e.pointerId); } catch { /* pointer may already be released */ }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || activePointerId !== e.pointerId) return;
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      // 提高觸控鏡頭靈敏度，並限制每一影格最大位移，避免突然甩動。
      const sensitivity = e.pointerType === 'touch' ? 0.009 : 0.008;
      yawRef.current -= THREE.MathUtils.clamp(dx, -90, 90) * sensitivity;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + THREE.MathUtils.clamp(dy, -70, 70) * 0.006, 0.08, 0.65);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      isDraggingRef.current = false;
      activePointerId = null;
    };
    const onPointerCancel = (e: PointerEvent) => onPointerUp(e);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    return () => {
      dom.style.touchAction = previousTouchAction;
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    lobbyElapsedRef.current += Math.min(0.05, delta);

    const pos = body.translation();
    const vel = body.linvel();

    // 對話或彈窗開啟時暫停背景角色移動防止誤觸
    if (modal) {
      body.setLinvel({ x: 0, y: vel.y, z: 0 }, true);
      if (isMoving) setIsMoving(false);
    } else {
      const k = keysRef.current;
      let inputX = worldInputRef.current.moveX;
      let inputZ = worldInputRef.current.moveY;
      if (k['a'] || k['arrowleft']) inputX -= 1;
      if (k['d'] || k['arrowright']) inputX += 1;
      if (k['w'] || k['arrowup']) inputZ += 1;
      if (k['s'] || k['arrowdown']) inputZ -= 1;

      const len = Math.hypot(inputX, inputZ);
      const speed = 5.4;
      if (len > 0.08) {
        const nx = inputX / Math.max(1, len);
        const nz = inputZ / Math.max(1, len);
        // 依照攝影機方位角換算世界移動方向
        const yaw = yawRef.current;
        const forwardX = -Math.sin(yaw);
        const forwardZ = -Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);

        const vx = (rightX * nx + forwardX * nz) * speed;
        const vz = (rightZ * nx + forwardZ * nz) * speed;
        body.setLinvel({ x: vx, y: vel.y, z: vz }, true);
        facingRef.current = Math.atan2(vx, vz);
        if (!isMoving) setIsMoving(true);
      } else {
        body.setLinvel({ x: 0, y: vel.y, z: 0 }, true);
        if (isMoving) setIsMoving(false);
      }

      if (worldInputRef.current.jumpRequested) {
        worldInputRef.current.jumpRequested = false;
        if (Math.abs(vel.y) < 0.25 && pos.y < 0.45) {
          body.setLinvel({ x: vel.x, y: 8.2, z: vel.z }, true);
          SoundService.playJump();
        }
      }

      // 踩上廣場左右兩座蛋仔派對果凍彈床可高高彈跳！
      const nowSec = performance.now() * 0.001;
      const nearPad =
        Math.hypot(pos.x + 6.8, pos.z - 6.2) < 1.15 || Math.hypot(pos.x - 6.8, pos.z - 6.2) < 1.15;
      if (nearPad && pos.y < 0.55 && nowSec - lastBounceRef.current > 0.45) {
        lastBounceRef.current = nowSec;
        body.setLinvel({ x: vel.x, y: 12.2, z: vel.z }, true);
        SoundService.playJump();
      }

      // 防止跌出廣場外緣
      if (pos.y < -3) {
        body.setTranslation({ x: 0, y: 0.25, z: 4.6 }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
    }

    // 同步 3D 視覺外觀位置與朝向（使球鞋剛好踩在石磚廣場表面 y=0.08 上）
    if (visualGroupRef.current) {
      visualGroupRef.current.position.set(pos.x, pos.y + 0.03, pos.z);
      visualGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        visualGroupRef.current.rotation.y,
        facingRef.current,
        0.18
      );
    }

    // 平滑追蹤攝影機（對齊參考截圖低角度視野，完整展現前景主角、中景五科弧線與背景城堡天際線）
    const dist = 6.0;
    const camX = pos.x + Math.sin(yawRef.current) * dist * Math.cos(pitchRef.current);
    const camZ = pos.z + Math.cos(yawRef.current) * dist * Math.cos(pitchRef.current);
    const camY = pos.y + 1.2 + Math.sin(pitchRef.current) * dist * 0.65;
    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.14);
    camera.lookAt(pos.x, pos.y + 1.65, pos.z - 8.5);

    // 偵測玩家是否靠近五大科目底座、夢幻島嶼傳送門或公告板（直接走近底座或光門自動進入並清除提示）
    let nextTarget: typeof nearbyTarget = null;
    for (const sub of subjects) {
      const p = pedestalPositions[sub.id];
      const d = Math.hypot(pos.x - p[0], pos.z - p[2]);
      if (d < 2.85) {
        if (!modal && !autoEnteredRef.current && lobbyElapsedRef.current > 0.7 && d < 2.2) {
          autoEnteredRef.current = true;
          setNearbyTarget(null);
          onInteractSubject(sub.id);
          return;
        }
        nextTarget = { kind: 'subject', id: sub.id, label: `${sub.name}・${sub.worldName}` };
        break;
      }
    }
    const islandDist = Math.hypot(pos.x - 8.6, pos.z - 3.6);
    if (!nextTarget && islandDist < 2.6) {
      if (!modal && !autoEnteredRef.current && lobbyElapsedRef.current > 0.7 && islandDist < 1.8) {
        autoEnteredRef.current = true;
        setNearbyTarget(null);
        onOpenIsland();
        return;
      }
      nextTarget = { kind: 'island', id: 'dream-island', label: '個人夢幻島嶼' };
    }
    if (!nextTarget && Math.hypot(pos.x + 8.6, pos.z - 3.6) < 2.6) {
      nextTarget = { kind: 'tasks', id: 'notice-board', label: '每日任務與學習中心' };
    }

    if (
      nextTarget?.id !== nearbyRef.current?.id ||
      nextTarget?.kind !== nearbyRef.current?.kind
    ) {
      setNearbyTarget(nextTarget);
    }
  });

  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="dynamic"
        position={[0, 0.12, 4.6]}
        enabledRotations={[false, false, false]}
        lockRotations
        linearDamping={0.4}
        colliders={false}
      >
        <CapsuleCollider args={[0.38, 0.5]} position={[0, 0.88, 0]} />
      </RigidBody>

      <group ref={visualGroupRef} position={[0, 0.08, 4.6]}>
        <ChibiBeanMascot appearance={appearance} scale={1.06} isMoving={isMoving} />
      </group>
    </>
  );
};

export const MainLobbyScene: React.FC = () => {
  const {
    save,
    subjects,
    subjectSummaries,
    nearbyTarget,
    enterSubjectWorld,
    setScreen,
    setModal,
  } = useGame();

  const quality = save?.settings.graphicsQuality || 'high';
  const lowQuality = quality === 'low';

  const pedestalPositions = useMemo<Record<SubjectId, [number, number, number]>>(
    () => ({
      chinese: [-6.4, 0.06, -1.0],
      english: [-3.3, 0.06, -2.5],
      math: [0, 0.58, -3.5],
      social: [3.3, 0.06, -2.5],
      science: [6.4, 0.06, -1.0],
    }),
    []
  );

  if (!save) return null;

  return (
    <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#55B2FA] via-[#9AD6FF] to-[#E6F7FF]">
      <Canvas
        shadows={!lowQuality}
        dpr={quality === 'high' ? [1, 2] : quality === 'balanced' ? [1, 1.5] : 1}
        camera={{ position: [0, 3.2, 10.6], fov: 46, near: 0.1, far: 160 }}
      >
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={['#81CBFF']} />
        <fog attach="fog" args={['#CBEAFF', 30, 82]} />

        {/* 明亮清透的陽光卡通照明系統（含正面柔和補光，消除吉祥物底部陰暗） */}
        <ambientLight intensity={0.55} color="#FFFDF5" />
        <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
        <directionalLight
          position={[12, 22, 14]}
          intensity={1.35}
          color="#FFF7DC"
          castShadow={!lowQuality}
          shadow-mapSize={quality === 'high' ? [2048, 2048] : [1024, 1024]}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
        />
        <pointLight position={[0, 4.5, 4]} intensity={0.6} color="#FFE5A3" />

        <Suspense fallback={null}>
          <SkyWorldBackdrop lowQuality={lowQuality} />
          <FairytaleCastle />
          <PlazaFloorMesh />
          <PlazaDecorations />

          <Physics gravity={[0, -20, 0]}>
            {/* 廣場地面固定物理碰撞體 */}
            <RigidBody type="fixed" colliders={false}>
              <CylinderCollider args={[0.5, 13.5]} position={[0, -0.45, 0.4]} />
              {/* 周邊透明空氣牆防止掉出廣場外 */}
              <CuboidCollider args={[14, 4, 0.5]} position={[0, 2, 11.2]} />
              <CuboidCollider args={[14, 4, 0.5]} position={[0, 2, -8.5]} />
              <CuboidCollider args={[0.5, 4, 12]} position={[-12.2, 2, 1]} />
              <CuboidCollider args={[0.5, 4, 12]} position={[12.2, 2, 1]} />
            </RigidBody>

            {/* 五大科目底座碰撞與模型 */}
            {subjects.map((sub) => {
              const pos = pedestalPositions[sub.id];
              const stat = subjectSummaries?.[sub.id];
              const progressText = stat ? `${stat.completedUnitsCount}/${stat.totalUnitsCount} 單元` : '準備探索';
              return (
                <React.Fragment key={sub.id}>
                  <RigidBody type="fixed" colliders={false}>
                    <CylinderCollider args={[0.4, 1.4]} position={[pos[0], pos[1] + 0.2, pos[2]]} />
                  </RigidBody>
                  <SubjectPedestalNode
                    subject={sub}
                    position={pos}
                    elevated={sub.id === 'math'}
                    progressText={progressText}
                    hasWeakness={(stat?.weakPointCount || 0) > 0}
                    isNearby={nearbyTarget?.id === sub.id}
                    onSelect={() => enterSubjectWorld(sub.id)}
                  />
                </React.Fragment>
              );
            })}

            <ExtraLobbyPortals
              nearbyId={nearbyTarget?.id || null}
              onOpenIsland={() => {
                SoundService.playClick();
                setScreen('islandCustomization');
              }}
              onOpenTasks={() => {
                SoundService.playClick();
                setModal('dailyTasks');
              }}
            />

            <PlayerControllerAndCamera
              appearance={save.profile.appearance}
              subjects={subjects}
              pedestalPositions={pedestalPositions}
              onInteractSubject={(id) => enterSubjectWorld(id)}
              onOpenIsland={() => {
                SoundService.playPortalTransition('island');
                setScreen('islandCustomization');
              }}
              onOpenTasks={() => setModal('dailyTasks')}
            />
          </Physics>
        </Suspense>
      </Canvas>
    </div>
  );
};
