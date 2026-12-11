import React from 'react';
import { SubjectId } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { resolveEggyStageConfig } from '../../data/eggyStageMatrix';
import { StarRatingRow } from '../ui/CartoonPrimitives';
import { GlossyStarIcon, SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { ResourceBadges } from '../ui/ResourceBadges';

/** 五大科目專屬章節地圖天空漸層背景 */
const SUBJECT_BG_GRADIENTS: Record<SubjectId, string> = {
  chinese: 'from-[#F9B7CD] via-[#FDE2EC] to-[#FFF7FA]',
  english: 'from-[#6CC4FF] via-[#B4E3FF] to-[#EEF9FF]',
  math: 'from-[#A5B4FC] via-[#DDD6FE] to-[#F5F3FF]',
  social: 'from-[#7BDCA8] via-[#C6F4D8] to-[#F0FDF4]',
  science: 'from-[#67D5EB] via-[#C1F1FA] to-[#ECFEFF]',
};

// 科目章節關卡地圖畫面（五科共用：精簡清爽卡片排版、視覺化進度與專屬主題配色）
export const ChapterMapScreen: React.FC = () => {
  const {
    subjects,
    allUnits,
    save,
    kpStats,
    selectedSubjectId,
    setSelectedUnit,
    setModal,
    setScreen,
    claimUnitChest,
    startBossQuiz,
  } = useGame();

  const subject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const units = allUnits[selectedSubjectId] || [];

  if (!save || !subject) return null;

  const unlockPreview = save.settings.unlockAllPreview;
  const totalEarnedStars = units.reduce((sum, u) => sum + (save.progress[u.id]?.bestStars || 0), 0);
  const maxStars = units.length * 3;
  const clearedUnits = units.filter((u) => (save.progress[u.id]?.completedDifficulties.length || 0) > 0).length;
  const progressPct = units.length > 0 ? Math.round((clearedUnits / units.length) * 100) : 0;

  return (
    <div
      className={`fixed inset-0 z-10 overflow-y-auto custom-scroll bg-gradient-to-b ${SUBJECT_BG_GRADIENTS[subject.id]} p-4 md:p-7`}
    >
      <div className="max-w-5xl mx-auto space-y-5 pb-12">
        {/* 頂部返回與星幣資源列 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('subjectWorld');
              }}
              className="cream-pill inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-sm font-black text-[#4B2C08] cursor-pointer"
            >
              <HandDrawnIcon name="arrowLeft" className="w-4 h-4" />
              回 {subject.worldName}
            </button>
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('lobby');
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-[2.5px] border-transparent px-4 py-2 text-xs md:text-sm font-black text-white shadow-[0_5px_15px_rgba(16,28,68,0.34)] transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 cursor-pointer"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, #27448A 0%, #1B3068 62%, #152554 100%), linear-gradient(135deg, #BAE6FD 0%, #FFE680 55%, #7DD3FC 100%)',
                backgroundOrigin: 'border-box',
                backgroundClip: 'padding-box, border-box',
              }}
            >
              <HandDrawnIcon name="home" className="w-4 h-4" />
              <span>回主大廳</span>
            </button>
          </div>

          <ResourceBadges stars={save.profile.stars} coins={save.profile.coins} size="sm" />
        </div>

        {/* 精簡俐落的科目橫幅（重點一目了然，無雜亂長段落） */}
        <div
          className="modal-card relative overflow-hidden rounded-[28px] p-4 md:p-5 flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor: subject.accentColor }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner border border-white/80"
              style={{ backgroundColor: `${subject.accentColor}36` }}
            >
              <SubjectBadgeIcon subjectId={subject.id} className="w-11 h-11 md:w-12 md:h-12" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black text-[#4B2C08] tracking-wide">
                  {subject.name}・章節冒險
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#3A569E] text-white text-xs font-black whitespace-nowrap">
                  {subject.textbook}六年級
                </span>
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs md:text-sm font-black text-[#7A5622]">
                <HandDrawnIcon name="gamepad" className="w-4 h-4 shrink-0" />
                <span>{subject.gameModeName}</span>
                <span className="opacity-45">・</span>
                <span className="text-[#8A6D40]">共 {units.length} 關</span>
              </div>
            </div>
          </div>

          {/* 右側視覺化通關進度條 */}
          <div className="min-w-[190px] rounded-2xl bg-[#FFF7E4] border border-[#EAD09B] px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs font-black text-[#5C3A12]">
              <span>通關 {clearedUnits}/{units.length} 關</span>
              <span className="inline-flex items-center gap-1 text-[#A16207]">
                <GlossyStarIcon className="w-4 h-4" />
                {totalEarnedStars}/{maxStars}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE0C4]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%`, backgroundColor: subject.themeColor }}
              />
            </div>
          </div>
        </div>

        {/* 單元關卡卡片網格（精簡清爽三層結構：標題星等 / 場景精要 / 進度與出發鈕） */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {units.map((u, idx) => {
            const rec = save.progress[u.id];
            const previousUnits = units.slice(0, idx);
            const previousStars = previousUnits.reduce(
              (sum, previousUnit) => sum + (save.progress[previousUnit.id]?.bestStars || 0),
              0
            );
            const requiredStars = idx * 2;
            const previousUnitsCompleted = previousUnits.every(
              (previousUnit) => (save.progress[previousUnit.id]?.completedDifficulties.length || 0) > 0
            );
            const starGatePassed = idx === 0 || (previousUnitsCompleted && previousStars >= requiredStars);
            const isUnlocked = idx === 0 || unlockPreview || Boolean(rec?.unlocked) || starGatePassed;
            const completedCount = rec?.completedDifficulties.length || 0;
            const stars = rec?.bestStars || 0;
            const hasWeakKp = u.knowledgePoints.some((kp) =>
              kpStats.some((st) => st.knowledgePointId === kp.id && st.isWeak)
            );
            const canClaimChest = completedCount > 0 && !rec?.chestClaimed;
            const stageName = resolveEggyStageConfig(selectedSubjectId, u.order, 'basic').stageName;

            return (
              <div
                key={u.id}
                className={`relative overflow-hidden rounded-[24px] border-2 p-4 md:p-5 flex flex-col justify-between gap-3 transition ${isUnlocked
                    ? 'bg-[#FFFDF8] border-[#E0BB7B] shadow-[0_5px_0_#CFA259] hover:-translate-y-0.5'
                    : 'bg-white/70 border-slate-300 opacity-80'
                  }`}
              >
                {/* 頂部細緻科目主題色帶 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1.5"
                  style={{ backgroundColor: isUnlocked ? subject.themeColor : '#CBD5E1' }}
                />

                {/* 第一層：關卡序號＋主標題＋星等 */}
                <div className="flex items-start justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-base shadow shrink-0"
                      style={{ backgroundColor: isUnlocked ? subject.themeColor : '#94A3B8' }}
                    >
                      {String(u.order).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base md:text-lg font-black text-[#4B2C08] whitespace-pre-line break-words leading-snug">
                        {u.title.replace(/([－—])/g, '$1\n')}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#2B5D9E]">
                          <HandDrawnIcon name="compass" className="w-3.5 h-3.5 shrink-0" />
                          <span className="break-words">{stageName}</span>
                        </span>
                        {hasWeakKp && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-black whitespace-nowrap">
                            <HandDrawnIcon name="alert" className="w-3 h-3" />
                            弱點
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <StarRatingRow stars={stars} size="sm" />
                  </div>
                </div>

                {/* 第二層：完整副標（長文字自動換行不截斷） */}
                <p className="text-xs font-bold text-[#8A6530] break-words leading-relaxed">{u.subtitle}</p>

                {/* 第三層：視覺化難度進度＋寶箱與出發按鈕 */}
                <div className="pt-2.5 border-t border-[#F3E5C8] flex flex-wrap items-center justify-between gap-2">
                  {isUnlocked ? (
                    <div className="flex items-center gap-2 text-xs font-black text-[#78592A]">
                      {/* 三段難度完成燈號 */}
                      <div className="flex items-center gap-1" title={`已完成 ${completedCount}/3 難度`}>
                        {[0, 1, 2].map((seg) => (
                          <span
                            key={seg}
                            className="h-2 w-5 rounded-full"
                            style={{
                              backgroundColor: seg < completedCount ? subject.themeColor : '#E8DCC6',
                            }}
                          />
                        ))}
                      </div>
                      <span className="whitespace-nowrap">{completedCount}/3</span>
                      {rec?.bestAccuracy ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF2CE] text-[#7A4E10] text-[11px] whitespace-nowrap">
                          {rec.bestAccuracy}%
                        </span>
                      ) : null}
                      {rec?.chestClaimed && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-700 text-[11px] whitespace-nowrap">
                          <HandDrawnIcon name="check" className="w-3.5 h-3.5" />
                          已領寶箱
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-slate-500">
                      <HandDrawnIcon name="lock" className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {previousUnitsCompleted
                          ? `還需累積 ${Math.max(0, requiredStars - previousStars)} 顆星`
                          : `通關第 ${idx} 關＋${requiredStars} 顆星解鎖`}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 ml-auto shrink-0">
                    {canClaimChest && (
                      <button
                        onClick={() => claimUnitChest(u.id)}
                        className="candy-btn inline-flex items-center gap-1 whitespace-nowrap px-3 py-1.5 rounded-full bg-gradient-to-b from-[#FFE66D] to-[#FFAE19] border-2 border-white text-xs font-black text-[#5C3100] shadow animate-bounce cursor-pointer"
                      >
                        <HandDrawnIcon name="gift" className="w-3.5 h-3.5" />
                        開寶箱
                      </button>
                    )}

                    <button
                      disabled={!isUnlocked}
                      onClick={() => {
                        SoundService.playClick();
                        setSelectedUnit(u);
                        setModal('levelIntro');
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-black transition ${isUnlocked
                          ? 'gold-cta text-[#4A2805] cursor-pointer'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                    >
                      <HandDrawnIcon name={isUnlocked ? 'play' : 'lock'} className="w-3.5 h-3.5" />
                      {isUnlocked ? '出發挑戰' : '未解鎖'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 科目壓軸：魔王關卡挑戰卡片 */}
        <div className="rounded-[26px] bg-gradient-to-r from-[#3A2B78] via-[#563CA3] to-[#7745B5] border-[3px] border-[#FFE082] p-4 md:p-5 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#FFE082]/20 border-2 border-[#FFE082] flex items-center justify-center shrink-0">
              <HandDrawnIcon name="crown" className="w-9 h-9" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#4A2805] text-xs font-black mb-1">
                <HandDrawnIcon name="sparkles" className="w-3.5 h-3.5" />
                BOSS 總決戰
              </div>
              <h3 className="text-lg md:text-xl font-black truncate">{subject.name}魔王關・跨單元綜合試煉</h3>
              <p className="text-xs font-bold text-purple-100 mt-0.5">
                6 道高階綜合題，過關解鎖大量金幣與{subject.name}榮耀獎盃！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              SoundService.playClick();
              startBossQuiz(subject.id);
            }}
            className="gold-cta inline-flex items-center gap-1.5 whitespace-nowrap px-5 py-2.5 rounded-full text-sm md:text-base font-black text-[#4A2805] cursor-pointer shrink-0"
          >
            <HandDrawnIcon name="flame" className="w-5 h-5" />
            挑戰魔王關
          </button>
        </div>
      </div>
    </div>
  );
};
