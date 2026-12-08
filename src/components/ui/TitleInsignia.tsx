import React from 'react';
import type { TitleDefinition } from '../../types/learniverse';

interface TitleInsigniaProps {
  title: TitleDefinition;
  compact?: boolean;
  locked?: boolean;
  className?: string;
}

const FRAME_CLIP: Record<TitleDefinition['visual']['frameStyle'], string | undefined> = {
  medallion: undefined,
  shield: 'polygon(50% 0%, 94% 16%, 88% 72%, 50% 100%, 12% 72%, 6% 16%)',
  hex: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)',
  diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
  rounded: undefined,
};

/** 每款頭銜皆有自己的徽章外框、光暈色與造型；普通頭銜也不會是純文字標籤。 */
export const TitleInsignia: React.FC<TitleInsigniaProps> = ({ title, compact = false, locked = false, className = '' }) => {
  const frameStyle = title.visual.frameStyle;
  const clipPath = FRAME_CLIP[frameStyle];
  const frameRadius = frameStyle === 'medallion' ? '999px' : frameStyle === 'rounded' ? '13px' : '10px';
  const accent = title.visual.accentColor;
  const glow = title.visual.glowColor;

  return (
    <span
      className={`inline-flex min-w-0 items-center gap-1.5 ${compact ? 'rounded-full px-2 py-1' : 'rounded-2xl px-2.5 py-2'} ${className}`}
      style={{
        border: `1.5px solid ${accent}`,
        background: `linear-gradient(135deg, ${accent}1C, ${glow}30 58%, #FFFFFFE8)`,
        boxShadow: locked ? `inset 0 0 0 1px #FFFFFFA8` : `0 0 0 1px ${accent}55, 0 2px 10px ${glow}88`,
        opacity: locked ? 0.55 : 1,
      }}
    >
      <span
        className={`grid shrink-0 place-items-center ${compact ? 'h-5 w-5 text-[13px]' : 'h-10 w-10 text-2xl'}`}
        style={{
          clipPath,
          borderRadius: frameRadius,
          border: `2px solid ${accent}`,
          color: '#34233E',
          background: `radial-gradient(circle at 35% 25%, #FFFFFF, ${glow} 46%, ${accent} 100%)`,
          boxShadow: `inset 0 0 0 2px #FFFFFF99, 0 0 9px ${glow}AA`,
          filter: locked ? 'grayscale(0.8)' : 'none',
        }}
      >
        {locked ? '🔒' : title.emblem}
      </span>
      <span className={`min-w-0 truncate font-black leading-tight ${compact ? 'text-[10px]' : 'text-xs'}`} style={{ color: '#49345B', textShadow: `0 1px 0 #FFFFFF, 0 0 7px ${glow}77` }}>
        {locked ? '未解鎖頭銜' : title.name}
      </span>
    </span>
  );
};
