import React from 'react';
import { X } from 'lucide-react';
import { SoundService } from '../../services/SoundService';

// 通用可愛立體彈窗容器（完美延續參考圖的奶油金木框質感）
export const CartoonModal: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, onClose, maxWidthClass = 'max-w-4xl', headerRight, children }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18264C]/55 p-3 md:p-6 backdrop-blur-sm animate-[fadeIn_0.16s_ease]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          SoundService.playClick();
          onClose();
        }
      }}
    >
      <div className={`modal-card relative w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-[30px] overflow-hidden`}>
        {/* 頂部木牌／奶油漸層標題列 */}
        <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-4 md:py-5 bg-gradient-to-b from-[#FFF4D6] to-[#F7DEAC] border-b-3 border-[#DFB571]">
          <div className="flex items-center gap-3.5 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0 space-y-1">
              <h2 className="text-xl md:text-2xl font-black text-[#4B2C08] tracking-wide truncate">{title}</h2>
              {subtitle && <p className="text-xs md:text-sm font-bold text-[#8A5A20] tracking-wide leading-relaxed truncate">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerRight}
            <button
              onClick={() => {
                SoundService.playClick();
                onClose();
              }}
              aria-label="關閉視窗"
              className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FF8787] to-[#EA4E58] border-2 border-white shadow-[0_3px_0_#A62B35] text-white flex items-center justify-center hover:scale-105 active:translate-y-0.5 transition"
            >
              <X className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* 內容區域 */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 md:p-7 space-y-5">{children}</div>
      </div>
    </div>
  );
};

// 星星評分顯示元件（0-3顆星）
export const StarRatingRow: React.FC<{ stars: number; size?: 'sm' | 'md' | 'lg' }> = ({ stars, size = 'sm' }) => {
  const px = size === 'lg' ? 'w-10 h-10' : size === 'md' ? 'w-6 h-6' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3].map((idx) => (
        <svg key={idx} viewBox="0 0 24 24" className={px}>
          <polygon
            points="12,2 14.9,8.4 22,9.3 16.8,14.2 18.2,21.2 12,17.8 5.8,21.2 7.2,14.2 2,9.3 9.1,8.4"
            fill={idx <= stars ? '#FFD13F' : '#E6D6B8'}
            stroke={idx <= stars ? '#BA7107' : '#C4B08D'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
};
