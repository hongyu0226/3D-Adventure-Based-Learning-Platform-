import React from 'react';
import { QuestionItem } from '../../types/learniverse';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 社會專屬玩法「知識技能競技場」：公民資源指標＋SRS 規定的五大功能策略卡牌
export const StrategyArenaPanel: React.FC<{
  question: QuestionItem;
  arenaResources: { energy: number; consensus: number; order: number };
  shieldActive: boolean;
  eliminatedOptionIds: string[];
  onUseCard: (cardKind: 'hint' | 'analyze' | 'action' | 'shield' | 'knowledge') => void;
  usedCardsThisQuestion: string[];
}> = ({ question, arenaResources, shieldActive, onUseCard, usedCardsThisQuestion }) => {
  const cards: Array<{
    id: 'hint' | 'analyze' | 'action' | 'shield' | 'knowledge';
    name: string;
    desc: string;
    color: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'hint',
      name: '提示卡',
      desc: '顯示情境線索',
      color: 'from-amber-400 to-amber-500',
      icon: <HandDrawnIcon name="help" className="w-4 h-4" />,
    },
    {
      id: 'analyze',
      name: '分析卡',
      desc: '排除 1 個錯誤選項',
      color: 'from-sky-400 to-blue-500',
      icon: <HandDrawnIcon name="chart" className="w-4 h-4" />,
    },
    {
      id: 'action',
      name: '行動卡',
      desc: '準備執行方案 (+共識)',
      color: 'from-emerald-400 to-green-500',
      icon: <HandDrawnIcon name="bolt" className="w-4 h-4" />,
    },
    {
      id: 'shield',
      name: '防護卡',
      desc: '錯一次可免費再思考',
      color: 'from-indigo-400 to-purple-500',
      icon: <HandDrawnIcon name="shield" className="w-4 h-4" />,
    },
    {
      id: 'knowledge',
      name: '知識卡',
      desc: '聚焦本題核心觀念',
      color: 'from-pink-400 to-rose-500',
      icon: <HandDrawnIcon name="book" className="w-4 h-4" />,
    },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#EAF9EE] to-[#D8F3E0] border-2 border-[#7BD694] p-3 sm:p-4 mb-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="min-w-0 break-words text-sm font-black text-[#1B5E31] inline-flex items-center gap-1.5">
          <HandDrawnIcon name="temple" className="w-5 h-5 shrink-0" />
          <span>知識技能競技場・公民決策推演</span>
        </div>
        <div className="flex flex-wrap gap-1.5 sm:gap-2 text-xs sm:text-sm font-black">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-800">
            <HandDrawnIcon name="bolt" className="w-4 h-4 shrink-0" />
            <span>知識能量 {arenaResources.energy}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-sky-300 text-sky-800">
            <HandDrawnIcon name="handshake" className="w-4 h-4 shrink-0" />
            <span>社會共識 {arenaResources.consensus}%</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800">
            <HandDrawnIcon name="scale" className="w-4 h-4 shrink-0" />
            <span>秩序永續 {arenaResources.order}%</span>
          </span>
        </div>
      </div>

      {/* 五大功能知識卡牌手牌區 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {cards.map((c) => {
          const used = usedCardsThisQuestion.includes(c.id);
          const disabled = used || (c.id === 'analyze' && question.options.length < 3);
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              onClick={() => onUseCard(c.id)}
              className={`min-w-0 rounded-xl p-2 sm:p-2.5 text-left text-white shadow transition cursor-pointer bg-gradient-to-b ${c.color} ${
                disabled ? 'opacity-45 cursor-not-allowed' : 'hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center gap-1 text-xs font-black">
                {c.icon}
                <span>{c.name}</span>
              </div>
              <div className="text-[11px] sm:text-xs font-bold opacity-95 mt-0.5 break-words">{used ? '已發動效果' : c.desc}</div>
            </button>
          );
        })}
      </div>

      {shieldActive && (
        <div className="mt-2 text-sm font-black text-purple-700 bg-purple-100 rounded-xl px-3 py-1.5 inline-flex items-center gap-1.5 w-full">
          <HandDrawnIcon name="shield" className="w-4 h-4 shrink-0" />
          <span>防護卡已啟動！本題第一次選擇失誤將協助你冷靜重新思考！</span>
        </div>
      )}
    </div>
  );
};
