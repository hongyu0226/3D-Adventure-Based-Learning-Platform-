import React from 'react';
import { DifficultyLevel } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { resolveEggyStageConfig, resolveStageMission } from '../../data/eggyStageMatrix';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 關卡簡介與難度選擇彈窗（五科共用：精簡清爽任務簡報＋四難度主題卡片，移除冗長鍵盤教學）
export const LevelIntroModal: React.FC = () => {
  const { selectedUnit, subjects, save, setModal, startUnitQuiz } = useGame();

  if (!selectedUnit || !save) return null;
  const subject = subjects.find((s) => s.id === selectedUnit.subjectId);
  const progress = save.progress[selectedUnit.id];
  const stageMission = resolveStageMission(selectedUnit.subjectId, selectedUnit.order);
  const baseStageName = resolveEggyStageConfig(selectedUnit.subjectId, selectedUnit.order, 'basic').stageName;

  const difficulties: Array<{
    mode: DifficultyLevel | 'full';
    title: string;
    stars: string;
    count: string;
    desc: string;
    barColor: string;
    badgeColor: string;
  }> = [
    {
      mode: 'basic',
      title: '基礎關卡',
      stars: '★',
      count: '6 題',
      desc: '核心觀念熱身，輕鬆上手。',
      barColor: '#4ADE80',
      badgeColor: 'from-[#6CE08A] to-[#3FB862]',
    },
    {
      mode: 'intermediate',
      title: '進階關卡',
      stars: '★★',
      count: '8 題',
      desc: '觀念應用、重組與圖表判讀。',
      barColor: '#60A5FA',
      badgeColor: 'from-[#64B5FF] to-[#347CE0]',
    },
    {
      mode: 'challenge',
      title: '挑戰關卡',
      stars: '★★★',
      count: '6 題',
      desc: '段考綜合推論，激發高階思考！',
      barColor: '#FB923C',
      badgeColor: 'from-[#FFB24D] to-[#E67317]',
    },
    {
      mode: 'full',
      title: '全單元連戰',
      stars: '✦',
      count: '20 題',
      desc: '基礎＋進階＋挑戰一次完整通關！',
      barColor: '#A855F7',
      badgeColor: 'from-[#B582FF] to-[#7B4CE0]',
    },
  ];

  const handleLaunch = async (mode: DifficultyLevel | 'full') => {
    SoundService.playFanfare();
    await startUnitQuiz(selectedUnit.subjectId, selectedUnit, mode);
  };

  return (
    <CartoonModal
      title={selectedUnit.title}
      subtitle={`${subject?.name || ''}・${selectedUnit.textbookLesson}`}
      icon={subject && <SubjectBadgeIcon subjectId={subject.id} className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* 精簡任務簡報卡片（依五科自動搭配專屬色調） */}
        <div
          className="rounded-3xl bg-white border-2 p-4 space-y-3 shadow-sm"
          style={{ borderColor: subject?.accentColor || '#E7C98E' }}
        >
          {/* 頂部資訊膠囊列：模式 / 場景 / 時間 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black text-white shadow-sm"
                style={{ backgroundColor: subject?.themeColor || '#4B8BFF' }}
              >
                <HandDrawnIcon name="gamepad" className="w-4 h-4" />
                {subject?.gameModeName}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-black text-sky-900">
                <HandDrawnIcon name="compass" className="w-3.5 h-3.5" />
                {baseStageName}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-black text-[#8A6530] whitespace-nowrap">
              <HandDrawnIcon name="clock" className="w-4 h-4" />
              約 {selectedUnit.estimatedMinutes} 分鐘
            </span>
          </div>

          {/* 簡潔任務引言 */}
          <p className="text-sm font-bold text-[#5C3D16] leading-relaxed">{selectedUnit.storyIntro}</p>

          {/* 知識點重點標籤 */}
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedUnit.knowledgePoints.map((kp) => (
              <span
                key={kp.id}
                className="px-2.5 py-0.5 rounded-full bg-[#FFF4D6] border border-[#EBD29B] text-xs font-black text-[#6B4616]"
              >
                {kp.name}
              </span>
            ))}
          </div>

          {/* 單行精簡通關條件條 */}
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 flex flex-wrap items-center gap-2 text-xs font-black text-emerald-900">
            <HandDrawnIcon name="shield" className="w-4 h-4 shrink-0" />
            <span>
              通關條件：首次答對率 ≥ 60% ＋ 完成目標「
              <span className="text-[#9A540C]">{stageMission.title}</span>」
            </span>
          </div>
        </div>

        {/* 難度選擇網格（乾淨 2×2 卡片，絕無重複場景與過多雜訊） */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-[#5C3A12] flex items-center gap-1.5 px-1">
            <HandDrawnIcon name="sparkles" className="w-4 h-4" />
            選擇挑戰難度
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {difficulties.map((d) => {
              const isCompleted =
                d.mode !== 'full' && progress?.completedDifficulties.includes(d.mode as DifficultyLevel);
              const eggyCfg = resolveEggyStageConfig(selectedUnit.subjectId, selectedUnit.order, d.mode);

              return (
                <button
                  key={d.mode}
                  onClick={() => handleLaunch(d.mode)}
                  className="candy-btn relative overflow-hidden text-left rounded-2xl bg-white border-2 border-[#E3BE7B] hover:border-[#E59315] p-4 shadow-sm flex flex-col justify-between gap-3 cursor-pointer"
                >
                  {/* 頂部難度識別色條 */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1.5"
                    style={{ backgroundColor: d.barColor }}
                  />

                  <div className="space-y-2 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-black text-white bg-gradient-to-b ${d.badgeColor} shadow-sm whitespace-nowrap`}
                      >
                        {d.stars} {d.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF5DA] text-xs font-black text-[#7C5012] whitespace-nowrap">
                        {d.count}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#8A4E08]">
                      <HandDrawnIcon name="sparkles" className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{eggyCfg.mechanicLabel}</span>
                    </div>

                    <p className="text-xs font-bold text-[#6E5025] leading-relaxed">{d.desc}</p>
                  </div>

                  <div className="pt-2 border-t border-[#F4E7CC] flex items-center justify-between text-xs font-black">
                    {isCompleted ? (
                      <span className="text-emerald-700 inline-flex items-center gap-1 whitespace-nowrap">
                        <HandDrawnIcon name="check" className="w-4 h-4" />
                        已通關
                      </span>
                    ) : (
                      <span className="text-[#9E7842] whitespace-nowrap">尚未通關</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[#C76E08] whitespace-nowrap">
                      <HandDrawnIcon name="play" className="w-3.5 h-3.5" />
                      出發挑戰
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </CartoonModal>
  );
};
