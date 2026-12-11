import React from 'react';
import { VisualDiagramSpec } from '../../types/learniverse';
import { HandDrawnIcon } from './HandDrawnIcons';

// 互動知識視覺圖解元件（提供題目詳解與教學課堂中的圖像輔助）
export const VisualDiagramCard: React.FC<{ spec?: VisualDiagramSpec; animated?: boolean }> = ({
  spec,
  animated = false,
}) => {
  if (!spec) return null;

  const p = spec.params || {};

  const renderGraphic = () => {
    switch (spec.kind) {
      case 'math-sum-diff': {
        const base = Number(p.base || 100);
        const ratio = Number(p.ratio || 0.6);
        const ratioPct = Math.min(140, Math.round(ratio * 90));
        return (
          <svg viewBox="0 0 320 110" className="w-full max-w-sm h-28 mx-auto">
            <text x="14" y="34" fontSize="12" fontWeight="800" fill="#4B2C08">基準量 (1)</text>
            <rect x="92" y="18" width="110" height="22" rx="6" fill="#FFD143" stroke="#A6680B" strokeWidth="2" />
            <text x="147" y="33" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4B2C08">{base}</text>

            <text x="14" y="76" fontSize="12" fontWeight="800" fill="#1D4B8C">比較量 ({ratio})</text>
            <rect x="92" y="60" width={ratioPct} height="22" rx="6" fill="#63B4FF" stroke="#2257A6" strokeWidth="2" />
            <text x={92 + ratioPct / 2} y="75" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFF">
              {Math.round(base * ratio * 10) / 10}
            </text>
          </svg>
        );
      }

      case 'math-circle': {
        const d = Number(p.diameter || 10);
        const c = Math.round(d * 3.14 * 100) / 100;
        return (
          <svg viewBox="0 0 320 110" className="w-full max-w-sm h-28 mx-auto">
            <circle cx="58" cy="52" r="34" fill="#FFF3C4" stroke="#E09412" strokeWidth="3.5" />
            <line x1="24" y1="52" x2="92" y2="52" stroke="#D94B4B" strokeWidth="2.5" strokeDasharray="4 3" />
            <text x="58" y="46" textAnchor="middle" fontSize="11" fontWeight="900" fill="#A62B2B">直徑={d}</text>
            <path d="M 108 52 H 134" stroke="#4B2C08" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <line x1="145" y1="68" x2="305" y2="68" stroke="#E09412" strokeWidth="5" strokeLinecap="round" />
            <text x="225" y="45" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4B2C08">
              展開圓周長 ≈ {d} × 3.14 = {c}
            </text>
          </svg>
        );
      }

      case 'math-sector': {
        const r = Number(p.radius || 10);
        const angle = Number(p.angle || 90);
        return (
          <svg viewBox="0 0 320 115" className="w-full max-w-sm h-28 mx-auto">
            <circle cx="72" cy="58" r="38" fill="#FFF7D6" stroke="#DFB76A" strokeWidth="2" strokeDasharray="4 4" />
            <path d="M 72 58 L 110 58 A 38 38 0 0 0 72 20 Z" fill="#FFD143" stroke="#5CA8FF" strokeWidth="3.5" />
            <line x1="72" y1="58" x2="110" y2="58" stroke="#E86E1B" strokeWidth="3" />
            <line x1="72" y1="58" x2="72" y2="20" stroke="#E86E1B" strokeWidth="3" />
            <text x="140" y="44" fontSize="12" fontWeight="900" fill="#235AA6">藍線＝弧長 (直徑×3.14×{angle}°/360°)</text>
            <text x="140" y="68" fontSize="12" fontWeight="900" fill="#C45308">橘線＝兩條半徑 ({r} × 2)</text>
            <text x="140" y="92" fontSize="11" fontWeight="800" fill="#5D472A">周長＝弧長＋半徑×2</text>
          </svg>
        );
      }

      case 'math-scale': {
        return (
          <svg viewBox="0 0 320 110" className="w-full max-w-sm h-28 mx-auto">
            <polygon points="35,80 75,80 55,44" fill="#99DF9E" stroke="#2D7E42" strokeWidth="2.5" />
            <text x="55" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2D7E42">原圖 (1倍)</text>
            <text x="108" y="66" fontSize="14" fontWeight="900" fill="#5D472A">× 2倍 →</text>
            <polygon points="170,92 250,92 210,20" fill="#63D482" stroke="#1B5B2C" strokeWidth="3" />
            <text x="210" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B5B2C">邊長2倍、面積4倍、角度不變！</text>
          </svg>
        );
      }

      case 'math-interval': {
        return (
          <svg viewBox="0 0 320 100" className="w-full max-w-sm h-24 mx-auto">
            <line x1="30" y1="68" x2="290" y2="68" stroke="#9A6B39" strokeWidth="4" />
            {[40, 100, 160, 220, 280].map((x, idx) => (
              <g key={x}>
                <rect x={x - 3} y="42" width="6" height="26" fill="#7D4C20" />
                <circle cx={x} cy="34" r="13" fill="#65C97A" stroke="#287A3A" strokeWidth="2" />
                <text x={x} y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4B2C08">
                  #{idx + 1}
                </text>
              </g>
            ))}
            <text x="160" y="16" textAnchor="middle" fontSize="11" fontWeight="900" fill="#266434">
              5 棵樹中間有 4 個間隔（兩端都種：數量 = 間隔數 + 1）
            </text>
          </svg>
        );
      }

      case 'math-combo': {
        return (
          <svg viewBox="0 0 320 105" className="w-full max-w-sm h-26 mx-auto">
            <circle cx="44" cy="52" r="14" fill="#FFD143" stroke="#9E620A" strokeWidth="2" />
            <text x="44" y="56" textAnchor="middle" fontSize="11" fontWeight="900">起點</text>
            <line x1="58" y1="48" x2="122" y2="26" stroke="#5CA8FF" strokeWidth="2.5" />
            <line x1="58" y1="56" x2="122" y2="80" stroke="#FF6B8B" strokeWidth="2.5" />
            <rect x="122" y="14" width="66" height="24" rx="6" fill="#DCEEFF" stroke="#3670C9" strokeWidth="2" />
            <text x="155" y="30" textAnchor="middle" fontSize="11" fontWeight="800">選擇 A</text>
            <rect x="122" y="68" width="66" height="24" rx="6" fill="#FFE0E8" stroke="#C93B62" strokeWidth="2" />
            <text x="155" y="84" textAnchor="middle" fontSize="11" fontWeight="800">選擇 B</text>
            <text x="255" y="55" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4B2C08">樹狀圖分層相乘！</text>
          </svg>
        );
      }

      case 'science-compass': {
        return (
          <svg viewBox="0 0 320 105" className="w-full max-w-sm h-26 mx-auto">
            <circle cx="95" cy="54" r="36" fill="#FFFFFF" stroke="#5D472A" strokeWidth="3" />
            <line x1="95" y1="12" x2="95" y2="96" stroke="#D96B27" strokeWidth="5" strokeLinecap="round" />
            <g className={animated ? 'origin-[95px_54px] animate-pulse' : ''} transform="rotate(28 95 54)">
              <polygon points="95,24 102,54 88,54" fill="#E84848" />
              <polygon points="95,84 102,54 88,54" fill="#5A86D6" />
            </g>
            <text x="215" y="42" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4D3596">通電南北向導線</text>
            <text x="215" y="62" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2E6F40">電流方向改變 → 磁針反向偏轉</text>
            <text x="215" y="80" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B54814">提醒：測量完馬上斷電防過熱！</text>
          </svg>
        );
      }

      case 'science-electromagnet': {
        return (
          <svg viewBox="0 0 320 105" className="w-full max-w-sm h-26 mx-auto">
            <rect x="42" y="42" width="140" height="22" rx="6" fill="#9AA5B8" stroke="#475569" strokeWidth="2.5" />
            {[58, 72, 86, 100, 114, 128, 142, 156].map((x) => (
              <ellipse key={x} cx={x} cy="53" rx="4.5" ry="15" fill="none" stroke="#E07A22" strokeWidth="3" />
            ))}
            <circle cx="196" cy="53" r="8" fill="#5CA8FF" />
            <circle cx="206" cy="65" r="8" fill="#5CA8FF" />
            <text x="255" y="42" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4D3596">軟鐵芯＋漆包線</text>
            <text x="255" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E4D8C">① 繞更多圈數 ↗</text>
            <text x="255" y="76" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E4D8C">② 串聯更多電池 ↗</text>
          </svg>
        );
      }

      default:
        return (
          <div className="text-center py-3 px-2 text-sm font-bold text-[#5A4223] leading-relaxed">
            {spec.caption}
          </div>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E6C78F] p-3.5 shadow-sm">
      <div className="text-xs sm:text-sm font-black text-[#8B5A1E] mb-2 flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5">
          <HandDrawnIcon name="sparkles" className="w-4 h-4" />
          <span>視覺觀念圖解</span>
        </span>
        <span className="text-xs bg-[#FCECC8] px-2.5 py-0.5 rounded-full">{spec.caption}</span>
      </div>
      {renderGraphic()}
    </div>
  );
};
