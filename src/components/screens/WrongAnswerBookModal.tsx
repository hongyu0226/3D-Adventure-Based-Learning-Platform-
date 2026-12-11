import React, { useState } from 'react';
import { BookMarked, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { QuestionItem, SubjectId, WrongAnswerEntry } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { QuestionRepository } from '../../services/QuestionRepository';
import { evaluateQuestionAnswer, formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { MenuPillIcon } from '../ui/MascotIllustrations';
import { VisualDiagramCard } from '../ui/Diagrams';
import { MathScratchpad } from '../ui/MathScratchpad';

// 錯題本畫面（記錄一/二作答、提示、解說、複習狀態，並支援當場重練此題）
export const WrongAnswerBookModal: React.FC = () => {
  const { save, subjects, setModal, markWrongAnswerReviewed } = useGame();
  const [filterSub, setFilterSub] = useState<SubjectId | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'mastered'>('all');

  const [practicingEntry, setPracticingEntry] = useState<WrongAnswerEntry | null>(null);
  const [loadedQ, setLoadedQ] = useState<QuestionItem | null>(null);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [orderedSelection, setOrderedSelection] = useState<string[]>([]);
  const [textInput, setTextInput] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!save) return null;

  const entries = Object.values(save.wrongAnswers)
    .filter((e) => (filterSub === 'all' ? true : e.subjectId === filterSub))
    .filter((e) =>
      filterStatus === 'all' ? true : filterStatus === 'mastered' ? e.reviewStatus === 'mastered' : e.reviewStatus !== 'mastered'
    )
    .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));

  const openPractice = async (entry: WrongAnswerEntry) => {
    SoundService.playClick();
    setPracticingEntry(entry);
    setSelectedOpt('');
    setOrderedSelection([]);
    setTextInput('');
    setPracticeFeedback(null);
    const q = await QuestionRepository.findQuestionById(entry.subjectId, entry.unitId, entry.questionId);
    setLoadedQ(q);
  };

  const submitRetry = () => {
    if (!loadedQ || !practicingEntry) return;
    const val: string | string[] = loadedQ.type === 'fillBlank' || loadedQ.type === 'spelling'
      ? textInput
      : loadedQ.type === 'ordering' ? orderedSelection : selectedOpt;
    if (Array.isArray(val) ? val.length !== loadedQ.options.length : !val.trim()) return;
    const { isCorrect } = evaluateQuestionAnswer(loadedQ, val);
    if (isCorrect) {
      SoundService.playCorrect();
      markWrongAnswerReviewed(loadedQ.id, true);
      setPracticeFeedback({ ok: true, msg: '太棒了！完全答對，已標記為「已掌握」！' });
    } else {
      SoundService.playWrong();
      markWrongAnswerReviewed(loadedQ.id, false);
      setPracticeFeedback({
        ok: false,
        msg: `還沒對喔！正確答案是「${formatCorrectAnswerText(loadedQ)}」，看下方步驟再讀一次吧！`,
      });
    }
  };

  return (
    <CartoonModal
      title="個人專屬錯題本"
      subtitle="每一次答錯都是升級的起點！重練並理解知識點就能消除弱點紅點"
      icon={<MenuPillIcon kind="wrongbook" className="w-10 h-10" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-4xl"
    >
      {practicingEntry && loadedQ ? (
        <div className="space-y-4">
          <button
            onClick={() => {
              setPracticingEntry(null);
              setLoadedQ(null);
            }}
            className="cream-pill px-4 py-1.5 rounded-full text-xs font-black text-[#4B2C08]"
          >
            ← 返回錯題清單
          </button>

          <div className="rounded-3xl bg-white border-2 border-[#E3BE7B] p-4 md:p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-black">
              <span className="px-2.5 py-0.5 rounded-full bg-[#3A569E] text-white">{loadedQ.knowledgePointName}</span>
              <span className="text-rose-600">
                過去錯答紀錄：{practicingEntry.firstAttemptAnswer}
                {practicingEntry.secondAttemptAnswer ? ` → ${practicingEntry.secondAttemptAnswer}` : ''}
              </span>
            </div>
            {loadedQ.readingPassage && (
              <div className="rounded-xl bg-[#FFFDF8] border border-[#E7C98E] p-3 text-xs font-bold whitespace-pre-line">
                {loadedQ.readingPassage}
              </div>
            )}
            <h3 className="text-base md:text-lg font-black text-[#3B2308]">{loadedQ.question}</h3>

            {loadedQ.subjectId === 'math' && <MathScratchpad questionId={loadedQ.id} />}

            {loadedQ.type === 'fillBlank' || loadedQ.type === 'spelling' ? (
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="輸入重練答案…"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFDF8] border-2 border-[#DDB674] font-black"
              />
            ) : loadedQ.type === 'ordering' ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#8A6530]">依照正確順序點選選項；再次點選已選項目可取消。</p>
                <div className="rounded-xl bg-[#FFF6DC] p-3 text-sm font-black text-[#4B2C08]">
                  目前順序：{orderedSelection.map((id) => loadedQ.options.find((o) => o.id === id)?.text || id).join(' → ') || '尚未選擇'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {loadedQ.options.map((opt) => {
                    const selectedIndex = orderedSelection.indexOf(opt.id);
                    return <button key={opt.id} type="button" onClick={() => setOrderedSelection((prev) => prev.includes(opt.id) ? prev.filter((id) => id !== opt.id) : [...prev, opt.id])}
                      className={`text-left p-3 rounded-xl border-2 text-xs md:text-sm font-bold ${selectedIndex >= 0 ? 'bg-[#FFEBA3] border-[#D9880C]' : 'bg-[#FFFDF8] border-[#E5C996]'}`}>
                      <span className="font-black mr-1.5">{selectedIndex >= 0 ? `${selectedIndex + 1}.` : '＋'}</span>{opt.text}
                    </button>;
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {loadedQ.options.map((opt) => (
                  <button key={opt.id} type="button" onClick={() => setSelectedOpt(opt.id)}
                    className={`text-left p-3 rounded-xl border-2 text-xs md:text-sm font-bold cursor-pointer ${selectedOpt === opt.id ? 'bg-[#FFEBA3] border-[#D9880C]' : 'bg-[#FFFDF8] border-[#E5C996]'}`}>
                    <span className="font-black mr-1.5">{opt.id}.</span>{opt.text}
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button onClick={submitRetry} className="gold-cta px-6 py-2 rounded-full text-sm font-black text-[#4A2805]">
                送出重練驗收
              </button>
            </div>

            {practiceFeedback && (
              <div
                className={`rounded-2xl p-3.5 border-2 space-y-2 ${
                  practiceFeedback.ok ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="text-sm font-black">{practiceFeedback.msg}</div>
                <div className="space-y-1.5">
                  <div className="text-xs font-black text-[#7D5016] inline-flex items-center gap-1.5">
                    <HandDrawnIcon name="book" className="w-4 h-4 shrink-0" />
                    <span>正確解題步驟</span>
                  </div>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm font-bold text-[#4B2C08] leading-relaxed">
                    {loadedQ.explanation.steps.map((st, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl bg-white/90 border border-[#E7C98E] px-2.5 py-2"
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-[11px] font-black text-[#4A2805] mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1 break-words">{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <VisualDiagramCard spec={loadedQ.explanation.visualDiagram} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 篩選列 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setFilterSub('all')}
                className={`px-3 py-1 rounded-full text-xs font-black border ${
                  filterSub === 'all' ? 'bg-[#3A569E] text-white border-[#3A569E]' : 'bg-white text-[#5C3A12] border-[#DFBC81]'
                }`}
              >
                全部科目
              </button>
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setFilterSub(s.id)}
                  className={`px-3 py-1 rounded-full text-xs font-black border ${
                    filterSub === s.id ? 'bg-[#3A569E] text-white border-[#3A569E]' : 'bg-white text-[#5C3A12] border-[#DFBC81]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5">
              {[
                { id: 'all', label: '全部狀態' },
                { id: 'pending', label: '待加強' },
                { id: 'mastered', label: '已掌握' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setFilterStatus(st.id as typeof filterStatus)}
                  className={`px-3 py-1 rounded-full text-xs font-black border ${
                    filterStatus === st.id
                      ? 'bg-[#FFBE2E] text-[#4A2805] border-[#C97B0C]'
                      : 'bg-white text-[#6B4A1E] border-[#DFBC81]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {entries.length === 0 ? (
            <div className="rounded-3xl bg-white border-2 border-dashed border-[#DFB571] p-8 text-center">
              <BookMarked className="w-12 h-12 text-[#E5A93B] mx-auto mb-2" />
              <div className="text-base font-black text-[#4B2C08]">目前這個分類沒有任何錯題喔！</div>
              <p className="text-xs font-bold text-[#8A6530] mt-1">
                若答題第一次有誤，題目都會自動收錄到這裡方便考前重點複習！
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {entries.map((e) => {
                const sub = subjects.find((s) => s.id === e.subjectId);
                return (
                  <div
                    key={e.id}
                    className="rounded-2xl bg-white border-2 border-[#E5C68A] p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="px-2 py-0.5 rounded-full text-sm font-black text-white"
                          style={{ backgroundColor: sub?.themeColor || '#479BFF' }}
                        >
                          {sub?.name}
                        </span>
                        <span className="text-sm font-black text-[#4B2C08]">{e.knowledgePointName}</span>
                        {e.reviewStatus === 'mastered' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-black">
                            <CheckCircle2 className="w-3 h-3" /> 已掌握
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-sm font-black">
                            <Sparkles className="w-3 h-3" /> 待複習（重練 {e.practiceCount} 次）
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-[#7D5E33]">
                        一答：{e.firstAttemptAnswer}
                        {e.secondAttemptAnswer ? ` ｜ 二答：${e.secondAttemptAnswer}` : ''}
                        {e.usedHint ? ' ｜ 已用提示' : ''}
                        {e.viewedExplanation ? ' ｜ 已看詳解' : ''}
                      </div>
                    </div>

                    <button
                      onClick={() => openPractice(e)}
                      className="gold-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black text-[#4A2805] shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      立即重練此題
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </CartoonModal>
  );
};
