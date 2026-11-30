import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, Video } from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';
import { formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { VisualDiagramCard } from '../ui/Diagrams';

// 互動步驟動畫解題教學課堂（對應 SRS 6 #13 Video Lesson）
export const VideoLessonModal: React.FC<{
  question: QuestionItem;
  onClose: () => void;
}> = ({ question, onClose }) => {
  const steps = question.explanation.steps;
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  // 自動逐步驟動畫播放效果
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  return (
    <CartoonModal
      title="🎬 互動動畫解題小課堂"
      subtitle={`${question.source.textbook}・${question.knowledgePointName}`}
      icon={<Video className="w-8 h-8 text-[#9370F0]" />}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* 模擬小黑板動畫舞台 */}
        <div className="rounded-3xl bg-gradient-to-b from-[#1E3B78] to-[#264D9C] border-4 border-[#FFE082] p-5 text-white shadow-inner">
          <div className="flex items-center justify-between text-xs font-black text-amber-200 mb-2">
            <span>題目核心觀念講解</span>
            <span>步驟 {activeStep + 1} / {steps.length}</span>
          </div>
          <p className="text-sm md:text-base font-bold text-white/95 bg-white/10 rounded-2xl p-3 mb-3">
            {question.question}
          </p>

          <div className="bg-white rounded-2xl p-3 text-[#4B2C08]">
            <VisualDiagramCard spec={question.explanation.visualDiagram} animated={playing} />
          </div>

          <div className="mt-4 space-y-2">
            {steps.map((st, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setPlaying(false);
                  setActiveStep(idx);
                }}
                className={`p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  idx === activeStep
                    ? 'bg-[#FFE57F] text-[#3E2405] border-white scale-[1.01] shadow-md'
                    : idx < activeStep
                    ? 'bg-white/20 text-white border-white/30'
                    : 'bg-white/5 text-white/55 border-white/10'
                }`}
              >
                <span className="font-black mr-2">步驟 {idx + 1}：</span>
                <span className="font-bold text-sm">{st}</span>
              </div>
            ))}
          </div>

          {/* 播放進度與控制列 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/20">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded-full bg-amber-400 text-[#4A2805] text-xs font-black inline-flex items-center gap-1"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停講解' : '繼續播放'}
              </button>
              <button
                onClick={() => {
                  setActiveStep(0);
                  setPlaying(true);
                }}
                className="px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-black inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                從頭重看
              </button>
              {question.audioText && (
                <button
                  onClick={() => SoundService.speakEnglish(question.audioText!)}
                  className="px-3 py-1.5 rounded-full bg-sky-400 text-white text-xs font-black inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  聆聽英語發音
                </button>
              )}
            </div>
            <div className="text-xs font-black text-emerald-300">
              正確答案：{formatCorrectAnswerText(question)}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E6C78F] p-3.5 text-sm font-bold text-[#5A3F1A]">
          🌟 <span className="font-black">重點結論：</span>
          {question.explanation.whyCorrect}
        </div>
      </div>
    </CartoonModal>
  );
};
