import React from 'react';
import type { SubjectId } from '../../types/learniverse';
import type { EggyActionStats } from '../three/EggyInteractables3D';
import { StarRatingRow } from '../ui/CartoonPrimitives';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { GlossyCoinIcon, GlossyStarIcon } from '../ui/MascotIllustrations';

export interface QuizResultSummary {
  earnedXp: number;
  earnedCoins: number;
  earnedStars: number;
  leveledUp: boolean;
  accuracyPercent: number;
  studySeconds: number;
  missionCompleted: boolean;
}

interface QuizResultScreenProps {
  title: string;
  subjectId: SubjectId;
  summary: QuizResultSummary;
  passed: boolean;
  has3DLevelGame: boolean;
  missionTitle: string;
  missionProgressText: string;
  profileLevel: number;
  firstTryCorrectCount: number;
  totalCount: number;
  finalMasteredCount: number;
  wrongKnowledgeNames: string[];
  cluesCollectedCount: number;
  keysCollected: number;
  arenaConsensus: number;
  apparatusUnlocked: number;
  actionStats: EggyActionStats;
  onExit: () => void;
}

/** 通關成功與挑戰失敗結算視窗（全面重繪：手繪 SVG 圖示、清晰雙欄成效與獎勵編排） */
export const QuizResultScreen: React.FC<QuizResultScreenProps> = ({
  title,
  subjectId,
  summary,
  passed,
  has3DLevelGame,
  missionTitle,
  missionProgressText,
  profileLevel,
  firstTryCorrectCount,
  totalCount,
  finalMasteredCount,
  wrongKnowledgeNames,
  cluesCollectedCount,
  keysCollected,
  arenaConsensus,
  apparatusUnlocked,
  actionStats,
  onExit,
}) => {
  const subjectProgressLabel =
    subjectId === 'chinese'
      ? `${cluesCollectedCount} 條案件線索`
      : subjectId === 'english'
        ? `${keysCollected} 把尋寶金鑰`
        : subjectId === 'math'
          ? `解鎖 ${finalMasteredCount} 道幾何閘門`
          : subjectId === 'social'
            ? `社會共識 ${arenaConsensus}%`
            : `啟動 ${apparatusUnlocked} 組科學機關`;

  // 只顯示本關實際有出現的 3D 互動項目，避免顯示 0/0 雜訊
  const activeActionItems = [
    actionStats.totalCoins > 0
      ? { label: '星幣', text: `${actionStats.coins}/${actionStats.totalCoins}`, icon: 'coin' as const }
      : null,
    actionStats.totalCrates > 0
      ? { label: '驚喜箱', text: `${actionStats.crates}/${actionStats.totalCrates}`, icon: 'gift' as const }
      : null,
    actionStats.totalSwitches > 0
      ? { label: '開關', text: `${actionStats.switches}/${actionStats.totalSwitches}`, icon: 'target' as const }
      : null,
    actionStats.totalGoals > 0
      ? { label: '射門', text: `${actionStats.goals}/${actionStats.totalGoals}`, icon: 'soccer' as const }
      : null,
  ].filter(Boolean) as Array<{ label: string; text: string; icon: 'coin' | 'gift' | 'target' | 'soccer' }>;

  return (
    <div
      className={`fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 overflow-y-auto ${
        passed
          ? 'bg-gradient-to-b from-[#4DA6FF]/95 via-[#8BD0FF]/95 to-[#D9F1FF]/95'
          : 'bg-gradient-to-b from-[#7C6CE8]/95 via-[#B794F4]/95 to-[#FDE8E8]/95'
      } backdrop-blur-sm`}
    >
      <div
        className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-[28px] border-[3px] overflow-hidden shadow-[0_22px_60px_rgba(20,38,82,0.34)] bg-[#FFFDF8] ${
          passed ? 'border-[#F4C453]' : 'border-[#F59EA8]'
        }`}
      >
        {/* 頂部精簡榮耀／鼓勵橫幅（收斂高度，避免上下撐滿螢幕） */}
        <div
          className={`shrink-0 px-5 py-4 sm:px-7 text-center border-b-2 ${
            passed
              ? 'bg-gradient-to-b from-[#FFF3C4] via-[#FFF9E6] to-[#FFFDF8] border-[#F0D58C]'
              : 'bg-gradient-to-b from-[#FFE6EA] via-[#FFF4EE] to-[#FFFDF8] border-[#F7C6CC]'
          }`}
        >
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center justify-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 shadow-sm shrink-0 ${
                  passed
                    ? 'bg-gradient-to-br from-[#FFE37A] to-[#FF9F2E] border-[#FFF5C8]'
                    : 'bg-gradient-to-br from-[#FDA4AF] to-[#FB7185] border-[#FFE4E6]'
                }`}
              >
                <HandDrawnIcon name={passed ? 'trophy' : 'flame'} className="w-7 h-7" />
              </div>
              <div className="text-left">
                <h2 className="text-xl sm:text-2xl font-black tracking-wide text-[#3B2308] leading-tight">
                  {passed ? '太棒了！冒險挑戰過關！' : '差一點就過關囉！繼續加油！'}
                </h2>
                <p className="text-xs sm:text-sm font-black text-[#7E5520]">{title}</p>
              </div>
              <div className="hidden sm:block ml-1">
                <StarRatingRow stars={summary.earnedStars} size="md" />
              </div>
            </div>
            <div className="sm:hidden">
              <StarRatingRow stars={summary.earnedStars} size="md" />
            </div>

            {/* 雙通關條件狀態膠囊 */}
            {has3DLevelGame && (
              <div className="mt-1 flex flex-wrap justify-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 text-xs font-black ${
                    summary.accuracyPercent >= 60
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-700'
                  }`}
                >
                  <HandDrawnIcon name={summary.accuracyPercent >= 60 ? 'check' : 'xCircle'} className="w-3.5 h-3.5" />
                  <span>首次答對率 {summary.accuracyPercent}%（門檻 60%）</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 text-xs font-black ${
                    summary.missionCompleted
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-700'
                  }`}
                >
                  <HandDrawnIcon name={summary.missionCompleted ? 'check' : 'xCircle'} className="w-3.5 h-3.5" />
                  <span>
                    指定任務：{missionTitle}（{missionProgressText}）
                  </span>
                </span>
              </div>
            )}

            {summary.leveledUp && (
              <div className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] border border-[#FDE68A] text-white text-xs font-black shadow-sm">
                <HandDrawnIcon name="crown" className="w-3.5 h-3.5" />
                <span>恭喜升級！目前等級 Lv.{profileLevel}</span>
              </div>
            )}
          </div>
        </div>

        {/* 主內容雙欄精簡編排（卡片內容自然收合不撐開） */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-3.5">
          {!passed && (
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#7A4400] flex items-start gap-2">
              <HandDrawnIcon name="help" className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {summary.accuracyPercent < 60 && !summary.missionCompleted
                  ? '本次首次答對率未達 60% 且 3D 指定任務尚未全數完成；建議先複習錯題本，再回來挑戰一次！'
                  : summary.accuracyPercent < 60
                    ? '本次首次答對率未達 60% 門檻；錯題已自動收錄至錯題本，複習後再次挑戰就能順利摘星！'
                    : '答題表現很棒！下次記得同時完成 3D 場景中的全部指定任務，就能正式取得過關星等與獎勵！'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            {/* 左欄：學習成效紀錄 */}
            <div className="rounded-2xl bg-gradient-to-b from-[#F4FAFF] to-[#FFFFFF] border-2 border-[#93C5FD] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-black text-[#1E4D99]">
                <HandDrawnIcon name="book" className="w-4 h-4" />
                <span>學習成效紀錄（真正實力）</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white border border-sky-200 py-2 px-2.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500">首次答對率</div>
                  <div className="text-lg font-black text-[#1E3B78]">{summary.accuracyPercent}%</div>
                  <div className="text-[11px] font-bold text-sky-700">
                    {firstTryCorrectCount} / {totalCount} 題
                  </div>
                </div>
                <div className="rounded-xl bg-white border border-emerald-200 py-2 px-2.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500">最終掌握題數</div>
                  <div className="text-lg font-black text-emerald-700">
                    {finalMasteredCount} / {totalCount}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-600">完成學習確認</div>
                </div>
              </div>

              {wrongKnowledgeNames.length > 0 ? (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 space-y-1">
                  <div className="inline-flex items-center gap-1 text-xs font-black text-rose-700">
                    <HandDrawnIcon name="alert" className="w-3.5 h-3.5" />
                    <span>已收入錯題本的知識點</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {wrongKnowledgeNames.map((name) => (
                      <span
                        key={name}
                        className="px-2 py-0.5 rounded-full bg-white border border-rose-200 text-xs font-black text-rose-800"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 inline-flex items-center gap-2 text-xs font-black text-emerald-800 w-full">
                  <HandDrawnIcon name="sparkles" className="w-4 h-4 shrink-0" />
                  <span>太強了！所有知識點一次通關無錯題！</span>
                </div>
              )}
            </div>

            {/* 右欄：冒險表現與獎勵 */}
            <div className="rounded-2xl bg-gradient-to-b from-[#FFFBF0] to-[#FFFFFF] border-2 border-[#E8C57B] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-black text-[#8B5A1E]">
                <HandDrawnIcon name="gamepad" className="w-4 h-4" />
                <span>冒險表現與獎勵</span>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between rounded-xl bg-white border border-[#F0DCAD] px-3 py-1.5">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#6E4917]">
                    <HandDrawnIcon name="clock" className="w-4 h-4" />
                    <span>探索歷時</span>
                  </span>
                  <span className="font-black text-[#4B2C08]">{summary.studySeconds} 秒</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white border border-[#F0DCAD] px-3 py-1.5">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#6E4917]">
                    <HandDrawnIcon name="flag" className="w-4 h-4" />
                    <span>關卡收集</span>
                  </span>
                  <span className="font-black text-[#4B2C08]">{subjectProgressLabel}</span>
                </div>
                {activeActionItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {activeActionItems.map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-black text-[#7C4D10]"
                      >
                        <HandDrawnIcon name={item.icon} className="w-3 h-3" />
                        <span>
                          {item.label} {item.text}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 獲得獎勵三格卡片 */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#FFF6D6] border border-[#F2C96B] py-1.5 px-1 text-center">
                  <div className="flex justify-center">
                    <GlossyStarIcon className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-black text-[#6E4409]">+{summary.earnedStars}</div>
                  <div className="text-[10px] font-bold text-[#946422]">星星</div>
                </div>
                <div className="rounded-xl bg-[#FFF6D6] border border-[#F2C96B] py-1.5 px-1 text-center">
                  <div className="flex justify-center">
                    <GlossyCoinIcon className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-black text-[#6E4409]">+{summary.earnedCoins}</div>
                  <div className="text-[10px] font-bold text-[#946422]">金幣</div>
                </div>
                <div className="rounded-xl bg-[#EEF6FF] border border-[#93C5FD] py-1.5 px-1 text-center">
                  <div className="flex justify-center">
                    <HandDrawnIcon name="sparkles" className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-black text-[#1E4D99]">+{summary.earnedXp}</div>
                  <div className="text-[10px] font-bold text-[#3B6CB8]">經驗 XP</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-0.5">
            <button
              type="button"
              onClick={onExit}
              className="gold-cta px-7 py-2.5 rounded-full text-sm sm:text-base font-black text-[#4A2805] inline-flex items-center gap-2 cursor-pointer"
            >
              <HandDrawnIcon name="map" className="w-4 h-4" />
              <span>{passed ? '返回章節與世界地圖' : '返回章節地圖重新整備'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
