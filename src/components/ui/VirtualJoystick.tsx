import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { useInputDevice } from '../../hooks/useInputDevice';
import {
  EggyChallengeActionArt,
  EggyJumpActionArt,
  EggyRollActionArt,
  EggyShieldActionArt,
} from './EggyActionArtworks';

/**
 * 蛋仔派對風格半透明點陣移動搖桿，以及無制式 Icon 之四顆精緻動作技能按鈕
 */
export const VirtualJoystick: React.FC<{
  onInteract: () => void;
  showControls?: boolean;
  showActionSkills?: boolean;
  /** 若設為 true，控制項將以 absolute 定位限制在父容器（如夢幻島嶼左側 3D 畫布）內 */
  contained?: boolean;
}> = ({ onInteract, showControls = true, showActionSkills = false, contained = false }) => {
  const { worldInputRef, nearbyTarget } = useGame();
  const { isTouch } = useInputDevice();
  const baseRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [dragAngleDeg, setDragAngleDeg] = useState(0);
  const [triggeredBtn, setTriggeredBtn] = useState<'jump' | 'dash' | 'shield' | 'interact' | null>(null);
  const [shieldGlow, setShieldGlow] = useState(false);

  // 元件卸載時確保重設移動向量，防止角色持續走動
  useEffect(() => {
    const inputRef = worldInputRef;
    return () => {
      inputRef.current.moveX = 0;
      inputRef.current.moveY = 0;
    };
  }, [worldInputRef]);

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // 讓白色滾輪能自然貼到透明點陣圓盤內緣附近
    const maxRadius = Math.max(22, rect.width * 0.34);
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    if (dist > 4) {
      setDragAngleDeg((Math.atan2(dy, dx) * 180) / Math.PI + 90);
    }
    worldInputRef.current.moveX = dx / maxRadius;
    worldInputRef.current.moveY = -dy / maxRadius;
  };

  const resetStick = () => {
    draggingRef.current = false;
    setIsDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    worldInputRef.current.moveX = 0;
    worldInputRef.current.moveY = 0;
  };

  const flashButton = (btn: 'jump' | 'dash' | 'shield' | 'interact') => {
    setTriggeredBtn(btn);
    window.setTimeout(() => {
      setTriggeredBtn((prev) => (prev === btn ? null : prev));
    }, 150);
  };

  const triggerJump = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    worldInputRef.current.jumpRequested = true;
    flashButton('jump');
    SoundService.playJump();
  };

  const triggerSkill = (
    e: React.PointerEvent<HTMLButtonElement>,
    skill: 'dash' | 'shield',
  ) => {
    e.stopPropagation();
    e.preventDefault();
    worldInputRef.current[skill === 'dash' ? 'dashRequested' : 'shieldRequested'] = true;
    flashButton(skill);
    if (skill === 'shield') {
      setShieldGlow(true);
      window.setTimeout(() => setShieldGlow(false), 3500);
    }
  };

  const triggerInteract = (e: React.MouseEvent<HTMLButtonElement> | React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    flashButton('interact');
    SoundService.playClick();
    onInteract();
  };

  const dragIntensity = Math.hypot(knobOffset.x, knobOffset.y);

  return (
    <>
      {/* 僅非自動進入之公告板物件顯示按 E 或點擊提示，自動傳送門不額外顯示遮擋提示 */}
      {nearbyTarget && nearbyTarget.kind === 'tasks' && (
        <div
          className={`pointer-events-auto fixed z-50 animate-bounce ${
            showActionSkills
              ? 'bottom-[max(19.5rem,calc(env(safe-area-inset-bottom)+19rem))] right-3 left-auto'
              : 'bottom-28 left-1/2 -translate-x-1/2'
          }`}
        >
          <button
            onClick={() => {
              SoundService.playClick();
              onInteract();
            }}
            className="gold-cta flex items-center gap-2 px-5 py-2.5 rounded-full text-sm md:text-base font-black text-[#4A2805]"
          >
            <span>✦ {isTouch ? '點擊進入' : '按 E 或點擊進入'}：{nearbyTarget.label}</span>
          </button>
        </div>
      )}

      {/* 左下角：半透明圓點點陣移動搖桿（平時透明可見，拖曳時白色滾輪變亮顯眼） */}
      {showControls && (
        <div
          className={`touch-device-control ${
            contained
              ? 'absolute bottom-3 left-3 sm:bottom-4 sm:left-4'
              : 'fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] left-3 sm:left-6'
          } z-40 pointer-events-auto`}
        >
          <div
            ref={baseRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                /* 忽略部分瀏覽器模擬指標捕捉異常 */
              }
              draggingRef.current = true;
              setIsDragging(true);
              updateStick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateStick(e.clientX, e.clientY);
            }}
            onPointerUp={resetStick}
            onPointerCancel={resetStick}
            onLostPointerCapture={resetStick}
            aria-label="角色移動虛擬搖桿"
            className={`egg-joystick-base w-[clamp(6.8rem,18vw,8.4rem)] h-[clamp(6.8rem,18vw,8.4rem)] rounded-full touch-none flex items-center justify-center select-none ${
              isDragging ? 'is-active' : ''
            }`}
          >
            {/* 拖曳超過門檻時顯示外圈方向柔光弧 */}
            {isDragging && dragIntensity > 6 && (
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ transform: `rotate(${dragAngleDeg}deg)` }}
                aria-hidden="true"
              >
                <path
                  d="M 28 11 A 44 44 0 0 1 72 11"
                  fill="none"
                  stroke="rgba(255,255,255,0.9)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {/* 中心移動滾輪（未操作時為半透明霧白，移動時亮白立體且跟隨指尖） */}
            <div
              className={`egg-joystick-knob w-[clamp(2.25rem,6.2vw,2.8rem)] h-[clamp(2.25rem,6.2vw,2.8rem)] rounded-full ${
                isDragging ? 'is-active' : ''
              }`}
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
            />
          </div>
        </div>
      )}

      {/* 大廳一般場景：右下角單顆蛋仔躍起雙環動作按鈕 */}
      {showControls && !showActionSkills && (
        <div
          className={`touch-device-control ${
            contained
              ? 'absolute right-3 bottom-3 sm:right-4 sm:bottom-4'
              : 'fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))]'
          } z-40 pointer-events-auto`}
        >
          <button
            type="button"
            onPointerDown={triggerJump}
            className={`egg-action-pad-btn egg-btn-lobby ${
              triggeredBtn === 'jump' ? 'is-triggered' : ''
            }`}
            aria-label="跳躍"
            title="跳躍 (Space)"
          >
            <EggyJumpActionArt />
            <span className="egg-action-pill">跳躍</span>
          </button>
        </div>
      )}

      {/* 關卡冒險場景：右下角四顆絕對 1:1 正圓形動作按鈕（依參考圖半圓輪盤弧線排列） */}
      {showActionSkills && (
        <div className="egg-action-wheel">
          {/* 1. 正上方（12 點鐘弧位）：泡泡護盾動作 */}
          <button
            type="button"
            onPointerDown={(e) => triggerSkill(e, 'shield')}
            className={`egg-action-pad-btn egg-btn-sat egg-pos-shield pointer-events-auto ${
              triggeredBtn === 'shield' ? 'is-triggered' : ''
            } ${shieldGlow ? 'is-shield-active' : ''}`}
            aria-label="泡泡護盾"
            title="開啟泡泡護盾 (F)"
          >
            <EggyShieldActionArt active={shieldGlow} />
            <span className="egg-action-pill">護盾</span>
          </button>

          {/* 2. 左上方（10 點鐘弧位）：進入挑戰／點擊機關動作 */}
          <button
            type="button"
            onPointerDown={triggerInteract}
            className={`egg-action-pad-btn egg-btn-sat egg-pos-interact pointer-events-auto ${
              triggeredBtn === 'interact' ? 'is-triggered' : ''
            }`}
            aria-label="挑戰謎題"
            title="進入關卡謎題 (E)"
          >
            <EggyChallengeActionArt />
            <span className="egg-action-pill">挑戰</span>
          </button>

          {/* 3. 左下方（8 點鐘弧位）：滾動衝刺動作 */}
          <button
            type="button"
            onPointerDown={(e) => triggerSkill(e, 'dash')}
            className={`egg-action-pad-btn egg-btn-sat egg-pos-dash pointer-events-auto ${
              triggeredBtn === 'dash' ? 'is-triggered' : ''
            }`}
            aria-label="滾動衝刺"
            title="滾動衝刺破箱射門 (Shift)"
          >
            <EggyRollActionArt />
            <span className="egg-action-pill">衝刺</span>
          </button>

          {/* 4. 右側主按鈕（最大顆圓心）：二段跳躍動作 */}
          <button
            type="button"
            onPointerDown={triggerJump}
            className={`egg-action-pad-btn egg-btn-main egg-pos-jump pointer-events-auto ${
              triggeredBtn === 'jump' ? 'is-triggered' : ''
            }`}
            aria-label="跳躍・二段跳"
            title="跳躍・二段跳 (Space)"
          >
            <EggyJumpActionArt />
            <span className="egg-action-pill">跳躍</span>
          </button>
        </div>
      )}
    </>
  );
};
