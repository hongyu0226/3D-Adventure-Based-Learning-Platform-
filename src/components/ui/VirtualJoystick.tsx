import React, { useRef, useState } from 'react';
import { ArrowUp, Flame, Hand, Shield } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';

/** 手機／平板與桌機共用的虛擬搖桿及蛋仔派對技能操作控制面板 */
export const VirtualJoystick: React.FC<{
  onInteract: () => void;
  showControls?: boolean;
  showActionSkills?: boolean;
}> = ({ onInteract, showControls = true, showActionSkills = false }) => {
  const { worldInputRef, nearbyTarget } = useGame();
  const baseRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const maxRadius = 38;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    worldInputRef.current.moveX = dx / maxRadius;
    worldInputRef.current.moveY = -dy / maxRadius;
  };

  const resetStick = () => {
    setDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    worldInputRef.current.moveX = 0;
    worldInputRef.current.moveY = 0;
  };

  return (
    <>
      {/* 靠近互動目標時的浮動大按鈕 */}
      {nearbyTarget && (
        <div className="pointer-events-auto fixed bottom-28 left-1/2 -translate-x-1/2 z-30 animate-bounce">
          <button
            onClick={() => {
              SoundService.playClick();
              onInteract();
            }}
            className="gold-cta flex items-center gap-2 px-5 py-2.5 rounded-full text-sm md:text-base font-black text-[#4A2805]"
          >
            <Hand className="w-4 h-4" />
            <span>按 E 或點擊進入：{nearbyTarget.label}</span>
          </button>
        </div>
      )}

      {/* 左下角虛擬搖桿（小螢幕自動顯示，支援觸控拖曳） */}
      {showControls && (
        <div className="md:hidden fixed bottom-24 left-4 z-30 flex items-end gap-3 pointer-events-auto">
          <div
            ref={baseRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              updateStick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateStick(e.clientX, e.clientY);
            }}
            onPointerUp={resetStick}
            onPointerCancel={resetStick}
            className="relative w-24 h-24 rounded-full bg-white/30 border-2 border-white/75 backdrop-blur-md shadow-lg touch-none flex items-center justify-center"
          >
            <div
              className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FFF7AF] to-[#FFB82E] border-2 border-[#B36B08] shadow-md transition-transform duration-75"
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
            />
          </div>
          {!showActionSkills && (
            <button
              onPointerDown={() => {
                worldInputRef.current.jumpRequested = true;
                SoundService.playJump();
              }}
              className="w-12 h-12 rounded-full cream-pill flex items-center justify-center text-[#6A3E0C] font-black"
              aria-label="跳躍"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {/* 右下角：關卡多動作互動操作鍵盤列（桌機與行動裝置皆可點擊或使用快捷鍵！） */}
      {showActionSkills && (
        <div className="pointer-events-auto fixed bottom-5 right-5 z-30 flex items-center gap-2.5 bg-[#1B2C5C]/80 backdrop-blur-md p-2.5 rounded-3xl border-2 border-white/40 shadow-2xl">
          <button
            type="button"
            onPointerDown={() => {
              worldInputRef.current.jumpRequested = true;
            }}
            className="candy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-[#FFE66D] to-[#FFAE19] text-[#4A2805] font-black text-xs md:text-sm flex flex-col items-center gap-0.5 shadow"
          >
            <ArrowUp className="w-5 h-5 stroke-[3]" />
            <span>二段跳 (Space)</span>
          </button>

          <button
            type="button"
            onPointerDown={() => {
              worldInputRef.current.dashRequested = true;
            }}
            className="candy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-[#FF8BB3] to-[#F44F84] text-white font-black text-xs md:text-sm flex flex-col items-center gap-0.5 shadow"
          >
            <Flame className="w-5 h-5" />
            <span>滾動衝刺 (Shift)</span>
          </button>

          <button
            type="button"
            onPointerDown={() => {
              worldInputRef.current.shieldRequested = true;
            }}
            className="candy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-[#6EDBFF] to-[#348BE6] text-white font-black text-xs md:text-sm flex flex-col items-center gap-0.5 shadow"
          >
            <Shield className="w-5 h-5" />
            <span>泡泡護盾 (F)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              SoundService.playClick();
              onInteract();
            }}
            className="candy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-[#73E68E] to-[#34B558] text-white font-black text-xs md:text-sm flex flex-col items-center gap-0.5 shadow"
          >
            <Hand className="w-5 h-5" />
            <span>進入謎題 (E)</span>
          </button>
        </div>
      )}
    </>
  );
};
