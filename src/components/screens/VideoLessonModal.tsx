import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  Video,
  XCircle,
} from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';
import { formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { AnimationScene, makeFallbackPlan, SCENE_META } from '../lesson/VideoLessonVisuals';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';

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
  const meta = SCENE_META[plan.scene] || { tag: '概念圖解', icon: '✨', descriptor: '', accent: 'violet' };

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
      title="🎬 解題動畫教學"
      subtitle={`${question.source.textbook}・${question.knowledgePointName}`}
      icon={<Video className="w-8 h-8 text-[#9370F0]" />}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E6C78F] p-3 md:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="rounded-full bg-violet-100 text-violet-900 px-3 py-1 text-[10px] font-black">{meta.icon} {meta.tag}</span>
            <span className="text-[10px] font-black text-[#8A622D]">本題教學目標：{plan.concept}</span>
          </div>
          <p className="text-sm md:text-base font-black text-[#4B2C08] leading-relaxed">{question.question}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-black text-[#795321]">{stage?.title || '觀念演示'}</div>
            <div className="text-[10px] font-black text-slate-500">教學畫面 {activeStage + 1} / {totalStages}</div>
          </div>
          <div className="flex gap-1.5" aria-label="動畫進度">
            {plan.stages.map((st, index) => (
              <button
                key={`${st.title}-${index}`}
                type="button"
                onClick={() => goToStage(index)}
                aria-label={`跳到教學畫面：${st.title}`}
                className={`h-2.5 flex-1 rounded-full transition-all ${index <= activeStage ? 'bg-gradient-to-r from-violet-500 to-sky-400' : 'bg-slate-200'}`}
              />
            ))}
          </div>
          <AnimationScene plan={plan} question={question} stageIndex={activeStage} key={`${question.id}-${activeStage}`} />
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs md:text-sm font-bold leading-relaxed text-sky-950">
            <span className="font-black">老師提示：</span>{stage?.narration}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F8F1E4] border border-[#E7C98E] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => goToStage(activeStage - 1)} disabled={activeStage === 0} className="rounded-full bg-white px-3 py-2 text-xs font-black text-[#5C3408] border border-[#D7B77A] disabled:opacity-40 inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5"/>上一畫面
            </button>
            <button type="button" onClick={() => setPlaying((value) => !value)} className="rounded-full bg-amber-400 px-3.5 py-2 text-xs font-black text-[#4A2805] inline-flex items-center gap-1">
              {playing ? <Pause className="w-3.5 h-3.5"/> : <Play className="w-3.5 h-3.5"/>}{playing ? '暫停動畫' : '播放動畫'}
            </button>
            <button type="button" onClick={() => goToStage(activeStage + 1)} disabled={activeStage >= totalStages - 1} className="rounded-full bg-white px-3 py-2 text-xs font-black text-[#5C3408] border border-[#D7B77A] disabled:opacity-40 inline-flex items-center gap-1">
              下一畫面<ArrowRight className="w-3.5 h-3.5"/>
            </button>
            <button type="button" onClick={() => { setActiveStage(0); setPlaying(true); setExpandedOption(null); }} className="rounded-full bg-white/80 px-3 py-2 text-xs font-black text-[#5C3408] border border-[#D7B77A] inline-flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5"/>重新播放
            </button>
          </div>
          {plan.audioText && question.subjectId === 'english' && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" aria-label="播放或重播英文語音" onClick={() => {
                setAudioUnavailable(false);
                const started = SoundService.speakEnglish(plan.audioText || question.audioText || '', () => setAudioUnavailable(true));
                if (!started) setAudioUnavailable(true);
              }} className="rounded-full bg-sky-500 text-white px-3 py-2 text-xs font-black inline-flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5"/>播放／重播語音
              </button>
              <span className="text-[10px] font-bold text-slate-600">瀏覽器語音合成（TTS），非教材原版音檔</span>
              {audioUnavailable && <span role="alert" className="text-[10px] font-bold text-rose-700">此裝置無法播放語音，請檢查語音設定。</span>}
            </div>
          )}
        </div>

        {activeStage === totalStages - 1 && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-3 md:p-4 space-y-3">
            <div className="flex items-center gap-2 text-emerald-900 font-black text-sm"><CheckCircle2 className="w-5 h-5"/>答案與選項核對</div>
            <div className="rounded-xl bg-white border border-emerald-200 p-3">
              <div className="text-[10px] font-black text-emerald-700 mb-1">正確答案</div>
              <div className="text-sm font-black text-emerald-950">{plan.answerText || formatCorrectAnswerText(question)}</div>
            </div>
            {plan.optionReview.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-black text-emerald-900">逐一檢查選項（點選可看原因）</div>
                {plan.optionReview.map((option) => (
                  <div key={option.id} className={`rounded-xl border p-2.5 ${option.correct ? 'bg-emerald-100 border-emerald-300' : 'bg-white border-slate-200'}`}>
                    <button type="button" onClick={() => setExpandedOption((current) => current === option.id ? null : option.id)} className="w-full flex items-start gap-2 text-left">
                      {option.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"/> : <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/>}
                      <span className="flex-1 text-xs font-black text-slate-900">{option.id}. {option.text}</span>
                      <span className="text-[10px] font-bold text-slate-500">{expandedOption === option.id ? '收合' : '看原因'}</span>
                    </button>
                    {expandedOption === option.id && <p className="mt-2 ml-6 text-xs font-semibold leading-relaxed text-slate-700">{option.reason || (option.correct ? question.explanation.whyCorrect : '請回到題目條件比較此選項。')}</p>}
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold leading-relaxed text-amber-950">
              <Lightbulb className="w-4 h-4 inline-block mr-1 -mt-0.5"/>{question.explanation.whyCorrect}
            </div>
          </div>
        )}
      </div>
    </CartoonModal>
  );
};
