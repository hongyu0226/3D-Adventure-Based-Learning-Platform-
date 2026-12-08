import React from 'react';
import { ChevronRight, Settings } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { computeAchievementProgress } from '../../services/RewardService';
import { LearniverseLogo } from '../ui/LearniverseLogo';
import {
  GlossyCoinIcon,
  GlossyStarIcon,
  HeroBeanPortrait,
  MenuPillIcon,
  WizardMascotBannerIllustration,
} from '../ui/MascotIllustrations';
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
              className="pointer-events-auto promo-card relative flex items-center gap-2.5 pr-4 pl-2.5 py-2 rounded-2xl text-left cursor-pointer group max-w-[260px]"
            >
              <WizardMascotBannerIllustration className="w-12 h-12 shrink-0 drop-shadow-md group-hover:scale-105 transition" />
              <span className="text-sm md:text-base font-black text-[#1E3B78] leading-relaxed tracking-wide">期末衝刺！<br />一起複習吧！</span>
              <ChevronRight className="w-4 h-4 text-[#5A86E8] stroke-[3]" />
            </button>
          </div>

          {/* 玩家頭像等級與經驗條（點擊開啟個人檔案與換裝入口） */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('profile');
            }}
            className="relative mt-1 md:mt-2 group flex items-center gap-2 rounded-[26px] border-[3px] bg-gradient-to-br from-[#314779] via-[#1C315E] to-[#17264B] p-1.5 pr-4 text-left shadow-[0_7px_18px_rgba(20,30,70,0.38)] hover:scale-[1.025] transition"
            style={{
              borderColor: equippedTitle?.visual?.accentColor || '#F3C66D',
              boxShadow: `0 0 0 2px rgba(255,255,255,.78), 0 5px 20px ${equippedTitle?.visual?.glowColor || '#F3C66D'}66, 0 8px 18px rgba(20,30,70,.32)`,
            }}
          >
            <span className="relative z-10 w-14 h-14 md:w-[62px] md:h-[62px] shrink-0 rounded-full bg-gradient-to-b from-[#FFF6D6] to-[#F2C36B] p-1 border-2 border-white shadow-[0_4px_12px_rgba(20,30,70,0.35)]">
              <span className="block w-full h-full rounded-full bg-[#BCE4FF] overflow-hidden">
                <HeroBeanPortrait bodyColor={save.profile.appearance.bodyColor} className="w-full h-full" />
              </span>
            </span>
            <span className="min-w-[190px] md:min-w-[220px] max-w-[300px] py-0.5">
              <span className="block text-base md:text-lg font-black leading-tight text-white truncate drop-shadow-sm">{save.profile.name}</span>
              {equippedTitle ? (
                <span className="mt-0.5 block max-w-full truncate text-[11px] md:text-xs font-black leading-tight text-[#FFE59A] drop-shadow-[0_1px_2px_rgba(0,0,0,.65)]">
                  {equippedTitle.emblem} {equippedTitle.name}
                </span>
              ) : (
                <span className="mt-0.5 block text-[10px] font-bold text-slate-200">尚未裝備頭銜</span>
              )}
              <span className="mt-1 flex items-center gap-2">
                <span className="text-xs font-black text-[#FFE066] shrink-0">Lv.{save.profile.level}</span>
                <span className="flex-1 h-2.5 rounded-full bg-[#101C3C] border border-white/30 overflow-hidden p-[1px]">
                  <span className="block h-full rounded-full bg-gradient-to-r from-[#FF9C1A] via-[#FFD136] to-[#FFF59E] transition-all duration-300" style={{ width: `${Math.max(8, xpPct)}%` }} />
                </span>
              </span>
            </span>
          </button>
        </div>

        {/* 右上角：星星、金幣與設定鈕 */}
        <div className="flex items-center gap-2.5 md:gap-3.5 mt-1 pointer-events-auto" aria-label="冒險者資源狀態">
          {/* 星星狀態卡：與玩家資料膠囊使用相同的立體外框層次 */}
          <div
            role="status"
            aria-label={`星星 ${save.profile.stars}`}
            className="pointer-events-none flex items-center gap-2.5 rounded-2xl border-2 border-white/90 bg-gradient-to-br from-[#36558D] via-[#263F70] to-[#1C315E] px-3 py-2.5 shadow-[0_5px_14px_rgba(20,30,70,.32)] select-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE9A2] bg-gradient-to-br from-[#FFF9D8] to-[#F5C65E] shadow-inner">
              <GlossyStarIcon className="w-7 h-7" />
            </span>
            <span className="min-w-[42px] text-left leading-tight">
              <span className="block text-xs md:text-sm font-black text-blue-100">星星</span>
              <span className="block text-xl md:text-2xl font-black text-white tracking-wide tabular-nums">{save.profile.stars}</span>
            </span>
          </div>

          {/* 金幣狀態卡：獨立顯示名稱與數量，視覺上與角色狀態一致 */}
          <div
            role="status"
            aria-label={`金幣 ${save.profile.coins.toLocaleString()}`}
            className="pointer-events-none flex items-center gap-2.5 rounded-2xl border-2 border-white/90 bg-gradient-to-br from-[#36558D] via-[#263F70] to-[#1C315E] px-3 py-2.5 shadow-[0_5px_14px_rgba(20,30,70,.32)] select-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFE9A2] bg-gradient-to-br from-[#FFF9D8] to-[#F5C65E] shadow-inner">
              <GlossyCoinIcon className="w-7 h-7" />
            </span>
            <span className="min-w-[72px] text-left leading-tight">
              <span className="block text-xs md:text-sm font-black text-blue-100">金幣</span>
              <span className="block text-xl md:text-2xl font-black text-white tracking-wide tabular-nums">{save.profile.coins.toLocaleString()}</span>
            </span>
          </div>

          {/* 設定齒輪按鈕 */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('settings');
            }}
            aria-label="系統設定與備份"
            className="periwinkle-btn w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center text-white cursor-pointer"
          >
            <Settings className="w-5 h-5 md:w-6 md:h-6" />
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
