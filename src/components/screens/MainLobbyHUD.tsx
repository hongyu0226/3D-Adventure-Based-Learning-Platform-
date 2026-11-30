import React, { useMemo, useState } from 'react';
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
    dailyTaskTemplates,
    nearbyTarget,
    setModal,
    setScreen,
    enterSubjectWorld,
    examCountdown,
  } = useGame();

  const [speechIdx, setSpeechIdx] = useState(0);

  const speeches = useMemo(
    () => [
      { title: '加油！', line: '你今天也要變更強喔！' },
      {
        title: '小提醒！',
        line: examCountdown ? `距離期末考還有 ${examCountdown.daysLeft} 天喔！` : '每天複習一點點最有效！',
      },
      { title: '試試看！', line: '用 WASD 走到喜歡科目底座前按 E 進入！' },
    ],
    [examCountdown]
  );

  if (!save) return null;

  const xpPct = Math.min(100, Math.round((save.profile.xp / Math.max(1, save.profile.xpToNext)) * 100));

  // 檢查是否有可領取或未完成的每日任務（決定每日任務按鈕紅點驚嘆號）
  const hasDailyAlert = save.dailyTaskState.tasks.some((t) => {
    const tpl = dailyTaskTemplates.find((d) => d.id === t.templateId);
    const noWrong = t.templateId === 'daily_wrong_review' && Object.keys(save.wrongAnswers).length === 0;
    const ready = tpl ? t.progress >= tpl.target || noWrong : false;
    return !t.claimed && (ready || t.progress === 0);
  });

  // 檢查是否有可領取成就獎勵
  const hasClaimableAchievement = achievements.some(
    (a) => !save.claimedAchievements.includes(a.id) && computeAchievementProgress(save, a.metric) >= a.target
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

  const curSpeech = speeches[speechIdx % speeches.length];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-4 md:p-6">
      {/* 頂部導覽列：左 LOGO / 中左玩家資料 / 右星星金幣設定 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* 左側區域：LOGO 與玩家頭像經驗膠囊 */}
        <div className="flex flex-wrap items-start gap-3 md:gap-5 pointer-events-auto">
          <LearniverseLogo size="md" />

          {/* 玩家頭像等級與經驗條（點擊開啟個人檔案與換裝入口） */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('profile');
            }}
            className="flex items-center mt-1 md:mt-2 group cursor-pointer text-left"
          >
            <div className="relative z-10 w-13 h-13 md:w-14 md:h-14 rounded-full bg-gradient-to-b from-[#FFF6D6] to-[#F2C36B] p-1 border-2 border-white shadow-[0_4px_12px_rgba(20,30,70,0.35)] group-hover:scale-105 transition">
              <div className="w-full h-full rounded-full bg-[#BCE4FF] overflow-hidden flex items-center justify-center">
                <HeroBeanPortrait bodyColor={save.profile.appearance.bodyColor} className="w-12 h-12" />
              </div>
            </div>
            <div className="navy-pill -ml-4 pl-6 pr-4 py-1.5 rounded-r-full rounded-l-xl min-w-[162px] md:min-w-[186px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base md:text-lg font-black text-white truncate max-w-[115px]">
                  {save.profile.name}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-black text-[#FFE066]">Lv.{save.profile.level}</span>
                <div className="flex-1 h-2.5 rounded-full bg-[#152248] border border-white/25 overflow-hidden p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF9C1A] via-[#FFD136] to-[#FFF59E] transition-all duration-300"
                    style={{ width: `${Math.max(8, xpPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* 右上角：星星、金幣與設定鈕 */}
        <div className="flex items-center gap-2.5 md:gap-3.5 mt-1 pointer-events-auto">
          {/* 星星總數 */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('learningCenter');
            }}
            title="點擊查看學習進度中心"
            className="relative flex items-center cursor-pointer hover:scale-105 transition"
          >
            <GlossyStarIcon className="relative z-10 w-8 h-8 md:w-9 md:h-9 -mr-3.5" />
            <div className="navy-pill pl-5 pr-3.5 py-1 rounded-full min-w-[74px] md:min-w-[88px] text-center">
              <span className="text-sm md:text-lg font-black text-white tracking-wide">{save.profile.stars}</span>
            </div>
          </button>

          {/* 金幣總數 */}
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('backpack');
            }}
            title="點擊開啟背包與商店換裝"
            className="relative flex items-center cursor-pointer hover:scale-105 transition"
          >
            <GlossyCoinIcon className="relative z-10 w-8 h-8 md:w-9 md:h-9 -mr-3.5" />
            <div className="navy-pill pl-5 pr-3.5 py-1 rounded-full min-w-[88px] md:min-w-[106px] text-center">
              <span className="text-sm md:text-lg font-black text-white tracking-wide">
                {save.profile.coins.toLocaleString()}
              </span>
            </div>
          </button>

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
      <div className="my-auto flex flex-col items-start gap-2.5 md:gap-3 pointer-events-auto w-fit">
        <button
          onClick={() => {
            SoundService.playClick();
            setModal('dailyTasks');
          }}
          className="cream-pill relative flex items-center gap-2.5 pl-3 pr-5 py-2.5 rounded-full min-w-[154px] md:min-w-[168px] cursor-pointer"
        >
          <MenuPillIcon kind="tasks" className="w-8 h-8 shrink-0" />
          <span className="text-base md:text-lg font-black text-[#4B2C08]">每日任務</span>
          {hasDailyAlert && (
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
          className="cream-pill relative flex items-center gap-2.5 pl-3 pr-5 py-2.5 rounded-full min-w-[154px] md:min-w-[168px] cursor-pointer"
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
          className="cream-pill relative flex items-center gap-2.5 pl-3 pr-5 py-2.5 rounded-full min-w-[154px] md:min-w-[168px] cursor-pointer"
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

      {/* 底部區域：左下期末衝刺活動卡 ＋ 右下對話泡泡與開始冒險主按鈕 */}
      <div className="flex items-end justify-between gap-3">
        {/* 左下角：期末衝刺！一起複習吧！ */}
        <button
          onClick={() => {
            SoundService.playClick();
            setModal('learningCenter');
          }}
          className="pointer-events-auto promo-card relative hidden sm:flex items-center gap-2 pr-4 pl-2 py-2 rounded-3xl text-left cursor-pointer group"
        >
          <WizardMascotBannerIllustration className="w-18 h-18 md:w-20 md:h-20 -mt-5 -mb-2 shrink-0 drop-shadow-md group-hover:scale-105 transition" />
          <div className="pr-5">
            <div className="text-base md:text-lg font-black text-[#1E3B78] leading-snug">期末衝刺！</div>
            <div className="text-sm md:text-base font-black text-[#264D9C] leading-snug">一起複習吧！</div>
          </div>
          <span className="absolute right-2.5 bottom-2.5 w-6 h-6 rounded-full bg-[#5A86E8] text-white flex items-center justify-center shadow">
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </span>
        </button>

        {/* 手機小螢幕精簡版考前衝刺鈕 */}
        <button
          onClick={() => {
            SoundService.playClick();
            setModal('learningCenter');
          }}
          className="pointer-events-auto sm:hidden promo-card px-3 py-2 rounded-2xl text-xs font-black text-[#1E3B78]"
        >
          🧙 期末衝刺複習 ›
        </button>

        {/* 右下角：夥伴加油對話氣泡 ＋ 「開始冒險 >」金色大按鈕 */}
        <div className="pointer-events-auto flex flex-col items-end gap-3 ml-auto">
          {/* 可愛加油對話泡泡 */}
          <button
            onClick={() => {
              SoundService.playClick();
              setSpeechIdx((i) => i + 1);
            }}
            className="speech-bubble relative flex items-center gap-2.5 px-4 py-2.5 rounded-2xl max-w-[260px] text-left cursor-pointer hover:scale-[1.02] transition"
          >
            <div className="w-9 h-9 rounded-full bg-[#FFF2C4] border-2 border-[#EBC06E] shrink-0 overflow-hidden flex items-center justify-center">
              <HeroBeanPortrait bodyColor={save.profile.appearance.bodyColor} showWizardStar={false} className="w-8 h-8" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-black text-[#4B2C08]">{curSpeech.title}</div>
              <div className="text-sm font-bold text-[#6E5025]">{curSpeech.line}</div>
            </div>
          </button>

          {/* 主要大按鈕：開始冒險 > */}
          <button
            onClick={() => {
              SoundService.playClick();
              if (nearbyTarget?.kind === 'subject') {
                enterSubjectWorld(nearbyTarget.id as Parameters<typeof enterSubjectWorld>[0]);
              } else {
                setModal('subjectHub');
              }
            }}
            className="gold-cta flex items-center gap-2.5 pl-4 pr-6 py-3 md:py-3.5 rounded-full cursor-pointer"
          >
            <GlossyStarIcon className="w-8 h-8 md:w-9 md:h-9 animate-pulse-star" />
            <span className="text-xl md:text-2xl font-black text-[#4A2805] tracking-wide">開始冒險</span>
            <ChevronRight className="w-6 h-6 text-[#5C3408] stroke-[3.5]" />
          </button>
        </div>
      </div>

      {/* 手機虛擬搖桿與靠近物件互動鈕 */}
      <VirtualJoystick onInteract={handleNearbyInteract} />
    </div>
  );
};
