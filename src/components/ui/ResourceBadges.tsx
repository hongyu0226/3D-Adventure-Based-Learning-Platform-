import React from 'react';
import { GlossyCoinIcon, GlossyStarIcon } from './MascotIllustrations';

interface ResourceBadgesProps {
  stars: number;
  coins: number;
  size?: 'sm' | 'md';
}

/**
 * 全場景統一使用的星耀寶石風格星星／金幣資源膠囊（主大廳、章節地圖、背包試衣間、夢幻島嶼、檔案選擇頁一致套用）
 * 採用雙背景 border-box 實心漸層描邊，徹底消除邊緣空隙感，且僅保留圖示與清晰數字。
 */
export const ResourceBadges: React.FC<ResourceBadgesProps> = ({
  stars,
  coins,
  size = 'md',
}) => {
  const isSm = size === 'sm';

  return (
    <div className={`flex items-center ${isSm ? 'gap-2' : 'gap-2.5 md:gap-3'}`} aria-label="冒險者資源狀態">
      {/* 星星資源膠囊：星藍金漸層實心外框＋立體圓形星星徽章 */}
      <div
        role="status"
        aria-label={`星星 ${stars}`}
        className={`pointer-events-none flex items-center rounded-full border-[2.5px] border-transparent select-none shadow-[0_5px_16px_rgba(16,28,68,0.36)] ${
          isSm ? 'gap-1.5 py-0.5 pl-0.5 pr-3' : 'gap-2.5 py-1 pl-1 pr-4'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(90deg, #1A2E66 0%, #223B7D 52%, #172856 100%), linear-gradient(135deg, #BAE6FD 0%, #38BDF8 45%, #FDE047 100%)',
          backgroundOrigin: 'border-box',
          backgroundClip: 'padding-box, border-box',
        }}
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[#FFF8D6] bg-gradient-to-br from-[#FFF8C9] via-[#FFD859] to-[#F59E0B] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_0_10px_rgba(253,224,71,0.55)] ${
            isSm ? 'h-7 w-7' : 'h-9 w-9 md:h-10 md:w-10'
          }`}
        >
          <GlossyStarIcon className={isSm ? 'w-4.5 h-4.5' : 'w-6 h-6 md:w-7 md:h-7 drop-shadow-sm'} />
        </span>
        <span
          className={`whitespace-nowrap font-black text-white tracking-wide tabular-nums leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] ${
            isSm ? 'text-sm md:text-base' : 'text-lg md:text-xl'
          }`}
        >
          {stars}
        </span>
      </div>

      {/* 金幣資源膠囊：琥珀金漸層實心外框＋立體圓形金幣徽章 */}
      <div
        role="status"
        aria-label={`金幣 ${coins.toLocaleString()}`}
        className={`pointer-events-none flex items-center rounded-full border-[2.5px] border-transparent select-none shadow-[0_5px_16px_rgba(16,28,68,0.36)] ${
          isSm ? 'gap-1.5 py-0.5 pl-0.5 pr-3' : 'gap-2.5 py-1 pl-1 pr-4'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(90deg, #2A2256 0%, #26356C 52%, #1A2754 100%), linear-gradient(135deg, #FEF08A 0%, #F59E0B 50%, #FDE68A 100%)',
          backgroundOrigin: 'border-box',
          backgroundClip: 'padding-box, border-box',
        }}
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[#FFF8D6] bg-gradient-to-br from-[#FFF6B8] via-[#FFC93C] to-[#D97706] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_0_10px_rgba(245,158,11,0.55)] ${
            isSm ? 'h-7 w-7' : 'h-9 w-9 md:h-10 md:w-10'
          }`}
        >
          <GlossyCoinIcon className={isSm ? 'w-4.5 h-4.5' : 'w-6 h-6 md:w-7 md:h-7 drop-shadow-sm'} />
        </span>
        <span
          className={`whitespace-nowrap font-black text-white tracking-wide tabular-nums leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] ${
            isSm ? 'text-sm md:text-base' : 'text-lg md:text-xl'
          }`}
        >
          {coins.toLocaleString()}
        </span>
      </div>
    </div>
  );
};
