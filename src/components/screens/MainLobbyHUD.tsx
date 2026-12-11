import React from 'react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { computeAchievementProgress } from '../../services/RewardService';
import { LearniverseLogo } from '../ui/LearniverseLogo';
import {
  MenuPillIcon,
  WizardMascotBannerIllustration,
} from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { PlayerStatusCard } from '../ui/PlayerStatusCard';
import { ResourceBadges } from '../ui/ResourceBadges';
import { VirtualJoystick } from '../ui/VirtualJoystick';

// 完美還原參考圖排版、配色與視覺層次的 3D 主大廳 HUD 疊層
export const MainLobbyHUD: React.FC = () => {
  const {
    save,
    achievements,
    titles,
    dailyTaskTemplates,
    weeklyTaskTemplates,
    nearbyTarget,
    setModal,
    setScreen,
    enterSubjectWorld,
  } = useGame();


  if (!save) return null;

  const xpPct = Math.min(100, Math.round((save.profile.xp / Math.max(1, save.profile.xpToNext)) * 100));
  const equippedTitle = titles.find((title) => title.id === save.equippedTitleId);


  // 檢查是否有可領取或未完成的每日任務（決定每日任務按鈕紅點驚嘆號）
  const hasDailyAlert = save.dailyTaskState.tasks.some((t) => {
    const tpl = dailyTaskTemplates.find((d) => d.id === t.templateId);
    const noWrong = t.templateId === 'daily_wrong_review' && Object.keys(save.wrongAnswers).length === 0;
    const ready = tpl ? t.progress >= tpl.target || noWrong : false;
    return !t.claimed && (ready || t.progress === 0);
  });
  const hasWeeklyAlert = save.weeklyTaskState.tasks.some((state) => {
    const template = weeklyTaskTemplates.find((task) => task.id === state.templateId);
    return Boolean(template && !state.claimed && state.progress >= template.target);
  });

  // 檢查是否有可領取成就獎勵（科目型成就必須帶入 subjectId）。
  const hasClaimableAchievement = achievements.some(
    (a) => !save.claimedAchievements.includes(a.id) && computeAchievementProgress(save, a.metric, a.subjectId) >= a.target
  );

  // 待複習錯題數
  const pendingWrongCount = Object.values(save.wrongAnswers).filter((w) => w.reviewStatus !== 'mastered').length;

  const handleNearbyInteract = () => {
    if (!nearbyTarget) return;
    if (nearbyTarget.kind === 'subject') {
      enterSubjectWorld(nearbyTarget.id as Parameters<typeof enterSubjectWorld>[0]);
    } else if (nearbyTarget.kind === 'island') {
      setScreen('islandCustomization');
    } else if (nearbyTarget.kind === 'tasks') {
      setModal('dailyTasks');
    }
  };

  return (
    <div className="lobby-hud fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
      {/* 頂部導覽列：左 LOGO / 中左玩家資料 / 右星星金幣設定 */}
      <div className="lobby-hud-top flex flex-wrap items-start justify-between gap-3">
        {/* 左側區域：LOGO 與玩家頭像經驗膠囊 */}
        <div className="flex flex-wrap items-start gap-3 md:gap-5 pointer-events-auto">
          <div className="flex flex-col items-start gap-2">
            <LearniverseLogo size="md" />
            <button
              onClick={() => {
                SoundService.playClick();
                setModal('learningCenter');
              }}
              className="pointer-events-auto promo-card relative flex w-fit shrink-0 items-center gap-2.5 pr-4 pl-2.5 py-2 rounded-2xl text-left cursor-pointer group"
            >
              <WizardMascotBannerIllustration className="w-11 h-11 md:w-12 md:h-12 shrink-0 drop-shadow-md group-hover:scale-105 transition" />
              <span className="whitespace-nowrap font-black tracking-wide text-[#1E3B78] text-lg md:text-xl leading-none">
                期末衝刺！
              </span>
              <HandDrawnIcon name="chevronRight" className="w-5 h-5 shrink-0" />
            </button>
          </div>

          {/* 玩家頭像等級與經驗條：外框雕花、頭像光環與內嵌頭銜造型皆隨目前裝備頭銜搭配 */}
          <PlayerStatusCard
            name={save.profile.name}
            level={save.profile.level}
            xpPct={xpPct}
            bodyColor={save.profile.appearance.bodyColor}
            equippedTitle={equippedTitle}
            onClick={() => {
              SoundService.playClick();
              setModal('profile');
            }}
          />
        </div>

        {/* 右上角：全場景統一的星耀寶石風格星星／金幣資源膠囊與設定鈕 */}
        <div className="flex items-center gap-2.5 md:gap-3 mt-1 pointer-events-auto">
          <ResourceBadges stars={save.profile.stars} coins={save.profile.coins} size="md" />

          {/* 設定齒輪按鈕 */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('settings');
            }}
            aria-label="系統設定與備份"
            className="periwinkle-btn w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
          >
            <HandDrawnIcon name="settings" className="w-6 h-6 md:w-7 md:h-7" />
          </button>
        </div>
      </div>

      {/* 中間左側：每日任務 / 成就 / 錯題本 直向奶油立體按鈕群 */}
      <div className="lobby-hud-menu my-auto flex flex-col items-start gap-3 md:gap-3.5 pointer-events-auto w-fit">
        <button
          onClick={() => {
            SoundService.playClick();
            setModal('dailyTasks');
          }}
          className="cream-pill relative flex items-center gap-3 pl-3.5 pr-5 py-2.5 rounded-full min-w-[162px] md:min-w-[176px] cursor-pointer tracking-wide"
        >
          <MenuPillIcon kind="tasks" className="w-8 h-8 shrink-0" />
          <span className="text-base md:text-lg font-black text-[#4B2C08]">任務中心</span>
          {(hasDailyAlert || hasWeeklyAlert) && (
            <span className="absolute -top-1.5 -right-1 w-6 h-6 rounded-full bg-[#FF4557] border-2 border-white text-white text-xs font-black flex items-center justify-center shadow">
              !
            </span>
          )}
        </button>

        <button
          onClick={() => {
            SoundService.playClick();
            setModal('achievements');
          }}
          className="cream-pill relative flex items-center gap-3 pl-3.5 pr-5 py-2.5 rounded-full min-w-[162px] md:min-w-[176px] cursor-pointer tracking-wide"
        >
          <MenuPillIcon kind="achievements" className="w-8 h-8 shrink-0" />
          <span className="text-base md:text-lg font-black text-[#4B2C08]">成就</span>
          {hasClaimableAchievement && (
            <span className="absolute -top-1.5 -right-1 w-6 h-6 rounded-full bg-[#FF4557] border-2 border-white text-white text-xs font-black flex items-center justify-center shadow">
              !
            </span>
          )}
        </button>

        <button
          onClick={() => {
            SoundService.playClick();
            setModal('wrongAnswerBook');
          }}
          className="cream-pill relative flex items-center gap-3 pl-3.5 pr-5 py-2.5 rounded-full min-w-[162px] md:min-w-[176px] cursor-pointer tracking-wide"
        >
          <MenuPillIcon kind="wrongbook" className="w-8 h-8 shrink-0" />
          <span className="text-base md:text-lg font-black text-[#4B2C08]">錯題本</span>
          {pendingWrongCount > 0 && (
            <span className="ml-auto px-2 py-0.5 rounded-full bg-[#FF6B8B] text-white text-xs font-black">
              {pendingWrongCount}
            </span>
          )}
        </button>
      </div>

      {/* 底部保留給虛擬搖桿與場景操作，避免固定 CTA 與觸控控制重疊。 */}

      {/* 手機虛擬搖桿與靠近物件互動鈕 */}
      <VirtualJoystick onInteract={handleNearbyInteract} />
    </div>
  );
};
