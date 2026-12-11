import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { WebGLFallback } from './WebGLFallback';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId, SubjectInfo } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { ResponsivePerspectiveCamera } from './ResponsivePerspectiveCamera';
import { EggyBouncePad } from './EggyDecorProps3D';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import {
  SUBJECT_BIOMES,
  SubjectGuideNpc3D,
  SubjectPortalGate3D,
  SubjectWorldFloorAndSky3D,
  SubjectWorldLandmarks3D,
} from './SubjectWorldEnvironment3D';

// 科目世界內可自由漫步、跳躍、360° 拖曳旋轉鏡頭與走入傳送門自動進入下一關的 3D 玩家與攝影機
const SubjectWorldPlayer: React.FC<{
  subjectId: SubjectId;
  appearance: CharacterAppearance;
  onNearGate: (near: boolean) => void;
  onEnterGate: () => void;
}> = ({ subjectId, appearance, onNearGate, onEnterGate }) => {
  const posRef = useRef(new THREE.Vector3(0, 0.02, 4.6));
  const velYRef = useRef(0);
  const jumpsUsedRef = useRef(0);
  const flipPitchRef = useRef(0);
  const dashTimerRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const spinPitchRef = useRef(0);
  const lastBounceRef = useRef(0);
  const elapsedRef = useRef(0);
  const enteredGateRef = useRef(false);
  const facingRef = useRef(Math.PI);
  const keysRef = useRef<Record<string, boolean>>({});
  const nearRef = useRef(false);
  const [moving, setMoving] = useState(false);

  // 自由 360° 旋轉視角狀態（滑鼠或觸控拖曳旋轉鏡頭）
  const yawRef = useRef(0);
  const pitchRef = useRef(0.24);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const targetCamPos = useRef(new THREE.Vector3());

  const groupRef = useRef<THREE.Group>(null);
  const mascotSpinRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const { worldInputRef, modal } = useGame();

  // 切換科目時重置出生位置、視角與傳送防重入鎖
  useEffect(() => {
    posRef.current.set(0, 0.02, 4.6);
    velYRef.current = 0;
    jumpsUsedRef.current = 0;
    flipPitchRef.current = 0;
    dashTimerRef.current = 0;
    enteredGateRef.current = false;
    elapsedRef.current = 0;
    yawRef.current = 0;
    pitchRef.current = 0.24;
  }, [subjectId]);

  // 滑鼠與單指觸控拖曳自由旋轉 360° 科目大廳場景
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.0065;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.0045, 0.08, 0.72);
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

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
        // 依目前旋轉後的鏡頭朝向計算移動方向，任何角度都能直覺操作
        const nx = ix / Math.max(1, len);
        const nz = iz / Math.max(1, len);
        const yaw = yawRef.current;
        const forwardX = -Math.sin(yaw);
        const forwardZ = -Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);

        const speed = isDashing ? 10.8 : 5.6;
        const vx = (forwardX * nz + rightX * nx) * speed;
        const vz = (forwardZ * nz + rightZ * nx) * speed;

        const nextX = p.x + vx * dt;
        const nextZ = p.z + vz * dt;
        const distFromCenter = Math.hypot(nextX, nextZ);
        if (distFromCenter <= 11.4) {
          p.x = nextX;
          p.z = nextZ;
        } else {
          const clampScale = 11.4 / distFromCenter;
          p.x = nextX * clampScale;
          p.z = nextZ * clampScale;
        }
        facingRef.current = Math.atan2(vx, vz);
        if (!moving) setMoving(true);
      } else if (isDashing) {
        const vx = Math.sin(facingRef.current) * 10.4;
        const vz = Math.cos(facingRef.current) * 10.4;
        const nextX = p.x + vx * dt;
        const nextZ = p.z + vz * dt;
        if (Math.hypot(nextX, nextZ) <= 11.4) {
          p.x = nextX;
          p.z = nextZ;
        }
        if (!moving) setMoving(true);
      } else if (moving) {
        setMoving(false);
      }

      // 跳躍與二段跳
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

      // 左右果凍彈跳床互動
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
      // 平滑角度插值（處理跨越 ±π 的最短旋轉路徑）
      let diff = facingRef.current - groupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y += diff * 0.22;
    }
    if (mascotSpinRef.current) {
      mascotSpinRef.current.rotation.x = spinPitchRef.current + flipPitchRef.current;
    }

    // 360° 環繞跟隨攝影機（支援自由拖曳旋轉俯仰視角）
    const dist = 7.6;
    const horiz = Math.cos(pitchRef.current) * dist;
    const camX = p.x + Math.sin(yawRef.current) * horiz;
    const camY = 1.65 + p.y * 0.55 + Math.sin(pitchRef.current) * dist;
    const camZ = p.z + Math.cos(yawRef.current) * horiz;

    targetCamPos.current.set(camX, camY, camZ);
    camera.position.lerp(targetCamPos.current, 0.14);
    camera.lookAt(p.x, 1.35 + p.y * 0.4, p.z - 1.2 * Math.cos(yawRef.current));

    const gateDist = Math.hypot(p.x, p.z + 2.2);
    const isNear = gateDist < 2.9;
    if (isNear !== nearRef.current) {
      nearRef.current = isNear;
      onNearGate(isNear);
    }

    // 走進關卡傳送拱門自動進入章節地圖
    if (!modal && !enteredGateRef.current && elapsedRef.current > 0.3 && gateDist < 2.25) {
      enteredGateRef.current = true;
      onNearGate(false);
      onEnterGate();
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.02, 4.6]}>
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

  useEffect(() => {
    return () => {
      setNearbyTarget(null);
    };
  }, [setNearbyTarget]);

  if (!save) return null;

  const lowQuality = save.settings.graphicsQuality === 'low';
  const biome = SUBJECT_BIOMES[subject.id];

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        fallback={<WebGLFallback sceneName="科目世界" />}
        gl={{ antialias: false, powerPreference: 'default' }}
        onCreated={({ gl }) => {
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
        shadows={!lowQuality}
        dpr={save.settings.graphicsQuality === 'high' ? [1.25, 2] : save.settings.graphicsQuality === 'balanced' ? [1.25, 1.75] : [1.25, 1.5]}
        camera={{ position: [0, 3.8, 11.4], fov: 46 }}
      >
        <GraphicsQualityController quality={save.settings.graphicsQuality} />
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={[biome.sky]} />
        <fog attach="fog" args={[biome.fog, 28, 78]} />
        <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
        <ambientLight intensity={0.58} color="#FFFDF5" />
        <directionalLight position={[12, 22, 14]} intensity={1.38} color="#FFF7DC" castShadow />

        <Suspense fallback={null}>
          {/* 全面重繪的五科高畫質拼花地面、雕花圍欄與天際背景 */}
          <SubjectWorldFloorAndSky3D subjectId={subject.id} lowQuality={lowQuality} />

          {/* 五科專屬精緻主題建築與地標 */}
          <SubjectWorldLandmarks3D subjectId={subject.id} />

          {/* 兩側蛋仔果凍彈跳床 */}
          <EggyBouncePad position={[-5.2, 0.04, 4.4]} color={biome.accent} />
          <EggyBouncePad position={[5.2, 0.04, 4.4]} color={biome.secondary} />

          {/* 華麗白玉雕花傳送拱門 */}
          <SubjectPortalGate3D subject={subject} onEnter={onEnterChapterMap} />

          {/* 豪華全套主題換裝指引人與魔導講台 */}
          <SubjectGuideNpc3D
            subject={subject}
            onTalk={() => {
              SoundService.playClick();
              setNpcDialogOpen((v) => !v);
            }}
          />

          {/* 支援 360° 自由拖曳旋轉視角的 3D 玩家 */}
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

      {/* 底部輕巧 360° 旋轉視角提示膠囊 */}
      {!npcDialogOpen && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-20 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-[#1B2F66]/75 px-3.5 py-1 text-xs font-black text-[#FFF7DC] shadow backdrop-blur-sm">
          <HandDrawnIcon name="rotate" className="w-4 h-4" />
          <span>拖曳畫面可 360° 旋轉欣賞{subject.worldName}</span>
        </div>
      )}

      {/* 升級版精巧指引人對話泡泡（限制寬度與留白，絕不遮擋左下搖桿與右下跳躍按鈕） */}
      {npcDialogOpen && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 rounded-[24px] border-[3px] border-[#E2BC7D] bg-gradient-to-b from-[#FFFDF9] to-[#FBF3E3] p-3.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.95),0_8px_0_#C6954C,0_16px_36px_rgba(20,28,60,0.34)]"
          style={{ width: 'min(24rem, calc(100vw - 15rem))', minWidth: '15.5rem' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs md:text-sm font-black text-[#4B2C08]">
                <HandDrawnIcon name="sparkles" className="w-4 h-4 shrink-0" />
                <span className="truncate">{subject.mascotName}（{subject.worldName}）</span>
              </div>
              <p className="text-xs md:text-sm font-bold text-[#6A4A20] leading-snug">「{subject.mascotQuote}」</p>
              <p className="text-[11px] font-bold text-[#8D6835] leading-snug">{subject.gameModeDescription}</p>
            </div>
            <button
              onClick={() => {
                SoundService.playClick();
                setNpcDialogOpen(false);
              }}
              className="shrink-0 whitespace-nowrap text-[11px] font-black px-2.5 py-1 rounded-full bg-[#F5E0B8] text-[#5C3408] hover:bg-[#EED29E] cursor-pointer"
            >
              收起
            </button>
          </div>
          <div className="mt-2.5 flex justify-end">
            <button
              onClick={() => {
                SoundService.playFanfare();
                onEnterChapterMap();
              }}
              className="gold-cta inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-black text-[#4B2C08] cursor-pointer"
            >
              <HandDrawnIcon name="play" className="w-3.5 h-3.5" />
              <span>進入 {subject.gameModeName}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
