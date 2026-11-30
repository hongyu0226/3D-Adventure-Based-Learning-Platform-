import React from 'react';
import { SubjectId } from '../../types/learniverse';

// 可愛蛋形吉祥物頭像（完美還原截圖中的金色小星星探險夥伴）
export const HeroBeanPortrait: React.FC<{
  bodyColor?: string;
  hatColor?: string;
  showWizardStar?: boolean;
  className?: string;
}> = ({ bodyColor = '#FFD140', hatColor = '#4684E8', showWizardStar = true, className = 'w-12 h-12' }) => {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <defs>
        <radialGradient id="beanSkinGrad" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF08E" />
          <stop offset="55%" stopColor={bodyColor} />
          <stop offset="100%" stopColor="#E69A15" />
        </radialGradient>
        <linearGradient id="hatBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#69A6FF" />
          <stop offset="100%" stopColor={hatColor} />
        </linearGradient>
      </defs>

      {/* 圓滾滾蛋仔本體 */}
      <ellipse cx="50" cy="64" rx="35" ry="31" fill="url(#beanSkinGrad)" stroke="#C98212" strokeWidth="2.5" />
      {/* 蛋仔經典粉嫩圓形臉盤 */}
      <ellipse cx="50" cy="59" rx="23" ry="20" fill="#FFE7D6" stroke="#D9A066" strokeWidth="1.4" />
      {/* 厚實下垂小圓手 */}
      <ellipse cx="14" cy="70" rx="7.5" ry="11" transform="rotate(14 14 70)" fill={bodyColor} stroke="#C98212" strokeWidth="2" />
      <ellipse cx="86" cy="70" rx="7.5" ry="11" transform="rotate(-14 86 70)" fill={bodyColor} stroke="#C98212" strokeWidth="2" />

      {/* 五官：粉嫩臉頰與水亮大眼睛 */}
      <ellipse cx="32" cy="65" rx="6" ry="3.8" fill="#FF899E" opacity="0.72" />
      <ellipse cx="68" cy="65" rx="6" ry="3.8" fill="#FF899E" opacity="0.72" />

      <ellipse cx="39" cy="57" rx="5.5" ry="6.8" fill="#3B2314" />
      <circle cx="37.2" cy="54.2" r="2.2" fill="#FFFFFF" />
      <circle cx="40.5" cy="59.5" r="1" fill="#FFFFFF" opacity="0.8" />

      <ellipse cx="61" cy="57" rx="5.5" ry="6.8" fill="#3B2314" />
      <circle cx="59.2" cy="54.2" r="2.2" fill="#FFFFFF" />
      <circle cx="62.5" cy="59.5" r="1" fill="#FFFFFF" opacity="0.8" />

      {/* 開心小嘴巴 */}
      <path d="M 44 65 Q 50 75 56 65 Z" fill="#8C2626" />
      <ellipse cx="50" cy="68.5" rx="3.4" ry="2.2" fill="#FF738E" />

      {/* 探險家藍帽子 */}
      <ellipse cx="50" cy="36" rx="37" ry="10" fill={hatColor} stroke="#28509B" strokeWidth="2.5" />
      <path d="M 24 35 Q 28 11 50 11 Q 72 11 76 35 Z" fill="url(#hatBlueGrad)" stroke="#28509B" strokeWidth="2.5" />
      <path d="M 25 32 Q 50 38 75 32" fill="none" stroke="#FFD645" strokeWidth="3.2" strokeLinecap="round" />

      {/* 帽前黃色小星星 */}
      {showWizardStar && (
        <polygon
          points="50,14 52.8,20.2 59.5,20.8 54.4,25.2 56,31.6 50,28.1 44,31.6 45.6,25.2 40.5,20.8 47.2,20.2"
          fill="#FFE459"
          stroke="#B8760D"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

// 左下角「期末衝刺！一起複習吧！」魔法帽與星星魔杖吉祥物插圖
export const WizardMascotBannerIllustration: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className}>
    <defs>
      <radialGradient id="wizBody" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF08E" />
        <stop offset="60%" stopColor="#FFCA38" />
        <stop offset="100%" stopColor="#DF8D14" />
      </radialGradient>
      <linearGradient id="wizHat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7C96F8" />
        <stop offset="100%" stopColor="#435CC4" />
      </linearGradient>
    </defs>
    {/* 魔法小披風 */}
    <path d="M 25 76 Q 55 112 88 76 L 78 65 L 34 65 Z" fill="#5067C9" stroke="#2D3E91" strokeWidth="2.5" />
    {/* 蛋形身體 */}
    <ellipse cx="55" cy="76" rx="28" ry="25" fill="url(#wizBody)" stroke="#BF7B10" strokeWidth="2.5" />
    {/* 臉部五官 */}
    <ellipse cx="40" cy="76" rx="5" ry="3.2" fill="#FF899E" opacity="0.72" />
    <ellipse cx="70" cy="76" rx="5" ry="3.2" fill="#FF899E" opacity="0.72" />
    <circle cx="46" cy="69" r="4.8" fill="#3B2314" />
    <circle cx="44.5" cy="67" r="1.8" fill="#FFFFFF" />
    <circle cx="64" cy="69" r="4.8" fill="#3B2314" />
    <circle cx="62.5" cy="67" r="1.8" fill="#FFFFFF" />
    <path d="M 50 76 Q 55 84 60 76 Z" fill="#8C2626" />
    <ellipse cx="55" cy="79" rx="2.6" ry="1.8" fill="#FF738E" />
    {/* 尖頂魔法帽 */}
    <ellipse cx="55" cy="51" rx="36" ry="9" fill="#4660C8" stroke="#273882" strokeWidth="2.5" />
    <path d="M 31 50 Q 42 18 68 8 Q 62 32 78 50 Z" fill="url(#wizHat)" stroke="#273882" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M 33 48 Q 55 54 77 48" fill="none" stroke="#FFD74D" strokeWidth="3" />
    <polygon
      points="54,28 56.2,33 61.5,33.5 57.5,37 58.6,42.2 54,39.5 49.4,42.2 50.5,37 46.5,33.5 51.8,33"
      fill="#FFE761"
      stroke="#A86D0B"
      strokeWidth="1.2"
    />
    {/* 手中揮舞的星星魔法棒 */}
    <line x1="82" y1="78" x2="102" y2="42" stroke="#FFE6A3" strokeWidth="4" strokeLinecap="round" />
    <polygon
      points="103,26 106.5,35 116,35.8 108.8,42 111,51.4 103,46.4 95,51.4 97.2,42 90,35.8 99.5,35"
      fill="#FFF275"
      stroke="#CC860C"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="90" cy="24" r="2.2" fill="#FFFFFF" />
    <circle cx="114" cy="24" r="1.8" fill="#FFF7A8" />
  </svg>
);

// 頂部光澤立體金黃星星圖示
export const GlossyStarIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_3px_5px_rgba(145,86,0,0.45)]`}>
    <defs>
      <linearGradient id="starGold3D" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFF79E" />
        <stop offset="50%" stopColor="#FFD236" />
        <stop offset="100%" stopColor="#F5960A" />
      </linearGradient>
    </defs>
    <polygon
      points="32,5 39.8,21.5 58,24 44.8,36.8 48,55 32,46.2 16,55 19.2,36.8 6,24 24.2,21.5"
      fill="url(#starGold3D)"
      stroke="#B56A04"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <polygon
      points="32,10 37.5,22 49,23.6 41,31.5 42.6,41 32,35 32,10"
      fill="#FFFFFF"
      opacity="0.28"
    />
  </svg>
);

// 頂部光澤立體金幣圖示
export const GlossyCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_3px_5px_rgba(145,86,0,0.45)]`}>
    <defs>
      <linearGradient id="coinRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF79C" />
        <stop offset="55%" stopColor="#FFCB2B" />
        <stop offset="100%" stopColor="#DF8308" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="27" fill="url(#coinRim)" stroke="#AD6504" strokeWidth="3" />
    <circle cx="32" cy="32" r="20" fill="#FFD94A" stroke="#D9880C" strokeWidth="2" />
    <polygon
      points="32,19 35.5,27 44,28 37.8,34 39.4,42.5 32,38.4 24.6,42.5 26.2,34 20,28 28.5,27"
      fill="#FFF5AC"
      stroke="#C97C08"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

// 左側選單專用卡通立體圖示（每日任務卷軸 / 成就金獎盃 / 錯題本）
export const MenuPillIcon: React.FC<{ kind: 'tasks' | 'achievements' | 'wrongbook'; className?: string }> = ({
  kind,
  className = 'w-8 h-8',
}) => {
  if (kind === 'tasks') {
    return (
      <svg viewBox="0 0 64 64" className={className}>
        <rect x="14" y="10" width="36" height="44" rx="6" fill="#FFE8BC" stroke="#A66D31" strokeWidth="3" />
        <rect x="10" y="10" width="44" height="10" rx="5" fill="#F2BA6D" stroke="#A66D31" strokeWidth="2.5" />
        <rect x="10" y="44" width="44" height="10" rx="5" fill="#F2BA6D" stroke="#A66D31" strokeWidth="2.5" />
        <line x1="22" y1="28" x2="42" y2="28" stroke="#A66D31" strokeWidth="3" strokeLinecap="round" />
        <line x1="22" y1="36" x2="36" y2="36" stroke="#A66D31" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'achievements') {
    return (
      <svg viewBox="0 0 64 64" className={className}>
        <path d="M 18 14 H 46 V 26 C 46 37 39 42 32 42 C 25 42 18 37 18 26 Z" fill="#FFD13F" stroke="#B26B08" strokeWidth="3" />
        <path d="M 18 18 C 10 18 10 30 18 30" fill="none" stroke="#B26B08" strokeWidth="3" />
        <path d="M 46 18 C 54 18 54 30 46 30" fill="none" stroke="#B26B08" strokeWidth="3" />
        <rect x="28" y="42" width="8" height="9" fill="#EBA01B" stroke="#B26B08" strokeWidth="2" />
        <rect x="20" y="50" width="24" height="7" rx="3" fill="#B67128" stroke="#7A4510" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className}>
      <rect x="16" y="10" width="34" height="44" rx="5" fill="#70A8F8" stroke="#2D559E" strokeWidth="3" />
      <rect x="21" y="15" width="24" height="34" rx="2" fill="#FFFFFF" />
      <circle cx="15" cy="20" r="3" fill="#DDE9FF" stroke="#2D559E" strokeWidth="2" />
      <circle cx="15" cy="32" r="3" fill="#DDE9FF" stroke="#2D559E" strokeWidth="2" />
      <circle cx="15" cy="44" r="3" fill="#DDE9FF" stroke="#2D559E" strokeWidth="2" />
      <line x1="26" y1="23" x2="40" y2="23" stroke="#5385D6" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="26" y1="31" x2="40" y2="31" stroke="#5385D6" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="26" y1="39" x2="36" y2="39" stroke="#FF6B8B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};

// 五大科目代表木牌圖示（對應截圖五尊吉祥物頭上的圖案）
export const SubjectBadgeIcon: React.FC<{ subjectId: SubjectId; className?: string }> = ({
  subjectId,
  className = 'w-9 h-9',
}) => {
  switch (subjectId) {
    case 'chinese':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <path d="M 10 16 Q 21 12 32 18 Q 43 12 54 16 V 48 Q 43 44 32 50 Q 21 44 10 48 Z" fill="#FFFDF9" stroke="#8C4B27" strokeWidth="3" strokeLinejoin="round" />
          <line x1="32" y1="18" x2="32" y2="50" stroke="#8C4B27" strokeWidth="2.5" />
          <line x1="16" y1="25" x2="26" y2="25" stroke="#FF6B8B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="33" x2="26" y2="33" stroke="#FF6B8B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="38" y1="25" x2="48" y2="25" stroke="#FF6B8B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="38" y1="33" x2="48" y2="33" stroke="#FF6B8B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'english':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <rect x="8" y="14" width="48" height="36" rx="9" fill="#52A4FF" stroke="#1E4D8C" strokeWidth="3" />
          <text x="32" y="39" textAnchor="middle" fill="#FFFFFF" fontFamily="Fredoka, sans-serif" fontWeight="900" fontSize="20">
            ABC
          </text>
        </svg>
      );
    case 'math':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <rect x="10" y="10" width="20" height="20" rx="5" fill="#FF7961" stroke="#7A2D1E" strokeWidth="2.5" />
          <rect x="34" y="10" width="20" height="20" rx="5" fill="#FFD143" stroke="#7A520D" strokeWidth="2.5" />
          <rect x="10" y="34" width="20" height="20" rx="5" fill="#63D482" stroke="#1D6633" strokeWidth="2.5" />
          <rect x="34" y="34" width="20" height="20" rx="5" fill="#5CA8FF" stroke="#1D4B8C" strokeWidth="2.5" />
          <text x="20" y="25" textAnchor="middle" fill="#FFF" fontWeight="900" fontSize="15">＋</text>
          <text x="44" y="25" textAnchor="middle" fill="#7A4505" fontWeight="900" fontSize="15">－</text>
          <text x="20" y="49" textAnchor="middle" fill="#FFF" fontWeight="900" fontSize="15">×</text>
          <text x="44" y="49" textAnchor="middle" fill="#FFF" fontWeight="900" fontSize="15">÷</text>
        </svg>
      );
    case 'social':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <circle cx="32" cy="32" r="22" fill="#4BA8FF" stroke="#1B5B8C" strokeWidth="3" />
          <path d="M 18 24 Q 28 18 35 27 Q 27 37 21 34 Z" fill="#6BE07B" />
          <path d="M 38 20 Q 50 25 46 39 Q 36 42 35 32 Z" fill="#6BE07B" />
          <ellipse cx="32" cy="32" rx="22" ry="9" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.55" />
        </svg>
      );
    case 'science':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <path d="M 25 12 H 39 V 24 L 51 48 C 53 52 50 55 46 55 H 18 C 14 55 11 52 13 48 L 25 24 Z" fill="#E8F4FF" stroke="#4D3596" strokeWidth="3" strokeLinejoin="round" />
          <path d="M 17 44 L 24 33 H 40 L 47 44 C 48 48 46 51 43 51 H 21 C 18 51 16 48 17 44 Z" fill="#6CD4FF" />
          <circle cx="29" cy="43" r="2.5" fill="#FFFFFF" />
          <circle cx="36" cy="39" r="2" fill="#FFFFFF" />
        </svg>
      );
  }
};
