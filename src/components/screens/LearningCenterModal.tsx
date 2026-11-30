import React, { useState } from 'react';
import { Calendar, Flame, AlertTriangle, Play, CheckCircle2, ShieldAlert } from 'lucide-react';
import { SubjectId } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { WizardMascotBannerIllustration } from '../ui/MascotIllustrations';

// 學習中心與期末考衝刺排程（SRS 第 6、7 章：學習分析、弱點診斷、考前五階段、跨單元模擬考）
export const LearningCenterModal: React.FC = () => {
  const {
    save,
    subjects,
    subjectSummaries,
    kpStats,
    examCountdown,
    levelConfig,
    setModal,
    startMockExam,
    openChapterMap,
  } = useGame();

  const [mockFilter, setMockFilter] = useState<SubjectId | 'all'>('all');

  if (!save || !subjectSummaries || !examCountdown || !levelConfig) return null;

  const totalAnswered = save.answerRecords.length;
  const totalFirstCorrect = save.answerRecords.filter((r) => r.isCorrectFirstTry).length;
  const overallAcc = totalAnswered > 0 ? Math.round((totalFirstCorrect / totalAnswered) * 100) : 0;
  const studyMinutes = Math.round(save.profile.totalStudySeconds / 60);
  const weakPoints = kpStats.filter((k) => k.isWeak);

  return (
    <CartoonModal
      title="期末衝刺・學習分析中心"
      subtitle={`目標期末考日期：${save.settings.examDate}（可於設定中隨時調整）`}
      icon={<WizardMascotBannerIllustration className="w-12 h-12" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-5">
        {/* 頂部考前倒數與五階段進度導覽 */}
        <div className="rounded-3xl bg-gradient-to-r from-[#2D4D9E] to-[#4A76D6] text-white p-5 shadow-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-amber-400 text-[#4A2805] text-center shadow">
                <div className="text-sm font-black">距離目標期末考</div>
                <div className="text-2xl font-black leading-tight">{examCountdown.daysLeft} 天</div>
              </div>
              <div>
                <div className="text-xs font-black text-amber-200 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  目前推薦複習階段
                </div>
                <h3 className="text-lg md:text-xl font-black">{examCountdown.currentStage.name}</h3>
                <p className="text-xs font-bold text-blue-100 mt-0.5">{examCountdown.currentStage.tip}</p>
              </div>
            </div>

            <div className="flex gap-3 text-center">
              <div className="px-3 py-1.5 rounded-2xl bg-white/15">
                <div className="text-xs font-bold text-blue-100">累計作答</div>
                <div className="text-base font-black">{totalAnswered} 題</div>
              </div>
              <div className="px-3 py-1.5 rounded-2xl bg-white/15">
                <div className="text-xs font-bold text-blue-100">首次正確率</div>
                <div className="text-base font-black">{overallAcc}%</div>
              </div>
              <div className="px-3 py-1.5 rounded-2xl bg-white/15">
                <div className="text-xs font-bold text-blue-100">專注學習</div>
                <div className="text-base font-black">{studyMinutes} 分</div>
              </div>
            </div>
          </div>

          {/* 考前五階段條 */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
            {levelConfig.examStages.map((st) => {
              const active = st.stage === examCountdown.currentStage.stage;
              return (
                <div
                  key={st.stage}
                  className={`rounded-xl px-2.5 py-2 text-sm font-black border ${
                    active ? 'bg-amber-300 text-[#4A2805] border-white shadow' : 'bg-white/10 text-blue-100 border-white/20'
                  }`}
                >
                  {st.name}
                </div>
              );
            })}
          </div>
        </div>

        {/* 跨單元模擬考啟動器 */}
        <div className="rounded-3xl bg-[#FFFDF6] border-2 border-[#E5C17B] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-base font-black text-[#4B2C08]">
              <Flame className="w-5 h-5 text-orange-500" />
              <span>跨單元期末模擬考（自動優先抽入你的弱點知識點！）</span>
            </div>
            <p className="text-xs font-bold text-[#7E5A28] mt-0.5">
              每次隨機組卷 10 題，精準檢驗平時練習成果與考前衝刺狀態！
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={mockFilter}
              onChange={(e) => setMockFilter(e.target.value as SubjectId | 'all')}
              className="px-3 py-2 rounded-full bg-white border-2 border-[#DDB674] text-xs font-black text-[#4B2C08]"
            >
              <option value="all">五科綜合模擬考</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}全單元特訓
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                SoundService.playFanfare();
                startMockExam(mockFilter);
              }}
              className="gold-cta inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs md:text-sm font-black text-[#4A2805]"
            >
              <Play className="w-4 h-4 fill-current" />
              立即模擬測驗 (10 題)
            </button>
          </div>
        </div>

        {/* 五科進度與正確率總覽 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border-2 border-[#E4BE7E] p-4 space-y-3">
            <h4 className="text-sm font-black text-[#4B2C08]">📊 五大科目掌握度概覽</h4>
            <div className="space-y-2.5">
              {subjects.map((sub) => {
                const sum = subjectSummaries[sub.id];
                const pct = Math.round((sum.completedUnitsCount / Math.max(1, sum.totalUnitsCount)) * 100);
                return (
                  <div key={sub.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-black">
                      <button
                        onClick={() => openChapterMap(sub.id)}
                        className="hover:underline flex items-center gap-1.5 text-[#3D270C]"
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.themeColor }} />
                        {sub.name}（{sum.completedUnitsCount}/{sum.totalUnitsCount} 關）
                      </button>
                      <span className="text-[#78592A]">
                        答題 {sum.totalQuestionsAnswered} 題・正確率 {sum.firstTryAccuracy}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(4, pct)}%`, backgroundColor: sub.themeColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 個人弱點知識點分析 */}
          <div className="rounded-3xl bg-white border-2 border-[#E4BE7E] p-4 space-y-3">
            <h4 className="text-sm font-black text-[#4B2C08] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              系統弱點診斷與加強建議
            </h4>
            {weakPoints.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <div className="text-sm font-black text-emerald-800">目前沒有明顯紅燈弱點！</div>
                <p className="text-xs font-bold text-emerald-700">
                  繼續挑戰更多進階與挑戰題，系統會持續追蹤你的每一個知識點表現！
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto custom-scroll pr-1">
                {weakPoints.map((kp) => {
                  const sub = subjects.find((s) => s.id === kp.subjectId);
                  return (
                    <div
                      key={kp.knowledgePointId}
                      className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-black text-rose-800">
                          [{sub?.name}] {kp.knowledgePointName}
                        </span>
                        <div className="text-sm font-bold text-rose-600">
                          首次答對率：{kp.accuracyPercent}%（作答 {kp.totalAttempts} 次）
                        </div>
                      </div>
                      <button
                        onClick={() => openChapterMap(kp.subjectId)}
                        className="px-2.5 py-1 rounded-full bg-white border border-rose-300 text-rose-700 font-black shrink-0"
                      >
                        去複習
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 教材題庫審核狀態透明聲明（依 SRS 4.7 & 10.5） */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-2.5 flex items-start gap-2 text-sm font-bold text-slate-600">
          <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            教材與正確性紀錄說明：數學題庫均已通過程式公式與單位精度自動驗算（Verified）；國語、英文、社會、自然題目皆標有教材單元與知識點來源，部分課文詞句於正式發布前須依實際學校紙本課本人工複核確認（Pending）。
          </span>
        </div>
      </div>
    </CartoonModal>
  );
};
