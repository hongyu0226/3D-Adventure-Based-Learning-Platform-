import React, { useId } from 'react';

/**
 * 星辰羅盤風格手繪動作按鈕插畫組（與左下角星辰羅盤移動搖桿完全一致）：
 * 外層雙環虛線星軌＋四方菱形羅盤刻度＋中央手繪立體魔法圖騰
 */

const CompassRingBackdrop: React.FC<{
  uid: string;
  tintTop: string;
  tintEdge: string;
  ringColor?: string;
}> = ({ uid, tintTop, tintEdge, ringColor = 'rgba(255,255,255,0.72)' }) => (
  <>
    <defs>
      <radialGradient id={`cmp-bg-${uid}`} cx="38%" cy="30%" r="68%">
        <stop offset="0%" stopColor={tintTop} />
        <stop offset="68%" stopColor={tintEdge} />
        <stop offset="100%" stopColor="rgba(18,34,82,0.42)" />
      </radialGradient>
      <linearGradient id={`cmp-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF8C4" />
        <stop offset="52%" stopColor="#FFD23F" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
    </defs>

    {/* 通透玻璃底盤 */}
    <circle cx="60" cy="60" r="54" fill={`url(#cmp-bg-${uid})`} />
    {/* 外層虛線星軌環 */}
    <circle cx="60" cy="60" r="50.5" fill="none" stroke={ringColor} strokeWidth="1.6" strokeDasharray="4 5" />
    {/* 內層細緻光環 */}
    <circle cx="60" cy="60" r="41" fill="none" stroke="rgba(255,255,255,0.58)" strokeWidth="1.5" />

    {/* 四方位星辰羅盤菱形刻度（北／東／南／西） */}
    {[0, 90, 180, 270].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 60 60)`}>
        <polygon points="60,5 63.5,11 60,14.5 56.5,11" fill="#FFF4B8" stroke="#92400E" strokeWidth="0.9" />
      </g>
    ))}

    {/* 四個斜角裝飾小星點 */}
    {[45, 135, 225, 315].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return (
        <circle
          key={deg}
          cx={60 + Math.cos(rad) * 45.5}
          cy={60 + Math.sin(rad) * 45.5}
          r="2"
          fill="rgba(255,250,210,0.88)"
        />
      );
    })}
  </>
);

/** 1. 星辰羅盤風格：跳躍／二段跳按鈕（金翼上升雙箭頭＋頂端閃耀星芒） */
export const EggyJumpActionArt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <CompassRingBackdrop
        uid={`jump-${uid}`}
        tintTop="rgba(255,250,215,0.34)"
        tintEdge="rgba(147,197,253,0.22)"
      />

      {/* 左右輕盈羽翼弧光 */}
      <path
        d="M36 68 C25 60, 23 48, 32 42 C32 50, 36 55, 43 58 Z"
        fill="#FFF7D6"
        stroke="#B45309"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M84 68 C95 60, 97 48, 88 42 C88 50, 84 55, 77 58 Z"
        fill="#FFF7D6"
        stroke="#B45309"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* 上升雙重立體星辰箭頭 */}
      <path
        d="M41 59 L60 36 L79 59 L68 59 L60 49.5 L52 59 Z"
        fill={`url(#cmp-gold-jump-${uid})`}
        stroke="#78350F"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M44 76 L60 56 L76 76 L66.5 76 L60 67.5 L53.5 76 Z"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* 頂端閃耀四角星與底部起跳波紋 */}
      <path
        d="M60 19 L63.2 26.8 L71 30 L63.2 33.2 L60 41 L56.8 33.2 L49 30 L56.8 26.8 Z"
        fill="#FFF8C4"
        stroke="#B45309"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <ellipse cx="60" cy="86" rx="18" ry="4.2" fill="none" stroke="rgba(255,245,190,0.9)" strokeWidth="2.4" />
    </svg>
  );
};

/** 2. 星辰羅盤風格：滾動衝刺按鈕（彗星流星箭＋雙道疾風星軌） */
export const EggyRollActionArt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <CompassRingBackdrop
        uid={`dash-${uid}`}
        tintTop="rgba(254,240,138,0.34)"
        tintEdge="rgba(251,146,60,0.24)"
      />

      {/* 高速疾風拖尾雙弧 */}
      <path
        d="M27 72 C38 50, 58 40, 82 40"
        fill="none"
        stroke="#FFF7CC"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M32 82 C46 66, 63 60, 82 58"
        fill="none"
        stroke="#67E8F9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line x1="28" y1="54" x2="46" y2="46" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />

      {/* 衝刺閃耀流星大星芒 */}
      <polygon
        points="77,28 82.5,43 98,44.5 85.5,54 89,69 77,60 65,69 68.5,54 56,44.5 71.5,43"
        fill={`url(#cmp-gold-dash-${uid})`}
        stroke="#78350F"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="77" cy="49" r="5" fill="#FFFFFF" />
    </svg>
  );
};

/** 3. 星辰羅盤風格：泡泡護盾按鈕（六角水晶星盾＋發光結界光環） */
export const EggyShieldActionArt: React.FC<{ className?: string; active?: boolean }> = ({
  className = '',
  active = false,
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <CompassRingBackdrop
        uid={`shield-${uid}`}
        tintTop={active ? 'rgba(165,243,252,0.52)' : 'rgba(224,242,254,0.34)'}
        tintEdge={active ? 'rgba(34,211,238,0.38)' : 'rgba(56,189,248,0.24)'}
        ringColor={active ? '#A5F3FC' : 'rgba(255,255,255,0.72)'}
      />

      {/* 外圍結界能量護罩 */}
      <circle
        cx="60"
        cy="60"
        r="34"
        fill={active ? 'rgba(103,232,249,0.26)' : 'rgba(255,255,255,0.12)'}
        stroke={active ? '#A5F3FC' : 'rgba(255,255,255,0.88)'}
        strokeWidth="2.6"
      />

      {/* 中央手繪水晶守護盾牌 */}
      <path
        d="M60 32 L83 41 V60 C83 74.5 73 84 60 89 C47 84 37 74.5 37 60 V41 Z"
        fill={active ? '#67E8F9' : '#7DD3FC'}
        stroke="#0C4A6E"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M60 38 L77 45 V59.5 C77 70.5 69.5 77.5 60 81.5 C50.5 77.5 43 70.5 43 59.5 V45 Z"
        fill="#E0F2FE"
        fillOpacity="0.88"
      />
      {/* 盾心閃亮金星 */}
      <path
        d="M60 47 L63.5 55.5 L72 59 L63.5 62.5 L60 71 L56.5 62.5 L48 59 L56.5 55.5 Z"
        fill={`url(#cmp-gold-shield-${uid})`}
        stroke="#92400E"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** 保留相容匯出（若舊處引用） */
export const EggyChallengeActionArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <EggyJumpActionArt className={className} />
);
