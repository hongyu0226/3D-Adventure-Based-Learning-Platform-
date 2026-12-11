import React from 'react';
import type { TitleDefinition, TitleFrameStyle } from '../../types/learniverse';
import { HeroBeanPortrait } from './MascotIllustrations';
import { TitleInsignia } from './TitleInsignia';

interface PlayerStatusCardProps {
  name: string;
  level: number;
  xpPct: number;
  bodyColor: string;
  equippedTitle?: TitleDefinition;
  onClick: () => void;
}

/** 根據目前裝備的頭銜造型，為大廳角色狀態框加上專屬立體外框裝飾件（雙翼、皇冠、寶石、六角、盾徽、月桂、捲軸） */
const StatusCardFrameDecor: React.FC<{
  frameStyle: TitleFrameStyle;
  accent: string;
  secondary: string;
  glow: string;
}> = ({ frameStyle, accent, secondary, glow }) => {
  return (
    <>
      {/* 全部 7 種頭銜外框裝飾皆嚴格左右對稱配置 */}
      {frameStyle === 'crown' && (
        <>
          <svg
            viewBox="0 0 44 22"
            className="pointer-events-none absolute -top-3.5 left-1/2 z-20 h-5 w-10 -translate-x-1/2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            <path d="M5 19L8 6L16 12L22 2L28 12L36 6L39 19Z" fill={secondary} stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="22" cy="3" r="2.2" fill="#FFFBEB" />
            <circle cx="22" cy="14" r="2.2" fill="#FFFFFF" />
          </svg>
          <svg viewBox="0 0 22 44" className="pointer-events-none absolute -left-2.5 top-1/2 z-20 h-9 w-4.5 -translate-y-1/2 -scale-x-100" aria-hidden="true">
            <polygon points="3,6 19,22 3,38 9,22" fill={secondary} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="15" cy="22" r="2.4" fill="#FFFBEB" />
          </svg>
          <svg viewBox="0 0 22 44" className="pointer-events-none absolute -right-2.5 top-1/2 z-20 h-9 w-4.5 -translate-y-1/2" aria-hidden="true">
            <polygon points="3,6 19,22 3,38 9,22" fill={secondary} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="15" cy="22" r="2.4" fill="#FFFBEB" />
          </svg>
        </>
      )}

      {frameStyle === 'wings' && (
        <>
          <svg
            viewBox="0 0 28 54"
            className="pointer-events-none absolute -left-4 top-1/2 z-20 h-12 w-6.5 -translate-y-1/2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            aria-hidden="true"
          >
            <path d="M26 8C14 6 5 13 2 24C8 23 13 24 18 27C10 29 5 35 4 44C12 42 19 38 26 32Z" fill={secondary} stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M23 15C15 15 10 18 7 22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <svg
            viewBox="0 0 28 54"
            className="pointer-events-none absolute -right-4 top-1/2 z-20 h-12 w-6.5 -translate-y-1/2 -scale-x-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            aria-hidden="true"
          >
            <path d="M26 8C14 6 5 13 2 24C8 23 13 24 18 27C10 29 5 35 4 44C12 42 19 38 26 32Z" fill={secondary} stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M23 15C15 15 10 18 7 22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </>
      )}

      {frameStyle === 'diamond' && (
        <>
          {[
            '-top-1.5 -left-1.5',
            '-top-1.5 -right-1.5',
            '-bottom-1.5 -left-1.5',
            '-bottom-1.5 -right-1.5',
          ].map((pos, idx) => (
            <svg key={idx} viewBox="0 0 20 20" className={`pointer-events-none absolute ${pos} z-20 h-4.5 w-4.5`} aria-hidden="true">
              <polygon points="10,1 19,10 10,19 1,10" fill={secondary} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
              <polygon points="10,5 15,10 10,15 5,10" fill="#FFFFFF" fillOpacity="0.85" />
            </svg>
          ))}
        </>
      )}

      {frameStyle === 'hex' && (
        <>
          <svg viewBox="0 0 24 64" className="pointer-events-none absolute -left-2.5 top-1/2 z-20 h-13 w-5 -translate-y-1/2" aria-hidden="true">
            <path d="M20 4L6 16V48L20 60" fill="none" stroke={secondary} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="32" r="3.5" fill={glow} stroke={accent} strokeWidth="1.8" />
          </svg>
          <svg viewBox="0 0 24 64" className="pointer-events-none absolute -right-2.5 top-1/2 z-20 h-13 w-5 -translate-y-1/2 -scale-x-100" aria-hidden="true">
            <path d="M20 4L6 16V48L20 60" fill="none" stroke={secondary} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="32" r="3.5" fill={glow} stroke={accent} strokeWidth="1.8" />
          </svg>
        </>
      )}

      {frameStyle === 'shield' && (
        <>
          {[
            '-top-1 left-4',
            '-top-1 right-4',
            '-bottom-1 left-4',
            '-bottom-1 right-4',
          ].map((pos, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`pointer-events-none absolute ${pos} z-20 h-2.5 w-2.5 rounded-full border border-white/90`}
              style={{ background: secondary, boxShadow: `0 0 6px ${glow}` }}
            />
          ))}
          <svg viewBox="0 0 22 44" className="pointer-events-none absolute -left-2 top-1/2 z-20 h-9 w-4.5 -translate-y-1/2 -scale-x-100" aria-hidden="true">
            <path d="M4 4H14L20 22L14 40H4" fill={accent} fillOpacity="0.65" stroke={secondary} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="12" cy="22" r="2.6" fill="#FFFFFF" />
          </svg>
          <svg viewBox="0 0 22 44" className="pointer-events-none absolute -right-2 top-1/2 z-20 h-9 w-4.5 -translate-y-1/2" aria-hidden="true">
            <path d="M4 4H14L20 22L14 40H4" fill={accent} fillOpacity="0.65" stroke={secondary} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="12" cy="22" r="2.6" fill="#FFFFFF" />
          </svg>
        </>
      )}

      {frameStyle === 'medallion' && (
        <>
          <svg viewBox="0 0 24 52" className="pointer-events-none absolute -left-2.5 top-1/2 z-20 h-11 w-5 -translate-y-1/2" aria-hidden="true">
            <path d="M18 6C9 12 6 22 6 26C6 30 9 40 18 46" fill="none" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="12" cy="14" rx="5" ry="2.4" transform="rotate(-35 12 14)" fill={secondary} stroke={accent} strokeWidth="1.2" />
            <ellipse cx="9" cy="26" rx="5" ry="2.4" fill={secondary} stroke={accent} strokeWidth="1.2" />
            <ellipse cx="12" cy="38" rx="5" ry="2.4" transform="rotate(35 12 38)" fill={secondary} stroke={accent} strokeWidth="1.2" />
          </svg>
          <svg viewBox="0 0 24 52" className="pointer-events-none absolute -right-2.5 top-1/2 z-20 h-11 w-5 -translate-y-1/2 -scale-x-100" aria-hidden="true">
            <path d="M18 6C9 12 6 22 6 26C6 30 9 40 18 46" fill="none" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="12" cy="14" rx="5" ry="2.4" transform="rotate(-35 12 14)" fill={secondary} stroke={accent} strokeWidth="1.2" />
            <ellipse cx="9" cy="26" rx="5" ry="2.4" fill={secondary} stroke={accent} strokeWidth="1.2" />
            <ellipse cx="12" cy="38" rx="5" ry="2.4" transform="rotate(35 12 38)" fill={secondary} stroke={accent} strokeWidth="1.2" />
          </svg>
        </>
      )}

      {frameStyle === 'rounded' && (
        <>
          <svg viewBox="0 0 20 40" className="pointer-events-none absolute -left-2.5 top-1/2 z-20 h-8 w-4 -translate-y-1/2 -scale-x-100" aria-hidden="true">
            <path d="M2 6H17L12 20L17 34H2Z" fill={secondary} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 20 40" className="pointer-events-none absolute -right-2.5 top-1/2 z-20 h-8 w-4 -translate-y-1/2" aria-hidden="true">
            <path d="M2 6H17L12 20L17 34H2Z" fill={secondary} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </>
      )}
    </>
  );
};

/** 大廳左上角角色狀態卡：外框雕花、頭像光環與內嵌頭銜造型全部隨目前裝備頭銜即時變化 */
export const PlayerStatusCard: React.FC<PlayerStatusCardProps> = ({
  name,
  level,
  xpPct,
  bodyColor,
  equippedTitle,
  onClick,
}) => {
  const frameStyle: TitleFrameStyle = equippedTitle?.visual?.frameStyle || 'rounded';
  const accent = equippedTitle?.visual?.accentColor || '#F3C66D';
  const secondary = equippedTitle?.visual?.secondaryColor || equippedTitle?.visual?.glowColor || '#FFE599';
  const glow = equippedTitle?.visual?.glowColor || '#FFE599';
  const isHighTier = equippedTitle?.rarity === 'epic' || equippedTitle?.rarity === 'legendary';

  return (
    <button
      onClick={onClick}
      className="relative mt-1 md:mt-2 group flex items-center gap-2.5 rounded-[28px] p-[3px] text-left transition hover:scale-[1.025] cursor-pointer"
      style={{
        background: `linear-gradient(135deg, ${secondary} 0%, ${accent} 48%, ${glow} 100%)`,
        boxShadow: `0 0 0 2px rgba(255,255,255,0.82), 0 6px 24px ${glow}88, 0 10px 22px rgba(15,24,58,0.42)`,
      }}
    >
      {/* 頭銜專屬立體外框裝飾件 */}
      <StatusCardFrameDecor
        frameStyle={frameStyle}
        accent={accent}
        secondary={secondary}
        glow={glow}
      />

      {/* 內層深藍光澤卡片主體 */}
      <span
        className="relative flex items-center gap-2.5 overflow-hidden rounded-[25px] py-1.5 pl-1.5 pr-4"
        style={{
          background: `linear-gradient(135deg, rgba(22, 36, 74, 0.96) 0%, rgba(16, 27, 58, 0.96) 62%, ${accent}44 100%)`,
          boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.28), inset 0 -2px 8px ${accent}38`,
        }}
      >
        {/* 頂部柔光高光條 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-[2px] rounded-full opacity-90"
          style={{ background: `linear-gradient(90deg, transparent, #FFFFFF, ${secondary}, #FFFFFF, transparent)` }}
        />

        {/* 高階頭銜流光掃描 */}
        {isHighTier && (
          <span aria-hidden="true" className="title-insignia-sheen pointer-events-none absolute inset-0 opacity-65" />
        )}

        {/* 頭像圓框：金屬邊框與光暈同步頭銜配色 */}
        <span
          className="relative z-10 h-14 w-14 md:h-[62px] md:w-[62px] shrink-0 rounded-full p-[3px] shadow-[0_4px_12px_rgba(12,20,48,0.45)]"
          style={{
            background: `linear-gradient(145deg, #FFFFFF 0%, ${secondary} 45%, ${accent} 100%)`,
            boxShadow: `0 0 12px ${glow}88`,
          }}
        >
          <span className="block h-full w-full overflow-hidden rounded-full border-2 border-white/95 bg-[#BCE4FF]">
            <HeroBeanPortrait bodyColor={bodyColor} className="h-full w-full" />
          </span>
        </span>

        {/* 角色名稱與改好的酷炫頭銜造型並排，下方為等級與經驗條 */}
        <span className="relative z-10 min-w-[200px] md:min-w-[240px] max-w-[360px] py-0.5">
          <span className="flex items-center gap-2">
            <span className="shrink-0 truncate text-base md:text-lg font-black leading-tight text-white drop-shadow-sm">
              {name}
            </span>
            {equippedTitle ? (
              <TitleInsignia title={equippedTitle} compact theme="dark" className="min-w-0 max-w-full" />
            ) : (
              <span className="inline-block shrink-0 rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                尚未裝備頭銜
              </span>
            )}
          </span>

          <span className="mt-2 flex items-center gap-2">
            <span className="shrink-0 text-xs font-black text-[#FFE066]">Lv.{level}</span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full border border-white/30 bg-[#0D1734] p-[1px]">
              <span
                className="block h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(8, xpPct)}%`,
                  background: `linear-gradient(90deg, ${accent}, #FFD136 55%, #FFF59E)`,
                }}
              />
            </span>
          </span>
        </span>
      </span>

      {/* 高階頭銜外圍左右對稱星芒 */}
      {isHighTier && (
        <>
          <span
            aria-hidden="true"
            className="title-insignia-sparkle pointer-events-none absolute -top-2 left-5 z-20 text-xs font-black"
            style={{ color: secondary, textShadow: `0 0 8px ${glow}` }}
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="title-insignia-sparkle pointer-events-none absolute -top-2 right-5 z-20 text-xs font-black"
            style={{ color: secondary, animationDelay: '0.8s', textShadow: `0 0 8px ${glow}` }}
          >
            ✦
          </span>
        </>
      )}
    </button>
  );
};
