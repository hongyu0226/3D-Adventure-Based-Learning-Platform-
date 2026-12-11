import React from 'react';
import type { TitleDefinition, TitleFrameStyle } from '../../types/learniverse';
import { TitleEmblemIcon } from './TitleEmblemIcon';

interface TitleInsigniaProps {
  title: TitleDefinition;
  compact?: boolean;
  locked?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
}

/** 徽章底座 SVG 形狀（完整立體描邊＋內光，不再用會切斷邊框的 clip-path） */
const EmblemFrameSvg: React.FC<{
  frameStyle: TitleFrameStyle;
  accent: string;
  secondary: string;
  glow: string;
  locked: boolean;
  uid: string;
}> = ({ frameStyle, accent, secondary, glow, locked, uid }) => {
  const strokeMain = locked ? '#94A3B8' : accent;
  const strokeHi = locked ? '#E2E8F0' : secondary;
  const gradId = `tfg_${uid}`;

  return (
    <svg viewBox="0 0 44 44" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor={locked ? '#E2E8F0' : glow} />
          <stop offset="100%" stopColor={strokeMain} />
        </radialGradient>
      </defs>

      {frameStyle === 'shield' && (
        <>
          <path d="M22 2.5L39 8.5V22.5C39 32.5 31.5 38.8 22 42C12.5 38.8 5 32.5 5 22.5V8.5L22 2.5Z" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M22 5.6L35.8 10.6V22.2C35.8 30.2 29.8 35.4 22 38.2C14.2 35.4 8.2 30.2 8.2 22.2V10.6L22 5.6Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="1.4" />
          <circle cx="9.2" cy="11.4" r="1.4" fill={strokeHi} />
          <circle cx="34.8" cy="11.4" r="1.4" fill={strokeHi} />
        </>
      )}

      {frameStyle === 'hex' && (
        <>
          <polygon points="22,2.5 39,12.2 39,31.8 22,41.5 5,31.8 5,12.2" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="22,6 35.8,14 35.8,30 22,38 8.2,30 8.2,14" fill="none" stroke={strokeHi} strokeOpacity="0.85" strokeWidth="1.5" />
          <circle cx="22" cy="3.2" r="1.8" fill="#FFFFFF" stroke={strokeMain} strokeWidth="1" />
          <circle cx="22" cy="40.8" r="1.8" fill="#FFFFFF" stroke={strokeMain} strokeWidth="1" />
        </>
      )}

      {frameStyle === 'diamond' && (
        <>
          <polygon points="22,2 42,22 22,42 2,22" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="22,6.2 37.8,22 22,37.8 6.2,22" fill="none" stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.4" />
          <circle cx="22" cy="2.8" r="1.9" fill={strokeHi} />
          <circle cx="41.2" cy="22" r="1.9" fill={strokeHi} />
          <circle cx="22" cy="41.2" r="1.9" fill={strokeHi} />
          <circle cx="2.8" cy="22" r="1.9" fill={strokeHi} />
        </>
      )}

      {frameStyle === 'crown' && (
        <>
          <circle cx="22" cy="23.5" r="17.5" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" />
          <circle cx="22" cy="23.5" r="14.2" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" strokeDasharray="3 2" />
          <path d="M13 9.5L15.2 3.2L19.5 6.8L22 2L24.5 6.8L28.8 3.2L31 9.5Z" fill={strokeHi} stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="22" cy="2.5" r="1.5" fill="#FFF8D6" />
        </>
      )}

      {frameStyle === 'wings' && (
        <>
          <path d="M8 14C3.2 14.5 1.5 18 2.5 22C3.5 26 6.2 28.5 9.5 29.5" fill="none" stroke={strokeHi} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M36 14C40.8 14.5 42.5 18 41.5 22C40.5 26 37.8 28.5 34.5 29.5" fill="none" stroke={strokeHi} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="22" cy="22" r="16.5" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" />
          <circle cx="22" cy="22" r="13.2" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.3" />
        </>
      )}

      {frameStyle === 'medallion' && (
        <>
          <circle cx="22" cy="22" r="18.2" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" />
          <circle cx="22" cy="22" r="14.8" fill="none" stroke={strokeHi} strokeWidth="1.6" strokeDasharray="4 2.5" />
          <circle cx="22" cy="4.2" r="1.7" fill={strokeHi} />
          <circle cx="22" cy="39.8" r="1.7" fill={strokeHi} />
        </>
      )}

      {frameStyle === 'rounded' && (
        <>
          <rect x="4" y="4" width="36" height="36" rx="11" fill={`url(#${gradId})`} stroke={strokeMain} strokeWidth="2.8" />
          <rect x="7.5" y="7.5" width="29" height="29" rx="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.4" />
          <circle cx="9.2" cy="9.2" r="1.4" fill={strokeHi} />
          <circle cx="34.8" cy="9.2" r="1.4" fill={strokeHi} />
          <circle cx="9.2" cy="34.8" r="1.4" fill={strokeHi} />
          <circle cx="34.8" cy="34.8" r="1.4" fill={strokeHi} />
        </>
      )}
    </svg>
  );
};

/** 頭銜外框左右兩側的立體雕花／翼紋／寶石裝飾 */
const FrameSideOrnament: React.FC<{
  side: 'left' | 'right';
  frameStyle: TitleFrameStyle;
  accent: string;
  secondary: string;
  compact: boolean;
}> = ({ side, frameStyle, accent, secondary, compact }) => {
  const flip = side === 'right' ? 'scaleX(-1)' : undefined;
  const sizeClass = compact ? 'h-4 w-3' : 'h-7 w-5';

  if (frameStyle === 'wings') {
    return (
      <svg viewBox="0 0 20 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <path d="M18 5C10 4 4 8 2 14C6 13.5 9.5 14 13 15.5C8 17 5 19.5 4 23C9.5 22 14 20.5 18 18Z" fill={secondary} stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 9.5C11 9.5 7.5 11 5.5 13.2" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (frameStyle === 'crown') {
    return (
      <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <polygon points="15,4 6,14 15,24 12,14" fill={secondary} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="6" cy="14" r="2.2" fill="#FFF8D6" stroke={accent} strokeWidth="1.2" />
      </svg>
    );
  }

  if (frameStyle === 'diamond') {
    return (
      <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <polygon points="9,5 15,14 9,23 3,14" fill={secondary} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="9,9 12,14 9,19 6,14" fill="#FFFFFF" fillOpacity="0.8" />
      </svg>
    );
  }

  if (frameStyle === 'hex') {
    return (
      <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <path d="M15 4L6 10V18L15 24" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 8L9.5 12V16L15 20" fill="none" stroke={secondary} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="6" cy="14" r="2" fill={secondary} />
      </svg>
    );
  }

  if (frameStyle === 'shield') {
    return (
      <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <path d="M16 5H9L4 14L9 23H16" fill={secondary} fillOpacity="0.32" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="8.5" cy="14" r="2" fill={secondary} stroke={accent} strokeWidth="1" />
      </svg>
    );
  }

  if (frameStyle === 'medallion') {
    // 月桂葉雙枝
    return (
      <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
        <path d="M14 5C8 8 6 13 6 14C6 15 8 20 14 23" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="9.5" cy="9.5" rx="3.4" ry="1.8" transform="rotate(-35 9.5 9.5)" fill={secondary} stroke={accent} strokeWidth="1" />
        <ellipse cx="7.5" cy="14" rx="3.4" ry="1.8" fill={secondary} stroke={accent} strokeWidth="1" />
        <ellipse cx="9.5" cy="18.5" rx="3.4" ry="1.8" transform="rotate(35 9.5 18.5)" fill={secondary} stroke={accent} strokeWidth="1" />
      </svg>
    );
  }

  // rounded：魔法捲軸絲帶尾端
  return (
    <svg viewBox="0 0 18 28" className={`${sizeClass} shrink-0`} style={{ transform: flip }} aria-hidden="true">
      <path d="M16 7H6L10 14L6 21H16Z" fill={secondary} fillOpacity="0.45" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="13" cy="14" r="1.6" fill="#FFFFFF" />
    </svg>
  );
};

const RARITY_BADGE_META: Record<TitleDefinition['rarity'], { label: string; bg: string; text: string }> = {
  common: { label: '探索', bg: 'rgba(255,255,255,0.85)', text: '#475569' },
  rare: { label: '稀有', bg: 'linear-gradient(135deg,#E0F2FE,#BAE6FD)', text: '#0369A1' },
  epic: { label: '史詩', bg: 'linear-gradient(135deg,#F3E8FF,#E9D5FF)', text: '#6D28D9' },
  legendary: { label: '傳說', bg: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', text: '#92400E' },
};

/**
 * 酷炫立體雕花頭銜徽章元件：
 * - 每款頭銜都有專屬手繪多色向量圖示（不依賴 emoji）
 * - 7 種截然不同的外框造型（雙翼、皇冠、月桂、盾牌、晶能六角、稜鏡鑽石、捲軸絲帶）
 * - 雙層金屬漸層外框＋動態斜向流光＋星芒閃爍光效
 */
export const TitleInsignia: React.FC<TitleInsigniaProps> = ({
  title,
  compact = false,
  locked = false,
  theme = 'light',
  className = '',
}) => {
  const frameStyle = title.visual.frameStyle;
  const accent = locked ? '#94A3B8' : title.visual.accentColor;
  const secondary = locked ? '#CBD5E1' : title.visual.secondaryColor || title.visual.glowColor;
  const glow = locked ? '#E2E8F0' : title.visual.glowColor;
  const uid = `${title.id}_${compact ? 'c' : 'f'}_${theme}`;
  const isHighTier = !locked && (title.rarity === 'epic' || title.rarity === 'legendary');
  const rarityMeta = RARITY_BADGE_META[title.rarity];
  const isDark = theme === 'dark';

  return (
    <span
      className={`title-insignia-root relative inline-flex min-w-0 max-w-full items-center ${
        compact ? 'gap-1' : 'gap-1.5'
      } ${!locked ? 'title-insignia-unlocked' : ''} ${className}`}
      style={{
        opacity: locked ? 0.62 : 1,
        filter: locked ? 'grayscale(0.65)' : undefined,
      }}
    >
      {/* 外框主體（雙層漸層金屬邊框 + 內部立體光暈 + 動態流光掃過） */}
      <span
        className={`relative inline-flex min-w-0 max-w-full items-center overflow-hidden ${
          compact ? 'rounded-full px-1.5 py-0.5 gap-1' : 'rounded-2xl px-2.5 py-1.5 gap-2'
        }`}
        style={{
          background: locked
            ? 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)'
            : isDark
              ? `linear-gradient(135deg, ${accent}52 0%, rgba(20, 34, 68, 0.92) 52%, ${secondary}38 100%)`
              : `linear-gradient(135deg, ${accent}26 0%, ${glow}52 42%, #FFFFFFF2 76%, ${secondary}38 100%)`,
          border: `${compact ? '1.8px' : '2.2px'} solid ${isDark && !locked ? secondary : accent}`,
          boxShadow: locked
            ? 'inset 0 1px 0 rgba(255,255,255,0.85)'
            : isDark
              ? `inset 0 1px 0 rgba(255,255,255,0.45), 0 0 0 1px ${accent}88, 0 2px 12px ${glow}88`
              : `inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 -2px 5px ${accent}33, 0 0 0 1.5px ${secondary}66, 0 4px 14px ${glow}99`,
        }}
      >
        {/* 頂部細緻金屬高光條 */}
        {!locked && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0 h-[2px] rounded-full opacity-85"
            style={{ background: `linear-gradient(90deg, transparent, #FFFFFF, ${secondary}, #FFFFFF, transparent)` }}
          />
        )}

        {/* 動態斜向流光掃描效果 */}
        {!locked && <span aria-hidden="true" className="title-insignia-sheen pointer-events-none absolute inset-0" />}

        {/* 左側雕花飾件 */}
        <FrameSideOrnament
          side="left"
          frameStyle={frameStyle}
          accent={accent}
          secondary={secondary}
          compact={compact}
        />

        {/* 立體專屬形狀徽章容器 + 手繪向量圖示 */}
        <span
          className={`relative grid shrink-0 place-items-center ${
            compact ? 'h-6 w-6' : 'h-11 w-11'
          }`}
          style={{
            filter: locked ? undefined : `drop-shadow(0 2px 5px ${accent}55)`,
          }}
        >
          <EmblemFrameSvg
            frameStyle={frameStyle}
            accent={accent}
            secondary={secondary}
            glow={glow}
            locked={locked}
            uid={uid}
          />
          <TitleEmblemIcon
            titleId={title.id}
            locked={locked}
            className={`relative z-10 ${compact ? 'h-3.5 w-3.5' : 'h-6 w-6'}`}
          />
        </span>

        {/* 頭銜名稱與稀有度微標 */}
        <span className="relative z-10 flex min-w-0 flex-col leading-tight">
          <span
            className={`truncate font-black tracking-wide ${compact ? 'text-[11px]' : 'text-[13px]'}`}
            style={{
              color: locked ? '#64748B' : isDark ? '#FFF9E6' : '#35224A',
              textShadow: locked
                ? 'none'
                : isDark
                  ? `0 1px 2px rgba(8,14,32,0.85), 0 0 8px ${glow}AA`
                  : `0 1px 0 #FFFFFF, 0 0 8px ${glow}99`,
            }}
          >
            {locked ? '未解鎖頭銜' : title.name}
          </span>
          {!compact && !locked && (
            <span className="mt-0.5 inline-flex items-center gap-1">
              <span
                className="inline-block rounded-full px-1.5 py-[1px] text-[9px] font-black leading-none"
                style={{
                  background: rarityMeta.bg,
                  color: rarityMeta.text,
                  border: `1px solid ${accent}44`,
                }}
              >
                {rarityMeta.label}
              </span>
              {isHighTier && (
                <span className="text-[9px] font-black" style={{ color: accent }}>
                  ✦ 炫光
                </span>
              )}
            </span>
          )}
        </span>

        {/* 右側雕花飾件 */}
        <FrameSideOrnament
          side="right"
          frameStyle={frameStyle}
          accent={accent}
          secondary={secondary}
          compact={compact}
        />
      </span>

      {/* 高階／傳說頭銜外圍星芒閃爍特效 */}
      {!compact && isHighTier && (
        <>
          <span
            aria-hidden="true"
            className="title-insignia-sparkle pointer-events-none absolute -top-1.5 -right-1 text-[11px] font-black"
            style={{ color: secondary, textShadow: `0 0 6px ${glow}` }}
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="title-insignia-sparkle pointer-events-none absolute -bottom-1 -left-1 text-[9px] font-black"
            style={{ color: accent, animationDelay: '0.9s', textShadow: `0 0 6px ${glow}` }}
          >
            ✧
          </span>
        </>
      )}
    </span>
  );
};
