import React, { useState } from 'react';
import { useGame } from '../../state/GameContext';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon, MenuPillIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

export const DailyTasksModal: React.FC = () => {
  const { save, dailyTaskTemplates, weeklyTaskTemplates, setModal, claimDailyTaskReward, claimWeeklyTaskReward } = useGame();
  const [tab, setTab] = useState<'daily' | 'weekly'>('daily');
  if (!save) return null;
  const isDaily = tab === 'daily';
  const templates = isDaily ? dailyTaskTemplates : weeklyTaskTemplates;
  const taskState = isDaily ? save.dailyTaskState.tasks : save.weeklyTaskState.tasks;
  const dateText = isDaily ? save.dailyTaskState.dateKey : `本週起始日：${save.weeklyTaskState.weekKey}`;

  return (
    <CartoonModal title="每日與每週任務中心" subtitle={`${isDaily ? '每日任務' : '每週挑戰'}・${dateText}`} icon={<MenuPillIcon kind="tasks" className="w-10 h-10" />} onClose={() => setModal(null)} maxWidthClass="max-w-3xl">
      <div className="mb-4 flex gap-2">
        <button onClick={() => setTab('daily')} className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border-2 px-4 py-2.5 text-sm font-black ${isDaily ? 'border-[#34569D] bg-[#34569D] text-white' : 'border-[#E3BE7B] bg-white text-[#684A20]'}`}><HandDrawnIcon name="sun" className="w-5 h-5" />每日任務</button>
        <button onClick={() => setTab('weekly')} className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border-2 px-4 py-2.5 text-sm font-black ${!isDaily ? 'border-[#34569D] bg-[#34569D] text-white' : 'border-[#E3BE7B] bg-white text-[#684A20]'}`}><HandDrawnIcon name="calendar" className="w-5 h-5" />每週挑戰</button>
      </div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-bold leading-relaxed text-sky-900">
        <HandDrawnIcon name={isDaily ? 'sun' : 'calendar'} className="w-5 h-5" />
        <span>{isDaily ? '每日任務依本機日期於隔日刷新；未領取的當日獎勵會隨刷新失效。' : '每週挑戰於每週一刷新；通過單元以不同單元計算，永久成就與已收藏頭銜不受任務刷新影響。'}</span>
      </div>
      <div className="space-y-3">
        {templates.map((tpl) => {
          const state = taskState.find((task) => task.templateId === tpl.id) || { templateId: tpl.id, progress: 0, claimed: false };
          const noWrongFallback = isDaily && tpl.id === 'daily_wrong_review' && Object.keys(save.wrongAnswers).length === 0;
          const displayProgress = Math.min(tpl.target, noWrongFallback ? tpl.target : state.progress);
          const ready = displayProgress >= tpl.target;
          return (
            <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E3BE7B] bg-white p-4">
              <div className="min-w-[200px] flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2"><span className="text-base font-black text-[#4B2C08]">{tpl.title}</span><span className="rounded-full bg-[#FFF2CE] px-2 py-0.5 text-xs font-black text-[#7C5012]">{displayProgress} / {tpl.target}</span></div>
                <p className="text-xs font-bold text-[#7D5E33]">{tpl.description}</p>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#F3E6CE]"><div className="h-full rounded-full bg-gradient-to-r from-[#FFAC24] to-[#FFD94A] transition-all" style={{ width: `${Math.round((displayProgress / tpl.target) * 100)}%` }} /></div>
                <div className="flex items-center gap-3 pt-0.5 text-xs font-black text-[#6E4409]">
                  <span className="inline-flex items-center gap-1"><GlossyCoinIcon className="h-4 w-4" />+{tpl.rewardCoins}</span>
                  {'rewardStars' in tpl && <span className="inline-flex items-center gap-1"><GlossyStarIcon className="h-4 w-4" />+{tpl.rewardStars}</span>}
                  <span className="inline-flex items-center gap-1"><HandDrawnIcon name="sparkles" className="h-4 w-4" />+{tpl.rewardXp} XP</span>
                </div>
              </div>
              {state.claimed ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-4 py-2 text-xs font-black text-emerald-700"><HandDrawnIcon name="check" className="h-4 w-4" />已領取</span> : ready ? (
                <button onClick={() => isDaily ? claimDailyTaskReward(tpl.id) : claimWeeklyTaskReward(tpl.id)} className="gold-cta inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-black text-[#4A2805]"><HandDrawnIcon name="gift" className="h-4 w-4" />領取獎勵</button>
              ) : <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black text-slate-500">進行中</span>}
            </div>
          );
        })}
      </div>
    </CartoonModal>
  );
};
