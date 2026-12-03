import React from 'react';
import { ArrowLeft, Crown, Gift, Lock, AlertTriangle, Play, Sparkles } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { resolveEggyStageConfig } from '../../data/eggyStageMatrix';
import { StarRatingRow } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon, SubjectBadgeIcon } from '../ui/MascotIllustrations';

// 科目章節關卡地圖畫面（顯示單元解鎖條件、完成進度、星星、寶箱、弱點標記與魔王關）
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

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto custom-scroll bg-gradient-to-b from-[#6CC4FF] via-[#A9DEFF] to-[#E8F8FF] p-4 md:p-7">
      <div className="max-w-5xl mx-auto space-y-5 pb-12">
        {/* 頂部返回與科目資訊條 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('subjectWorld');
              }}
              className="cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-black text-[#4B2C08]"
            >
              <ArrowLeft className="w-4 h-4" />
              回 {subject.worldName}
            </button>
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('lobby');
              }}
              className="navy-pill px-4 py-2 rounded-full text-xs md:text-sm font-black text-white"
            >
              回 3D 主大廳
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="navy-pill flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white font-black text-sm">
              <GlossyStarIcon className="w-5 h-5" />
              <span>{save.profile.stars}</span>
            </div>
            <div className="navy-pill flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white font-black text-sm">
              <GlossyCoinIcon className="w-5 h-5" />
              <span>{save.profile.coins.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* 科目標題卡片 */}
        <div
          className="modal-card rounded-[30px] p-5 md:p-6 flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor: subject.accentColor }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${subject.accentColor}40` }}
            >
              <SubjectBadgeIcon subjectId={subject.id} className="w-12 h-12" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-[#4B2C08]">
                  {subject.name}・章節冒險地圖
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#3A569E] text-white text-xs font-black">
                  {subject.textbook}六年級
                </span>
              </div>
              <p className="text-xs md:text-sm font-bold text-[#7A5622] mt-1">
                代表遊戲模式：<span className="font-black text-[#4B2C08]">{subject.gameModeName}</span> — {subject.gameModeDescription}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-[#8A5E24]">總共有 {units.length} 個單元 × 20 題</div>
            <div className="text-sm font-bold text-[#8A6D40]">完成答題與任務後，下一關需本科目前面關卡累積達標星星才解鎖。</div>
          </div>
        </div>

        {/* 單元節點冒險路線 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {units.map((u, idx) => {
            const rec = save.progress[u.id];
            const previousUnits = units.slice(0, idx);
            const previousStars = previousUnits.reduce((sum, previousUnit) => sum + (save.progress[previousUnit.id]?.bestStars || 0), 0);
            const requiredStars = idx * 2;
            const previousUnitsCompleted = previousUnits.every((previousUnit) => (save.progress[previousUnit.id]?.completedDifficulties.length || 0) > 0);
            const starGatePassed = idx === 0 || (previousUnitsCompleted && previousStars >= requiredStars);
            const isUnlocked = idx === 0 || unlockPreview || Boolean(rec?.unlocked) || starGatePassed;
            const completedCount = rec?.completedDifficulties.length || 0;
            const stars = rec?.bestStars || 0;
            const hasWeakKp = u.knowledgePoints.some((kp) =>
              kpStats.some((st) => st.knowledgePointId === kp.id && st.isWeak)
            );
            const canClaimChest = completedCount > 0 && !rec?.chestClaimed;

            return (
              <div
                key={u.id}
                className={`relative rounded-[28px] border-3 p-5 md:p-6 transition space-y-2.5 ${
                  isUnlocked
                    ? 'bg-[#FFFDF8] border-[#E0BB7B] shadow-[0_6px_0_#C99A4E]'
                    : 'bg-slate-100/90 border-slate-300 opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-base shadow"
                      style={{ backgroundColor: isUnlocked ? subject.themeColor : '#94A3B8' }}
                    >
                      {u.order}
                    </span>
                    <div>
                      <h3 className="text-base md:text-lg font-black text-[#4B2C08]">{u.title}</h3>
                      <p className="text-xs font-bold text-[#8A6530]">{u.subtitle}</p>
                      <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-xs font-black text-sky-900">
                        🎪 主題場景：{resolveEggyStageConfig(selectedSubjectId, u.order, 'basic').stageName}
                      </span>
                    </div>
                  </div>
                  <StarRatingRow stars={stars} size="md" />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {u.knowledgePoints.map((kp) => (
                    <span
                      key={kp.id}
                      className="px-2 py-0.5 rounded-full text-sm font-bold bg-[#FFF3D8] border border-[#E7C98E] text-[#6E4917]"
                    >
                      {kp.name}
                    </span>
                  ))}
                  {hasWeakKp && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-sm font-black bg-rose-100 text-rose-700 border border-rose-300">
                      <AlertTriangle className="w-3 h-3" />
                      弱點建議複習
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black text-[#78592A]">
                    {isUnlocked ? (
                      <span>
                        進度：{completedCount}/3 難度完成 {rec?.bestAccuracy ? `・最高正確率 ${rec.bestAccuracy}%` : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        {previousUnitsCompleted
                          ? `還需本科目前面關卡累積 ${Math.max(0, requiredStars - previousStars)} 顆星星（門檻 ${requiredStars} 顆）`
                          : `先通過第 ${idx} 關，再累積達到 ${requiredStars} 顆星星`}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canClaimChest && (
                      <button
                        onClick={() => claimUnitChest(u.id)}
                        className="candy-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-b from-[#FFE66D] to-[#FFAE19] border-2 border-white text-xs font-black text-[#5C3100] shadow animate-bounce"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        開啟寶箱
                      </button>
                    )}
                    {rec?.chestClaimed && (
                      <span className="text-sm font-black text-emerald-600">🎁 寶箱已領</span>
                    )}

                    <button
                      disabled={!isUnlocked}
                      onClick={() => {
                        SoundService.playClick();
                        setSelectedUnit(u);
                        setModal('levelIntro');
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black transition ${
                        isUnlocked
                          ? 'gold-cta text-[#4A2805] cursor-pointer'
                          : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {isUnlocked ? '選擇難度出發' : '未解鎖'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 科目壓軸：魔王關卡挑戰卡片 */}
        <div className="rounded-[30px] bg-gradient-to-r from-[#3D2E7C] via-[#593FA8] to-[#7D47B8] border-4 border-[#FFE082] p-5 md:p-6 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FFE082]/20 border-2 border-[#FFE082] flex items-center justify-center shrink-0">
              <Crown className="w-9 h-9 text-[#FFD645]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#4A2805] text-sm font-black mb-1">
                <Sparkles className="w-3 h-3" />
                BOSS 綜合試煉
              </div>
              <h3 className="text-xl md:text-2xl font-black">{subject.name}魔王關・跨單元總決戰</h3>
              <p className="text-xs md:text-sm font-bold text-purple-100 mt-0.5">
                精選 6 道跨單元高階綜合題！挑戰成功可獲得大量金幣與 {subject.name}專屬榮耀獎盃！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              SoundService.playClick();
              startBossQuiz(subject.id);
            }}
            className="gold-cta px-6 py-3 rounded-full text-base font-black text-[#4A2805] cursor-pointer shrink-0"
          >
            ⚔️ 挑戰魔王關
          </button>
        </div>
      </div>
    </div>
  );
};
