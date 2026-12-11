import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { GraphicsQualityController } from './GraphicsQualityController';
import { WebGLFallback } from './WebGLFallback';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId, SubjectInfo } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { ResponsivePerspectiveCamera } from './ResponsivePerspectiveCamera';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';
import { LobbyNoticeBoard3D } from './LobbyNoticeBoard3D';
import { LobbySubjectPedestal3D } from './LobbySubjectPedestal3D';
import { PlazaFloorMesh, FairytaleCastle, SkyWorldBackdrop, PlazaDecorations } from './MainLobbyDecorations';

// 個人夢幻島嶼水晶傳送門與任務公告板
const ExtraLobbyPortals: React.FC<{
  nearbyId: string | null;
  examDate?: string;
  onOpenIsland: () => void;
  onOpenTasks: () => void;
}> = ({ nearbyId, examDate, onOpenIsland, onOpenTasks }) => {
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

      {/* 左側：每日任務與考前學習公告板（精緻屋簷軟木塞布告欄＋豐富公告海報） */}
      <LobbyNoticeBoard3D
        position={[-8.6, 0, 3.6]}
        rotation={[0, 0.6, 0]}
        isNearby={nearbyId === 'notice-board'}
        examDate={examDate}
        onClick={onOpenTasks}
      />
    </group>
  );
};

// 主角玩家控制器（輕量零 WASM 運動學碰撞 + WASD/搖桿移動 + 二段跳躍 + 滑鼠拖曳轉向鏡頭 + E 互動）
const PlayerControllerAndCamera: React.FC<{
  appearance: CharacterAppearance;
  subjects: SubjectInfo[];
  pedestalPositions: Record<SubjectId, [number, number, number]>;
  onInteractSubject: (id: SubjectId) => void;
  onOpenIsland: () => void;
  onOpenTasks: () => void;
}> = ({ appearance, subjects, pedestalPositions, onInteractSubject, onOpenIsland, onOpenTasks }) => {
  const posRef = useRef(new THREE.Vector3(0, 0.08, 4.6));
  const velYRef = useRef(0);
  const camTargetRef = useRef(new THREE.Vector3(0, 3.2, 10.6));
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
    const onWheel = (event: WheelEvent) => { event.preventDefault(); };
    dom.addEventListener('wheel', onWheel, { passive: false });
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
      e.preventDefault();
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
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    lobbyElapsedRef.current += dt;
    const pos = posRef.current;
    const floorY = 0.08;

    // 對話或彈窗開啟時暫停背景角色移動防止誤觸
    if (modal) {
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
        pos.x += vx * dt;
        pos.z += vz * dt;
        facingRef.current = Math.atan2(vx, vz);
        if (!isMoving) setIsMoving(true);
      } else {
        if (isMoving) setIsMoving(false);
      }

      // 五大科目神殿、島嶼傳送門與布告欄圓柱碰撞推離
      for (const sub of subjects) {
        const p = pedestalPositions[sub.id];
        const minR = 1.78;
        const dx = pos.x - p[0];
        const dz = pos.z - p[2];
        const d = Math.hypot(dx, dz);
        if (d < minR && d > 0.0001) {
          pos.x = p[0] + (dx / d) * minR;
          pos.z = p[2] + (dz / d) * minR;
        }
      }
      for (const [ox, oz, minR] of [
        [8.6, 3.6, 1.62],
        [-8.6, 3.6, 1.32],
      ] as const) {
        const dx = pos.x - ox;
        const dz = pos.z - oz;
        const d = Math.hypot(dx, dz);
        if (d < minR && d > 0.0001) {
          pos.x = ox + (dx / d) * minR;
          pos.z = oz + (dz / d) * minR;
        }
      }

      // 廣場圓形外界與前後空氣牆防墜保護
      pos.x = THREE.MathUtils.clamp(pos.x, -11.6, 11.6);
      pos.z = THREE.MathUtils.clamp(pos.z, -7.9, 10.6);
      const radialDist = Math.hypot(pos.x, pos.z - 0.4);
      if (radialDist > 12.1) {
        const ratio = 12.1 / radialDist;
        pos.x *= ratio;
        pos.z = 0.4 + (pos.z - 0.4) * ratio;
      }

      if (worldInputRef.current.jumpRequested) {
        worldInputRef.current.jumpRequested = false;
        if (pos.y <= floorY + 0.16) {
          velYRef.current = 8.2;
          SoundService.playJump();
        }
      }

      // 踩上廣場左右兩座蛋仔派對果凍彈床可高高彈跳！
      const nowSec = performance.now() * 0.001;
      const nearPad =
        Math.hypot(pos.x + 6.8, pos.z - 6.2) < 1.15 || Math.hypot(pos.x - 6.8, pos.z - 6.2) < 1.15;
      if (nearPad && pos.y < 0.55 && nowSec - lastBounceRef.current > 0.45) {
        lastBounceRef.current = nowSec;
        velYRef.current = 12.2;
        SoundService.playJump();
      }

      velYRef.current -= 20 * dt;
      pos.y += velYRef.current * dt;
      if (pos.y <= floorY) {
        pos.y = floorY;
        velYRef.current = 0;
      }
    }

    // 同步 3D 視覺外觀位置與最短角度插值朝向（避免跨 ±π 時繞一大圈）
    if (visualGroupRef.current) {
      visualGroupRef.current.position.set(pos.x, pos.y + 0.03, pos.z);
      const curRot = visualGroupRef.current.rotation.y;
      const angleDiff = Math.atan2(Math.sin(facingRef.current - curRot), Math.cos(facingRef.current - curRot));
      visualGroupRef.current.rotation.y = curRot + angleDiff * 0.22;
    }

    // 平滑追蹤攝影機：複用向量避免逐幀 GC 配置，並採用與幀率無關的指數平滑跟隨
    const aspect = camera instanceof THREE.PerspectiveCamera ? camera.aspect : 1.6;
    const dist = aspect < 0.85 ? 11.4 : aspect < 1.15 ? 9.2 : 7.2;
    const horizontal = dist * Math.cos(pitchRef.current);
    camTargetRef.current.set(
      pos.x + Math.sin(yawRef.current) * horizontal,
      pos.y + (aspect < 0.85 ? 1.7 : 1.0) + Math.sin(pitchRef.current) * dist,
      pos.z + Math.cos(yawRef.current) * horizontal,
    );
    camera.position.lerp(camTargetRef.current, 1 - Math.exp(-10 * dt));
    camera.lookAt(pos.x, pos.y + 1.35, pos.z - (aspect < 0.85 ? 1.6 : 0));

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
    <group ref={visualGroupRef} position={[0, 0.08, 4.6]}>
      <ChibiBeanMascot appearance={appearance} scale={1.06} isMoving={isMoving} />
    </group>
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
        fallback={<WebGLFallback sceneName="學院大廳" />}
        gl={{ antialias: false, powerPreference: 'default' }}
        onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }}
        shadows={!lowQuality}
        dpr={quality === 'high' ? [1.25, 2] : quality === 'balanced' ? [1.25, 1.75] : [1.25, 1.5]}
        camera={{ position: [0, 3.2, 10.6], fov: 46, near: 0.1, far: 160 }}
      >
        <GraphicsQualityController quality={quality} />
        <ResponsivePerspectiveCamera baseFov={46} />
        <color attach="background" args={['#81CBFF']} />
        <fog attach="fog" args={['#CBEAFF', 30, 82]} />

        {/* 明亮清透的陽光卡通照明系統（含正面柔和補光，消除吉祥物底部陰暗） */}
        <ambientLight intensity={0.55} color="#FFFDF5" />
        <hemisphereLight args={['#FFFBE6', '#A7DF9E', 1.05]} />
        <directionalLight position={[12, 22, 14]} intensity={1.35} color="#FFF7DC" castShadow />

        <Suspense fallback={null}>
          <SkyWorldBackdrop lowQuality={lowQuality} />
          <FairytaleCastle />
          <PlazaFloorMesh />
          <PlazaDecorations />

          {/* 五大科目守護神殿與入口互動 */}
          {subjects.map((sub) => {
            const pos = pedestalPositions[sub.id];
            const stat = subjectSummaries?.[sub.id];
            const progressText = stat ? `${stat.completedUnitsCount}/${stat.totalUnitsCount} 單元` : '準備探索';
            return (
              <LobbySubjectPedestal3D
                key={sub.id}
                subject={sub}
                position={pos}
                elevated={sub.id === 'math'}
                progressText={progressText}
                hasWeakness={(stat?.weakPointCount || 0) > 0}
                isNearby={nearbyTarget?.id === sub.id}
                onSelect={() => enterSubjectWorld(sub.id)}
              />
            );
          })}

          <ExtraLobbyPortals
            nearbyId={nearbyTarget?.id || null}
            examDate={save.settings.examDate}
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
        </Suspense>
      </Canvas>
    </div>
  );
};
