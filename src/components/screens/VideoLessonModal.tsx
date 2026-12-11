import React, { useEffect, useMemo, useState } from 'react';
import { QuestionItem } from '../../types/learniverse';
import { formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { AnimationScene, makeFallbackPlan, SCENE_META } from '../lesson/VideoLessonVisuals';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { HandDrawnIcon, HandDrawnIconName } from '../ui/HandDrawnIcons';

export const VideoLessonModal: React.FC<{
  question: QuestionItem;
  onClose: () => void;
}> = ({ question, onClose }) => {
  const plan = useMemo(() => question.learningAnimation || makeFallbackPlan(question), [question]);
  const [activeStage, setActiveStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [expandedOption, setExpandedOption] = useState<string | null>(null);
  const totalStages = plan.stages.length || 1;
  const stage = plan.stages[activeStage] || plan.stages[0];
  const meta = SCENE_META[plan.scene] || { tag: '概念圖解', iconName: 'sparkles' as HandDrawnIconName, descriptor: '', accent: 'violet' };

  useEffect(() => {
    setActiveStage(0);
    setPlaying(true);
    setAudioUnavailable(false);
    setExpandedOption(null);
    return () => SoundService.stopEnglishSpeech();
  }, [question.id]);

  useEffect(() => {
    if (!playing || totalStages <= 1) return;
    if (activeStage >= totalStages - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStage((current) => Math.min(current + 1, totalStages - 1));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [playing, activeStage, totalStages, question.id]);

  const goToStage = (index: number) => {
    const next = Math.max(0, Math.min(totalStages - 1, index));
    setActiveStage(next);
    setPlaying(false);
  };

  return (
    <CartoonModal
      title="解題動畫教室"
      subtitle={`${question.source.textbook}・${question.knowledgePointName}`}
      icon={<HandDrawnIcon name="video" className="w-8 h-8" />}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        {/* 題目焦點卡：字體放大、留白充裕，一眼看懂學習目標 */}
        <div className="rounded-[22px] bg-gradient-to-r from-[#FFFDF7] via-[#FFF9EC] to-[#F3F8FF] border-2 border-[#E6C78F] p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 border border-violet-200 text-violet-900 px-3.5 py-1 text-xs sm:text-sm font-black">
              <HandDrawnIcon name={meta.iconName} className="w-4 h-4" />
              <span>{meta.tag}</span>
            </span>
            <span className="text-xs sm:text-sm font-black text-[#8A5D20] bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              教學目標：{plan.concept}
            </span>
          </div>
          <p className="text-base sm:text-lg font-black text-[#3B2308] leading-[1.7] tracking-wide">{question.question}</p>
        </div>

        {/* 動畫主舞台：明確的步驟膠囊切換列＋大字體圖解區＋溫潤老師講解卡 */}
        <div className="rounded-[24px] border-2 border-[#D7C4F8] bg-gradient-to-b from-[#FAF7FF] to-[#FFFFFF] p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-base sm:text-lg font-black text-[#3B2667]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#5B8DEF] text-white text-sm font-black shadow-sm">
                {activeStage + 1}
              </span>
              <span>{stage?.title || '觀念演示'}</span>
            </div>
            <div className="text-xs sm:text-sm font-black text-[#6B5B8D] bg-violet-50 border border-violet-200 px-3 py-1 rounded-full">
              第 {activeStage + 1} / {totalStages} 步
            </div>
          </div>

          {/* 步驟導覽膠囊列 */}
          <div className="grid grid-cols-3 gap-2" aria-label="動畫進度">
            {plan.stages.map((st, index) => (
              <button
                key={`${st.title}-${index}`}
                type="button"
                onClick={() => goToStage(index)}
                aria-label={`跳到教學畫面：${st.title}`}
                className={`rounded-xl px-2.5 py-2 text-xs sm:text-sm font-black transition-all border-2 truncate cursor-pointer ${index === activeStage
                  ? 'bg-gradient-to-r from-[#7C5CFF] to-[#5B8DEF] text-white border-[#C4B5FD] shadow-sm'
                  : index < activeStage
                    ? 'bg-violet-100/80 text-violet-900 border-violet-200'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-violet-300'
                  }`}
              >
                {index + 1}. {st.title}
              </button>
            ))}
          </div>

          <AnimationScene plan={plan} question={question} stageIndex={activeStage} key={`${question.id}-${activeStage}`} />

          {/* 老師講解重點卡（放大字體與行距） */}
          <div className="rounded-2xl bg-sky-50/95 border-2 border-sky-200 px-4 py-3.5 sm:px-5 sm:py-4 text-sm sm:text-base font-bold leading-[1.8] text-sky-950 flex items-start gap-3">
            <HandDrawnIcon name="book" className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <span className="font-black text-sky-900">老師重點講解：</span>
              <span>{stage?.narration}</span>
            </div>
          </div>
        </div>

        {/* 播放控制工具列 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF2E1] border-2 border-[#E7C98E] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => goToStage(activeStage - 1)}
              disabled={activeStage === 0}
              className="rounded-full bg-white hover:bg-amber-50 px-4 py-2 text-sm font-black text-[#5C3408] border-2 border-[#D7B77A] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <HandDrawnIcon name="arrowLeft" className="w-4 h-4" />
              <span>上一步</span>
            </button>
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="gold-cta rounded-full px-5 py-2 text-sm font-black text-[#4A2805] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HandDrawnIcon name={playing ? 'pause' : 'play'} className="w-4 h-4" />
              <span>{playing ? '暫停播放' : '繼續播放'}</span>
            </button>
            <button
              type="button"
              onClick={() => goToStage(activeStage + 1)}
              disabled={activeStage >= totalStages - 1}
              className="rounded-full bg-white hover:bg-amber-50 px-4 py-2 text-sm font-black text-[#5C3408] border-2 border-[#D7B77A] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <span>下一步</span>
              <HandDrawnIcon name="chevronRight" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setActiveStage(0); setPlaying(true); setExpandedOption(null); }}
              className="rounded-full bg-white/90 hover:bg-white px-4 py-2 text-sm font-black text-[#5C3408] border-2 border-[#D7B77A] inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <HandDrawnIcon name="rotate" className="w-4 h-4" />
              <span>重播</span>
            </button>
          </div>

          {plan.audioText && question.subjectId === 'english' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-label="播放或重播英文語音"
                onClick={() => {
                  setAudioUnavailable(false);
                  const started = SoundService.speakEnglish(plan.audioText || question.audioText || '', () => setAudioUnavailable(true));
                  if (!started) setAudioUnavailable(true);
                }}
                className="rounded-full bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <HandDrawnIcon name="volume" className="w-4 h-4" />
                <span>播放英文語音</span>
              </button>
              {audioUnavailable && <span role="alert" className="text-xs font-bold text-rose-700">此裝置無法播放語音，請檢查設定。</span>}
            </div>
          )}
        </div>

        {/* 最後一步：完整答案與選項逐一核對 */}
        {activeStage === totalStages - 1 && (
          <div className="rounded-[22px] bg-emerald-50/95 border-2 border-emerald-300 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-emerald-900 font-black text-base sm:text-lg">
              <HandDrawnIcon name="check" className="w-6 h-6 shrink-0" />
              <span>答案總整理與選項核對</span>
            </div>
            <div className="rounded-2xl bg-white border-2 border-emerald-200 p-3.5 sm:p-4">
              <div className="text-xs font-black text-emerald-700 mb-1">正確答案</div>
              <div className="text-base sm:text-lg font-black text-emerald-950 leading-relaxed">{plan.answerText || formatCorrectAnswerText(question)}</div>
            </div>
            {plan.optionReview.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-sm font-black text-emerald-900">點選各選項查看原因：</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {plan.optionReview.map((option) => (
                    <div key={option.id} className={`rounded-2xl border-2 p-3 ${option.correct ? 'bg-emerald-100/90 border-emerald-300' : 'bg-white border-slate-200'}`}>
                      <button type="button" onClick={() => setExpandedOption((current) => current === option.id ? null : option.id)} className="w-full flex items-start gap-2 text-left cursor-pointer">
                        <HandDrawnIcon name={option.correct ? 'check' : 'xCircle'} className="w-5 h-5 shrink-0 mt-0.5" />
                        <span className="flex-1 text-sm font-black text-slate-900 leading-snug">{option.id}. {option.text}</span>
                        <span className="text-xs font-black text-slate-500 shrink-0">{expandedOption === option.id ? '收合' : '詳解'}</span>
                      </button>
                      {expandedOption === option.id && (
                        <p className="mt-2 pt-2 border-t border-black/10 text-xs sm:text-sm font-bold leading-relaxed text-slate-700">
                          {option.reason || (option.correct ? question.explanation.whyCorrect : '請回到題目條件比較此選項。')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 sm:p-4 text-sm sm:text-base font-bold leading-relaxed text-amber-950 flex items-start gap-2.5">
              <HandDrawnIcon name="sparkles" className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{question.explanation.whyCorrect}</span>
            </div>
          </div>
        )}
      </div>
    </CartoonModal>
  );
};
