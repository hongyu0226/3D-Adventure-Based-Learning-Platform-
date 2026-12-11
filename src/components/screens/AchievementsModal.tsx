import React, { useState } from 'react';
import { useGame } from '../../state/GameContext';
import { computeAchievementProgress } from '../../services/RewardService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, MenuPillIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { TitleInsignia } from '../ui/TitleInsignia';

const tabs = [
  { id: 'all', label: '全部成就' },
  { id: 'exploration', label: '探索歷程' },
  { id: 'learning', label: '學科成長' },
  { id: 'mastery', label: '冒險精通' },
  { id: 'persistence', label: '持續挑戰' },
  { id: 'secret', label: '隱藏成就' },
  { id: 'titles', label: '頭銜收藏' },
] as const;

const rarityLabel: Record<string, string> = { common: '普通', rare: '稀有', epic: '史詩', legendary: '傳說' };
const rarityStyle: Record<string, string> = {
  common: 'border-slate-200 bg-slate-50 text-slate-700',
  rare: 'border-sky-300 bg-sky-50 text-sky-800',
  epic: 'border-violet-300 bg-violet-50 text-violet-800',
  legendary: 'border-amber-300 bg-amber-50 text-amber-900',
};

export const AchievementsModal: React.FC = () => {
  const { save, achievements, rewardsCatalog, titles, setModal, claimAchievementReward, equipTitle } = useGame();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('all');
  if (!save) return null;

  const unlockedTitles = new Set(save.unlockedTitleIds || []);
  const completedAchievements = achievements.filter((achievement) => computeAchievementProgress(save, achievement.metric, achievement.subjectId) >= achievement.target).length;
  const equippedTitle = titles.find((title) => title.id === save.equippedTitleId);
  const achievementRows = achievements.map((achievement) => {
    const claimed = save.claimedAchievements.includes(achievement.id);
    const value = computeAchievementProgress(save, achievement.metric, achievement.subjectId);
    const ready = value >= achievement.target && !claimed;
    const revealed = !achievement.isHidden || ready || claimed;
    return { achievement, claimed, value: Math.min(achievement.target, value), ready, revealed };
  });
  const shownAchievements = achievementRows.filter(({ achievement }) =>
    (tab === 'all' || tab === 'secret' && achievement.isHidden || tab === achievement.category)
  );

  return (
    <CartoonModal
      title="冒險榮耀成就館"
      subtitle={`已達成成就 ${completedAchievements} / ${achievements.length}・已收藏頭銜 ${unlockedTitles.size} 款`}
      icon={<MenuPillIcon kind="achievements" className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-3 flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-bold leading-relaxed text-sky-900">
        <HandDrawnIcon name="medal" className="w-5 h-5" />
        <span>永久成就與頭銜不會重置；達成門檻時會自動收藏對應頭銜，金幣與 XP 獎勵可在此領取。</span>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-full border-2 px-3 py-2 text-xs font-black transition ${tab === item.id ? 'border-[#34569D] bg-[#34569D] text-white' : 'border-[#E4C58F] bg-white text-[#684A20]'}`}>
            {item.label}
          </button>
        ))}
      </div>
      {tab === 'titles' ? (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-[#D7B56F] bg-[#FFF8E8] p-3 text-sm font-bold text-[#684A20]">
            <span className="mr-2">目前裝備：</span>{equippedTitle ? <TitleInsignia title={equippedTitle} compact /> : '尚未裝備頭銜'}<span className="ml-2">同一時間只能裝備一個頭銜；所有已解鎖頭銜永久收藏，而且每款頭銜都有自己的外框、徽章與光效，不限稀有度。</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {titles.map((title) => {
              const unlocked = unlockedTitles.has(title.id);
              const equipped = save.equippedTitleId === title.id;
              return (
                <div key={title.id} className={`rounded-2xl border-2 p-4 ${unlocked ? rarityStyle[title.rarity] : 'border-slate-200 bg-slate-100 text-slate-400'}`}>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1"><TitleInsignia title={title} locked={!unlocked} /></div>
                      <div className="text-[11px] font-black opacity-75">{rarityLabel[title.rarity]}頭銜・專屬徽章外框與光效</div>
                    </div>
                    {equipped && <span className="rounded-full bg-emerald-600 px-2 py-1 text-[10px] font-black text-white">裝備中</span>}
                  </div>
                  <p className="mt-2 min-h-8 text-xs font-bold opacity-80">{unlocked ? title.description : '完成指定成就即可永久收藏。'}</p>
                  {unlocked && (
                    <button disabled={equipped} onClick={() => equipTitle(title.id)} className="mt-2 w-full rounded-full bg-[#34569D] px-3 py-2 text-xs font-black text-white disabled:cursor-default disabled:bg-emerald-600">
                      {equipped ? '目前已裝備' : '裝備此頭銜'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {shownAchievements.map(({ achievement: ach, claimed, value, ready, revealed }) => {
            const rewardItem = ach.rewardItemId ? rewardsCatalog.find((item) => item.id === ach.rewardItemId) : null;
            const rewardTitle = titles.find((title) => title.id === ach.rewardTitleId);
            return (
              <div key={ach.id} className={`flex flex-col justify-between gap-3 rounded-2xl border-2 p-4 ${claimed ? 'border-emerald-300 bg-emerald-50/80' : ready ? 'border-amber-400 bg-[#FFF9DC] shadow-md' : 'border-[#E4BE7E] bg-white'}`}>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${claimed ? 'bg-emerald-500 text-white' : ready ? 'bg-amber-400 text-[#4A2805]' : 'bg-[#F5E4C3] text-[#8A5A20]'}`}>
                      {revealed ? <HandDrawnIcon name="medal" className="h-6 w-6" /> : <HandDrawnIcon name="lock" className="h-6 w-6" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-black text-[#4B2C08]">{revealed ? ach.title : '？？？ 隱藏成就'}</h4>
                      <p className="text-xs font-bold text-[#6E5025]">{revealed ? ach.description : '探索遊戲中的特別條件，解鎖後揭曉成就內容。'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs font-black text-[#8A6530]"><span>進度</span><span>{revealed ? `${value} / ${ach.target}` : '尚未揭曉'}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EFE0C4]"><div className="h-full rounded-full bg-gradient-to-r from-[#5AC476] to-[#3FB862]" style={{ width: `${revealed ? Math.round((value / ach.target) * 100) : 0}%` }} /></div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="space-y-0.5 text-xs font-black text-[#6E4409]">
                    <div className="inline-flex items-center gap-1"><GlossyCoinIcon className="h-3.5 w-3.5" />+{ach.rewardCoins} 金幣・+{ach.rewardXp} XP</div>
                    {rewardTitle && <div className="flex flex-wrap items-center gap-1"><HandDrawnIcon name="tag" className="h-4 w-4" /><span>頭銜：</span><TitleInsignia title={rewardTitle} compact locked={!unlockedTitles.has(rewardTitle.id)} /><span>{unlockedTitles.has(rewardTitle.id) ? '（已自動收藏）' : '（達成後收藏）'}</span></div>}
                    {rewardItem && <div className="inline-flex items-center gap-1 text-purple-700"><HandDrawnIcon name="gift" className="h-4 w-4" />附贈：{rewardItem.name}</div>}
                  </div>
                  {claimed ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-200 px-3 py-1.5 text-xs font-black text-emerald-900"><HandDrawnIcon name="check" className="h-4 w-4" /> 已領取</span> : ready ? (
                    <button onClick={() => claimAchievementReward(ach.id)} className="gold-cta inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-black text-[#4A2805]"><HandDrawnIcon name="gift" className="h-4 w-4" />領取獎勵</button>
                  ) : <span className="text-xs font-black text-slate-400">{revealed ? '進行中' : '尚未揭曉'}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F6F0E5] p-3 text-xs font-bold text-[#765B32]"><HandDrawnIcon name="shield" className="h-5 w-5" />頭銜僅供展示，不會增加答題能力或改變關卡難度。稀有度只代表收藏特色。</div>
    </CartoonModal>
  );
};
