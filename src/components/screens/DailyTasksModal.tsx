import React from 'react';
import { CheckCircle2, Gift } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon, MenuPillIcon } from '../ui/MascotIllustrations';

// 每日學習任務面板（對應 SRS 第 7 章：1主力單元 + 1組舊錯題 + 1組短複習 + 綜合挑戰）
export const DailyTasksModal: React.FC = () => {
  const { save, dailyTaskTemplates, setModal, claimDailyTaskReward } = useGame();

  if (!save) return null;

  return (
    <CartoonModal
      title="今日學習冒險任務"
      subtitle={`每日刷新日期：${save.dailyTaskState.dateKey}・完成即可領取金幣與星星獎勵！`}
      icon={<MenuPillIcon kind="tasks" className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        {dailyTaskTemplates.map((tpl) => {
          const state = save.dailyTaskState.tasks.find((t) => t.templateId === tpl.id) || {
            templateId: tpl.id,
            progress: 0,
            claimed: false,
          };
          const noWrongFallback =
            tpl.id === 'daily_wrong_review' && Object.keys(save.wrongAnswers).length === 0;
          const displayProgress = noWrongFallback ? tpl.target : Math.min(tpl.target, state.progress);
          const ready = displayProgress >= tpl.target;

          return (
            <div
              key={tpl.id}
              className="rounded-2xl bg-white border-2 border-[#E3BE7B] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex-1 min-w-[200px] space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-[#4B2C08]">{tpl.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF2CE] text-sm font-black text-[#7C5012]">
                    {displayProgress} / {tpl.target}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#7D5E33]">{tpl.description}</p>
                <div className="h-2.5 rounded-full bg-[#F3E6CE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFAC24] to-[#FFD94A] transition-all"
                    style={{ width: `${Math.round((displayProgress / tpl.target) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center gap-3 text-xs font-black text-[#6E4409] pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <GlossyCoinIcon className="w-4 h-4" />+{tpl.rewardCoins}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GlossyStarIcon className="w-4 h-4" />+{tpl.rewardStars}
                  </span>
                  <span>✨ +{tpl.rewardXp} XP</span>
                </div>
              </div>

              <div>
                {state.claimed ? (
                  <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black">
                    <CheckCircle2 className="w-4 h-4" /> 今日已領取
                  </span>
                ) : ready ? (
                  <button
                    onClick={() => claimDailyTaskReward(tpl.id)}
                    className="gold-cta inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-black text-[#4A2805]"
                  >
                    <Gift className="w-4 h-4" />
                    領取獎勵
                  </button>
                ) : (
                  <span className="px-4 py-2 rounded-full bg-slate-100 text-slate-500 text-xs font-black">
                    進行中
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </CartoonModal>
  );
};
