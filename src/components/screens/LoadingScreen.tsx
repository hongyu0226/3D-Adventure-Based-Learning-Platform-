import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { LearniverseLogo } from '../ui/LearniverseLogo';
import { WizardMascotBannerIllustration } from '../ui/MascotIllustrations';

// 載入畫面（亦能攔截 JSON 格式錯誤並顯示友善修復訊息，避免遊戲白屏）
export const LoadingScreen: React.FC = () => {
  const { loadError, retryLoadContent } = useGame();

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
            onClick={retryLoadContent}
            className="mt-4 gold-cta inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805]"
          >
            <RefreshCw className="w-4 h-4" />
            重新載入教材
          </button>
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="w-64 h-4 rounded-full bg-[#1C2F66]/35 border-2 border-white/75 overflow-hidden p-0.5">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#FFF082] to-[#FFAC24] animate-pulse" />
          </div>
          <p className="text-sm font-black text-[#1E3B78] tracking-wide">正在準備五年級至六年級知識冒險島與 465 道題庫…</p>
        </div>
      )}
    </div>
  );
};
