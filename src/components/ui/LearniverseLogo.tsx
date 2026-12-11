import React from 'react';

// 完美還原參考圖左上角的 LEARNIVERSE 立體膨脹卡通標誌與流星弧線
export const LearniverseLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; showTagline?: boolean }> = ({
  size = 'md',
  showTagline = true,
}) => {
  const widthClass = size === 'sm' ? 'w-44' : size === 'lg' ? 'w-72 md:w-88' : 'w-52 md:w-64';

  return (
    <div className="flex flex-col items-center select-none pointer-events-none">
      <svg viewBox="0 0 420 112" className={`${widthClass} h-auto overflow-visible drop-shadow-[0_6px_12px_rgba(22,42,96,0.38)]`}>
        <defs>
          {/* 金黃到暖橘的立體糖果漸層 */}
          <linearGradient id="logoGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF8A6" />
            <stop offset="45%" stopColor="#FFD23F" />
            <stop offset="100%" stopColor="#FF961C" />
          </linearGradient>
          <linearGradient id="logoArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF69E" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#FFE469" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {/* 左上角飛越至字母上方的金色流星軌跡弧線 */}
        <path
          d="M 20 82 Q 25 18 112 18"
          fill="none"
          stroke="#2A469B"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M 20 82 Q 25 18 112 18"
          fill="none"
          stroke="url(#logoArcGrad)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* 流星終點閃亮小星星 */}
        <g transform="translate(115, 18)">
          <polygon
            points="0,-13 3.8,-4 13,-3.5 6,3 8.2,12 0,7.2 -8.2,12 -6,3 -13,-3.5 -3.8,-4"
            fill="#FFE95C"
            stroke="#243D8F"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="-2" cy="-2" r="2.2" fill="#FFFFFF" opacity="0.9" />
        </g>

        {/* 周邊點綴小閃星 */}
        <circle cx="385" cy="28" r="3" fill="#FFF7B2" />
        <circle cx="48" cy="25" r="2.2" fill="#FFFFFF" opacity="0.85" />

        {/* 深藍立體外框底陰影層 */}
        <text
          x="212"
          y="85"
          textAnchor="middle"
          fontFamily="'Fredoka', 'Zen Maru Gothic', sans-serif"
          fontWeight="900"
          fontSize="55"
          letterSpacing="1.5"
          fill="#1D337A"
          stroke="#1D337A"
          strokeWidth="15"
          strokeLinejoin="round"
          transform="translate(0, 5)"
        >
          LEARNIVERSE
        </text>

        {/* 亮藍白內緣描邊層 */}
        <text
          x="212"
          y="85"
          textAnchor="middle"
          fontFamily="'Fredoka', 'Zen Maru Gothic', sans-serif"
          fontWeight="900"
          fontSize="55"
          letterSpacing="1.5"
          fill="#254296"
          stroke="#254296"
          strokeWidth="12"
          strokeLinejoin="round"
        >
          LEARNIVERSE
        </text>

        {/* 金黃膨脹立體主字體 */}
        <text
          x="212"
          y="85"
          textAnchor="middle"
          fontFamily="'Fredoka', 'Zen Maru Gothic', sans-serif"
          fontWeight="900"
          fontSize="55"
          letterSpacing="1.5"
          fill="url(#logoGoldGrad)"
          stroke="#FFF9D6"
          strokeWidth="1.4"
        >
          LEARNIVERSE
        </text>
      </svg>

      {showTagline && (
        <div
          className="-mt-0.5 mx-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#FFE68F]/90 bg-gradient-to-r from-[#1A2D64]/90 via-[#243E85]/90 to-[#1A2D64]/90 px-3.5 py-0.5 text-xs md:text-sm font-black tracking-wider text-[#FFF8DC] shadow-[0_4px_12px_rgba(14,25,62,0.42)] backdrop-blur-sm"
          style={{
            textShadow: '0 1.5px 2px rgba(10, 18, 46, 0.9)',
          }}
        >
          <span className="text-[#FFD54F]">✦</span>
          <span>探索知識，成就更大的自己！</span>
        </div>
      )}
    </div>
  );
};
