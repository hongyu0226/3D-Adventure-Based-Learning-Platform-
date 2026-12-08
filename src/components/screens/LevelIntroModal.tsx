import React from 'react';
import { BookOpen, Clock, Layers, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { DifficultyLevel } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { resolveEggyStageConfig, resolveStageMission } from '../../data/eggyStageMatrix';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { useInputDevice } from '../../hooks/useInputDevice';

// 關卡簡介與難度選擇彈窗（支援基礎 6題 / 進階 8題 / 挑戰 6題 / 全單元 20題）
export const LevelIntroModal: React.FC = () => {
  const { selectedUnit, subjects, save, setModal, startUnitQuiz } = useGame();
  const { isTouch } = useInputDevice();

  if (!selectedUnit || !save) return null;
  const subject = subjects.find((s) => s.id === selectedUnit.subjectId);
  const progress = save.progress[selectedUnit.id];
  const stageMission = resolveStageMission(selectedUnit.subjectId, selectedUnit.order);

  const difficulties: Array<{
    mode: DifficultyLevel | 'full';
    title: string;
    stars: string;
    count: string;
    desc: string;
    badgeColor: string;
  }> = [
    {
      mode: 'basic',
      title: '基礎關卡',
      stars: '★',
      count: '6 題 (30%)',
      desc: '認得、記得與理解核心觀念，適合剛起步熱身。',
      badgeColor: 'from-[#6CE08A] to-[#3FB862]',
    },
    {
      mode: 'intermediate',
      title: '進階關卡',
      stars: '★★',
      count: '8 題 (40%)',
      desc: '觀念應用、公式代入、拼字重組與圖表判讀。',
      badgeColor: 'from-[#64B5FF] to-[#347CE0]',
    },
    {
      mode: 'challenge',
      title: '挑戰關卡',
      stars: '★★★',
      count: '6 題 (30%)',
      desc: '模擬學校段考與綜合推論題型，激發高階思考！',
      badgeColor: 'from-[#FFB24D] to-[#E67317]',
    },
    {
      mode: 'full',
      title: '全單元 20 題連戰',
      stars: '🏆',
      count: '完整 20 題',
      desc: '依 6 基礎 + 8 進階 + 6 挑戰一次完整通關本單元！',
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
      subtitle={`${subject?.name || ''}（${selectedUnit.textbookLesson}）`}
      icon={subject && <SubjectBadgeIcon subjectId={subject.id} className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* 情境任務介紹 */}
        <div className="rounded-2xl bg-white border-2 border-[#E7C98E] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#4B2C08]">
              <BookOpen className="w-4 h-4 text-[#D9880C]" />
              冒險任務：{subject?.gameModeName}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-[#7E5A28]">
              <Clock className="w-3.5 h-3.5" />
              建議時間約 {selectedUnit.estimatedMinutes} 分鐘
            </span>
          </div>
          <p className="text-sm font-bold text-[#6A4A20] leading-relaxed">{selectedUnit.storyIntro}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-sm font-black text-[#8B6229] inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              本關知識點：
            </span>
            {selectedUnit.knowledgePoints.map((kp) => (
              <span key={kp.id} className="px-2 py-0.5 rounded-full bg-[#FFF3D1] text-sm font-black text-[#5C3A0F]">
                {kp.name}
              </span>
            ))}
          </div>
          <div className="pt-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-start gap-2 text-xs md:text-sm font-bold text-emerald-800 leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>
              雙重通關條件：① 首次答對率達 60% 以上 ＋ ② 完成整張 3D 地圖的全部目標「
              <span className="font-black text-[#8A4E08]">
                {stageMission.emoji} {stageMission.title}
              </span>
              」（{stageMission.howTo}）
            </span>
          </div>
        </div>

        {/* 依目前裝置顯示實際可用的操作方式 */}
        <div className="rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 to-indigo-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-black text-[#244477]">
            <span className="text-lg">{isTouch ? '📱' : '⌨️'}</span>
            <span>遊玩方式・{isTouch ? '觸控裝置' : '鍵盤／滑鼠'}</span>
          </div>
          {isTouch ? (
            <>
              <p className="text-sm font-bold leading-relaxed text-[#31517D]">使用畫面左下角的虛擬搖桿移動角色，右下角會顯示本關可用的動作按鈕；靠近關卡目標後點擊「進入謎題」即可開始作答，不需要按 E。單指拖曳場景可調整觀察視角，雙指手勢不會縮放鏡頭。</p>
              <div className="flex flex-wrap gap-2 text-xs font-black text-[#244477]">
                {['🕹️ 虛擬搖桿：移動', '⬆️ 二段跳', '🔥 滾動衝刺', '🫧 泡泡護盾', '✋ 進入謎題'].map((item) => <span key={item} className="rounded-full bg-white border border-sky-200 px-2.5 py-1">{item}</span>)}
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-bold leading-relaxed text-[#31517D]">使用 WASD 或方向鍵移動角色，按住滑鼠左鍵拖曳可旋轉視角；使用下列快捷鍵施展動作，靠近關卡目標後按 E 或點擊「進入謎題」。</p>
              <div className="flex flex-wrap gap-2 text-xs font-black text-[#244477]">
                {['WASD／方向鍵：移動', 'Space：二段跳', 'Shift：滾動衝刺', 'F：泡泡護盾', 'E：進入謎題', '滑鼠拖曳：旋轉視角'].map((item) => <span key={item} className="rounded-full bg-white border border-sky-200 px-2.5 py-1">{item}</span>)}
              </div>
            </>
          )}
          <p className="text-xs font-bold text-[#54709A]">提示：進入關卡後，畫面會依此裝置顯示對應的操作按鈕或鍵盤快捷鍵。</p>
        </div>

        {/* 難度選擇網格 */}
        <div>
          <h3 className="text-sm font-black text-[#5C3A12] mb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#E08E16]" />
            選擇這次要挑戰的難度：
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
                  className="candy-btn text-left rounded-2xl bg-white border-2 border-[#E3BE7B] hover:border-[#E59315] p-3.5 shadow-sm flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black text-white bg-gradient-to-b ${d.badgeColor}`}
                      >
                        {d.stars} {d.title}
                      </span>
                      <span className="text-xs font-black text-[#825921]">{d.count}</span>
                    </div>
                    <div className="mt-2 text-xs font-black text-[#76512A]">本關場景：{eggyCfg.stageName}</div>
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-xs font-black text-[#8A4E08]">
                      <span>{eggyCfg.mechanicEmoji}</span>
                      <span>實際玩法：{eggyCfg.mechanicLabel}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-[#6E5025] leading-relaxed">{eggyCfg.gameplayTip}</p>
                    <p className="mt-1 text-[11px] font-semibold text-[#8A7558] leading-relaxed">{d.desc}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs font-black">
                    {isCompleted ? (
                      <span className="text-emerald-600 inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-current" /> 已完成過關
                      </span>
                    ) : (
                      <span className="text-[#9E7842]">尚未通關</span>
                    )}
                    <span className="text-[#C76E08]">點擊進入挑戰 →</span>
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
