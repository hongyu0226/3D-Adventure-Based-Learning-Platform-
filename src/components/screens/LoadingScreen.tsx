import React, { useEffect, useState } from 'react';
import { useGame } from '../../state/GameContext';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { LearniverseLogo } from '../ui/LearniverseLogo';
import { WizardMascotBannerIllustration } from '../ui/MascotIllustrations';

// 載入畫面（具備隨載入時間動態推進的真實進度條，亦能攔截 JSON 格式錯誤並顯示友善修復訊息）
export const LoadingScreen: React.FC = () => {
  const { loadError, retryLoadContent } = useGame();
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    if (loadError) return;
    setProgress(8);
    const startAt = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const elapsedSec = (now - startAt) / 1000;
      // 依載入時間平滑推進：前 1.2 秒快速前進至 78%，之後漸進逼近 96%，避免卡在固定寬度
      const next = Math.min(96, Math.round(8 + 88 * (1 - Math.exp(-elapsedSec * 1.35))));
      setProgress(next);
      if (next < 96) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [loadError]);

  const statusText =
    progress < 35
      ? '正在讀取五科教材與題庫…'
      : progress < 70
        ? '正在準備 3D 冒險世界與角色造型…'
        : '即將完成載入，準備展開冒險！';

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#55B3FA] via-[#8DD2FF] to-[#E6F6FF] p-6">
      <div className="animate-float-slow flex flex-col items-center">
        <WizardMascotBannerIllustration className="w-32 h-32 mb-2 drop-shadow-xl" />
        <LearniverseLogo size="lg" />
      </div>

      {loadError ? (
        <div className="mt-8 max-w-md w-full modal-card rounded-3xl p-6 text-center">
          <div className="text-lg font-black text-[#B83232]">教材 JSON 載入檢查未通過</div>
          <p className="mt-2 text-sm font-bold text-[#6A4A20] leading-relaxed">{loadError}</p>
          <button
            type="button"
            onClick={retryLoadContent}
            className="mt-4 gold-cta inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805] cursor-pointer"
          >
            <HandDrawnIcon name="rotate" className="w-4 h-4" />
            <span>重新載入教材</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-2.5 w-full max-w-xs">
          <div className="w-full flex items-center justify-between text-xs font-black text-[#1E3B78] px-1">
            <span>{statusText}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-4 rounded-full bg-[#1C2F66]/35 border-2 border-white/80 overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFF082] via-[#FFD042] to-[#FF9F1C] transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
