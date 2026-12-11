import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { useInputDevice } from '../../hooks/useInputDevice';
import {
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
  /** 與 3D 角色實際護盾狀態同步，冷卻中點擊絕不誤亮光效 */
  shieldActive?: boolean;
  /** 若設為 true，控制項將以 absolute 定位限制在父容器（如夢幻島嶼左側 3D 畫布）內 */
  contained?: boolean;
}> = ({ onInteract, showControls = true, showActionSkills = false, shieldActive = false, contained = false }) => {
  const { worldInputRef, nearbyTarget } = useGame();
  const { isTouch } = useInputDevice();
  const baseRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [dragAngleDeg, setDragAngleDeg] = useState(0);
  const [triggeredBtn, setTriggeredBtn] = useState<'jump' | 'dash' | 'shield' | null>(null);
  const shieldGlow = shieldActive;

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

  const flashButton = (btn: 'jump' | 'dash' | 'shield') => {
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
    // 跳躍音效統一由 3D 角色控制器在實際起跳時播放，避免按鈕與控制器重複疊音
  };

  const triggerSkill = (
    e: React.PointerEvent<HTMLButtonElement>,
    skill: 'dash' | 'shield',
  ) => {
    e.stopPropagation();
    e.preventDefault();
    worldInputRef.current[skill === 'dash' ? 'dashRequested' : 'shieldRequested'] = true;
    flashButton(skill);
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

      {/* 左下角：手繪星辰羅盤風格虛擬移動搖桿（四向動態點亮＋立體星芒琉璃滾輪） */}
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
            className={`egg-joystick-base w-[clamp(7.1rem,19vw,8.8rem)] h-[clamp(7.1rem,19vw,8.8rem)] rounded-full touch-none flex items-center justify-center select-none ${
              isDragging ? 'is-active' : ''
            }`}
          >
            {/* 手繪星辰羅盤底座 SVG（含刻度環與四向動態發光箭頭） */}
            <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <radialGradient id="joyBaseGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                  <stop offset="72%" stopColor="rgba(147,197,253,0.16)" />
                  <stop offset="100%" stopColor="rgba(59,130,246,0.22)" />
                </radialGradient>
                <linearGradient id="joyArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
                  <stop offset="50%" stopColor="#FFF7B0" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
                </linearGradient>
              </defs>

              {/* 內部通透柔光圓盤 */}
              <circle cx="60" cy="60" r="54" fill="url(#joyBaseGlow)" />
              {/* 外層細緻虛線星軌環 */}
              <circle cx="60" cy="60" r="51" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeDasharray="3 5" />
              {/* 內層羅盤定位環 */}
              <circle cx="60" cy="60" r="31" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.4" />
              {/* 斜向四顆裝飾小星點 */}
              {[45, 135, 225, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <circle
                    key={deg}
                    cx={60 + Math.cos(rad) * 44}
                    cy={60 + Math.sin(rad) * 44}
                    r="2"
                    fill="rgba(255,250,210,0.8)"
                  />
                );
              })}

              {/* 上下左右四方向手繪水晶箭頭（隨推方向即時點亮） */}
              {[
                { key: 'up', rot: 0, active: isDragging && knobOffset.y < -8 },
                { key: 'right', rot: 90, active: isDragging && knobOffset.x > 8 },
                { key: 'down', rot: 180, active: isDragging && knobOffset.y > 8 },
                { key: 'left', rot: 270, active: isDragging && knobOffset.x < -8 },
              ].map((dir) => (
                <g key={dir.key} transform={`rotate(${dir.rot} 60 60)`}>
                  <path
                    d="M60 11 L66.5 21 L60 18.2 L53.5 21 Z"
                    fill={dir.active ? '#FFE66D' : 'rgba(255,255,255,0.78)'}
                    stroke={dir.active ? '#B45309' : 'rgba(30,58,138,0.35)'}
                    strokeWidth={dir.active ? '1.4' : '1'}
                    strokeLinejoin="round"
                  />
                </g>
              ))}

              {/* 拖曳超過門檻時顯示外圈星芒方向弧光 */}
              {isDragging && dragIntensity > 6 && (
                <g transform={`rotate(${dragAngleDeg} 60 60)`}>
                  <path
                    d="M 33 13 A 51 51 0 0 1 87 13"
                    fill="none"
                    stroke="url(#joyArcGrad)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <circle cx="60" cy="8.5" r="3" fill="#FFFBEB" />
                </g>
              )}
            </svg>

            {/* 中心立體星芒琉璃搖桿球（未操作時透亮柔和，拖曳時金星發光跟隨指尖） */}
            <div
              className={`egg-joystick-knob w-[clamp(2.55rem,6.8vw,3.15rem)] h-[clamp(2.55rem,6.8vw,3.15rem)] rounded-full flex items-center justify-center ${
                isDragging ? 'is-active' : ''
              }`}
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
            >
              <svg viewBox="0 0 48 48" className="h-[88%] w-[88%]" aria-hidden="true">
                <defs>
                  <linearGradient id="joyStarGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF7B8" />
                    <stop offset="55%" stopColor="#FFD23F" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke={isDragging ? '#FFD23F' : 'rgba(255,255,255,0.8)'}
                  strokeWidth="2.2"
                />
                {/* 中央手繪立體四角星徽 */}
                <path
                  d="M24 9.5 L27.6 20.4 L38.5 24 L27.6 27.6 L24 38.5 L20.4 27.6 L9.5 24 L20.4 20.4 Z"
                  fill={isDragging ? 'url(#joyStarGold)' : 'rgba(255,255,255,0.92)'}
                  stroke={isDragging ? '#92400E' : 'rgba(59,130,246,0.55)'}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
              </svg>
            </div>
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
            title="跳躍"
          >
            <EggyJumpActionArt />
            <span className="egg-action-pill">跳躍</span>
          </button>
        </div>
      )}

      {/* 關卡冒險場景：右下角三顆星辰羅盤風格動作按鈕（護盾／衝刺／跳躍，已移除挑戰鈕） */}
      {showActionSkills && (
        <div className="egg-action-wheel">
          {/* 1. 上方弧位：水晶護盾 */}
          <button
            type="button"
            onPointerDown={(e) => triggerSkill(e, 'shield')}
            className={`egg-action-pad-btn egg-btn-sat egg-pos-shield pointer-events-auto ${
              triggeredBtn === 'shield' ? 'is-triggered' : ''
            } ${shieldGlow ? 'is-shield-active' : ''}`}
            aria-label="泡泡護盾"
            title="開啟泡泡護盾"
          >
            <EggyShieldActionArt active={shieldGlow} />
            <span className="egg-action-pill">護盾</span>
          </button>

          {/* 2. 左下方弧位：彗星衝刺 */}
          <button
            type="button"
            onPointerDown={(e) => triggerSkill(e, 'dash')}
            className={`egg-action-pad-btn egg-btn-sat egg-pos-dash pointer-events-auto ${
              triggeredBtn === 'dash' ? 'is-triggered' : ''
            }`}
            aria-label="滾動衝刺"
            title="滾動衝刺破箱射門"
          >
            <EggyRollActionArt />
            <span className="egg-action-pill">衝刺</span>
          </button>

          {/* 3. 右下主按鈕：星翼跳躍 */}
          <button
            type="button"
            onPointerDown={triggerJump}
            className={`egg-action-pad-btn egg-btn-main egg-pos-jump pointer-events-auto ${
              triggeredBtn === 'jump' ? 'is-triggered' : ''
            }`}
            aria-label="跳躍・二段跳"
            title="跳躍・二段跳"
          >
            <EggyJumpActionArt />
            <span className="egg-action-pill">跳躍</span>
          </button>
        </div>
      )}
    </>
  );
};
