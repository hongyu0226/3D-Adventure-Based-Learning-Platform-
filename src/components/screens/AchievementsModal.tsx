import React from 'react';
import { Award, CheckCircle2, Gift } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { computeAchievementProgress } from '../../services/RewardService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, MenuPillIcon } from '../ui/MascotIllustrations';

// 成就徽章系統畫面（對應 SRS 第 6 章 #19 Achievement）
export const AchievementsModal: React.FC = () => {
  const { save, achievements, rewardsCatalog, setModal, claimAchievementReward } = useGame();

  if (!save) return null;

  return (
    <CartoonModal
      title="冒險榮耀成就館"
      subtitle={`已收集 ${save.claimedAchievements.length} / ${achievements.length} 枚閃亮成就徽章`}
      icon={<MenuPillIcon kind="achievements" className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {achievements.map((ach) => {
          const claimed = save.claimedAchievements.includes(ach.id);
          const rawVal = computeAchievementProgress(save, ach.metric);
          const progress = Math.min(ach.target, rawVal);
          const ready = progress >= ach.target && !claimed;
          const rewardItem = ach.rewardItemId ? rewardsCatalog.find((r) => r.id === ach.rewardItemId) : null;

          return (
            <div
              key={ach.id}
              className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                claimed
                  ? 'bg-emerald-50/80 border-emerald-300'
                  : ready
                  ? 'bg-[#FFF9DC] border-[#F0AA1D] shadow-md'
                  : 'bg-white border-[#E4BE7E]'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        claimed ? 'bg-emerald-500 text-white' : ready ? 'bg-amber-400 text-[#4A2805]' : 'bg-[#F5E4C3] text-[#8A5A20]'
                      }`}
                    >
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#4B2C08]">{ach.title}</h4>
                      <span className="text-sm font-black text-[#8A6530]">
                        進度：{progress} / {ach.target}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-bold text-[#6E5025]">{ach.description}</p>
                <div className="h-2 rounded-full bg-[#EFE0C4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5AC476] to-[#3FB862]"
                    style={{ width: `${Math.round((progress / ach.target) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="text-sm font-black text-[#6E4409] space-y-0.5">
                  <div className="inline-flex items-center gap-1">
                    <GlossyCoinIcon className="w-3.5 h-3.5" />+{ach.rewardCoins} 金幣・+{ach.rewardXp} XP
                  </div>
                  {rewardItem && <div className="text-purple-700">🎁 附贈：{rewardItem.name}</div>}
                </div>

                {claimed ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-200 text-emerald-900 text-xs font-black">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 已領取
                  </span>
                ) : ready ? (
                  <button
                    onClick={() => claimAchievementReward(ach.id)}
                    className="gold-cta inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-black text-[#4A2805]"
                  >
                    <Gift className="w-3.5 h-3.5" /> 領取
                  </button>
                ) : (
                  <span className="text-xs font-black text-slate-400">未達成</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </CartoonModal>
  );
};
