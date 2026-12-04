import React from 'react';
import type { SubjectId } from '../../types/learniverse';
import type { EggyActionStats } from '../three/EggyInteractables3D';
import { StarRatingRow } from '../ui/CartoonPrimitives';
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
  missionEmoji: string;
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

export const QuizResultScreen: React.FC<QuizResultScreenProps> = ({
  title, subjectId, summary, passed, has3DLevelGame, missionEmoji, missionTitle,
  missionProgressText, profileLevel, firstTryCorrectCount, totalCount,
  finalMasteredCount, wrongKnowledgeNames, cluesCollectedCount, keysCollected,
  arenaConsensus, apparatusUnlocked, actionStats, onExit,
}) => {
  return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#55B3FA] to-[#BFE7FF] p-4 overflow-y-auto">
        <div className="w-full max-w-2xl modal-card rounded-[32px] p-5 md:p-7 space-y-5">
          <div className="text-center">
            <div className="inline-flex justify-center mb-2">
              <StarRatingRow stars={summary.earnedStars} size="lg" />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#4B2C08]">
              {passed ? '🎉 太棒了！冒險挑戰過關！' : '💪 繼續加油！已完成本次學習歷程'}
            </h2>
            <p className="text-xs md:text-sm font-bold text-[#8A5A20] mt-1">{title}</p>
            {has3DLevelGame && (
              <div className="mt-2 flex flex-wrap justify-center gap-2 text-xs md:text-sm font-black">
                <span
                  className={`px-3 py-1 rounded-full border ${
                    summary.accuracyPercent >= 60
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-rose-50 border-rose-300 text-rose-600'
                  }`}
                >
                  {summary.accuracyPercent >= 60 ? '✓' : '✗'} 首次答對率：{summary.accuracyPercent}%（門檻 60%）
                </span>
                <span
                  className={`px-3 py-1 rounded-full border ${
                    summary.missionCompleted
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-rose-50 border-rose-300 text-rose-600'
                  }`}
                >
                  {summary.missionCompleted ? '✓' : '✗'} 指定任務：{missionEmoji} {missionTitle}（{missionProgressText}）
                </span>
              </div>
            )}
            {summary.leveledUp && (
              <div className="mt-2 inline-block px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-black shadow animate-bounce">
                ✨ 恭喜升級！目前等級 Lv.{profileLevel}
              </div>
            )}
          </div>

          {/* 嚴格區分「學習成效資料」與「遊戲活動資料」（SRS 13.10） */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white border-2 border-[#7CC3FF] p-4 space-y-2">
              <div className="text-xs font-black text-[#1E569E] uppercase tracking-wide">
                📘 學習成效紀錄（真正實力）
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>首次答對率</span>
                <span className="font-black text-[#1E3B78]">{summary.accuracyPercent}% ({firstTryCorrectCount}/{totalCount})</span>
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>最終掌握題數</span>
                <span className="font-black text-emerald-700">{finalMasteredCount} / {totalCount} 題</span>
              </div>
              {wrongKnowledgeNames.length > 0 ? (
                <div className="text-xs font-bold text-rose-600 pt-1">
                  📝 已收入錯題本知識點：{wrongKnowledgeNames.join('、')}
                </div>
              ) : (
                <div className="text-xs font-bold text-emerald-600 pt-1">
                  🌟 太強了！所有知識點一次通關無錯題！
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#FFFDF4] border-2 border-[#E6C47E] p-4 space-y-2">
              <div className="text-xs font-black text-[#8B5A1E] uppercase tracking-wide">
                🎮 遊戲活動表現與冒險獎勵
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>探索歷時</span>
                <span className="font-black text-[#5C3A12]">{summary.studySeconds} 秒</span>
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>遊戲收集進度</span>
                <span className="font-black text-[#5C3A12]">
                  {subjectId === 'chinese' && `${cluesCollectedCount} 條案件線索`}
                  {subjectId === 'english' && `${keysCollected} 把尋寶金鑰`}
                  {subjectId === 'math' && `解鎖 ${finalMasteredCount} 道幾何閘門`}
                  {subjectId === 'social' && `社會共識 ${arenaConsensus}%`}
                  {subjectId === 'science' && `啟動 ${apparatusUnlocked} 組科學機關`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold">
                <span>街道機關動作戰績</span>
                <span className="font-black text-[#8A4E08]">
                  🪙 {actionStats.coins}/{actionStats.totalCoins}・📦 {actionStats.crates}/{actionStats.totalCrates}・🔘 {actionStats.switches}/{actionStats.totalSwitches}・⚽ {actionStats.goals}/{actionStats.totalGoals}
                </span>
              </div>
              <div className="flex items-center gap-4 pt-1 font-black text-sm text-[#6E4409]">
                <span className="inline-flex items-center gap-1">
                  <GlossyStarIcon className="w-4 h-4" />+{summary.earnedStars} 顆星
                </span>
                <span className="inline-flex items-center gap-1">
                  <GlossyCoinIcon className="w-4 h-4" />+{summary.earnedCoins} 金幣
                </span>
                <span>✨ +{summary.earnedXp} XP</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={onExit}
              className="gold-cta px-7 py-3 rounded-full text-base font-black text-[#4A2805]"
            >
              返回章節與世界地圖
            </button>
          </div>
        </div>
      </div>
    );;
};
