import React from 'react';
import { LessonMathGraphic } from './LessonMathGraphic';
import { ScienceDemonstration } from './ScienceDemonstration';
import { QuestionItem, QuestionLearningAnimation } from '../../types/learniverse';
import { formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import type { HandDrawnIconName } from '../ui/HandDrawnIcons';

export const SCENE_META: Record<string, { tag: string; iconName: HandDrawnIconName; accent: string }> = {
  'math-geometry': { tag: '圓與扇形', iconName: 'cube', accent: 'amber' },
  'math-map': { tag: '地圖比例尺', iconName: 'compass', accent: 'amber' },
  'math-scale': { tag: '比例與縮放', iconName: 'target', accent: 'amber' },
  'math-comparison': { tag: '兩量關係', iconName: 'scale', accent: 'amber' },
  'math-interval': { tag: '間隔與計數', iconName: 'flag', accent: 'amber' },
  'math-pattern': { tag: '規律推理', iconName: 'sparkles', accent: 'amber' },
  'math-combination': { tag: '選擇與組合', iconName: 'compass', accent: 'amber' },
  'math-equation': { tag: '算式推理', iconName: 'pencil', accent: 'amber' },
  'english-reading': { tag: '英文閱讀', iconName: 'book', accent: 'sky' },
  'english-listening': { tag: '英文聽力', iconName: 'volume', accent: 'sky' },
  'english-spelling': { tag: '英文拼字', iconName: 'pencil', accent: 'sky' },
  'english-phonics': { tag: 'Phonics 發音', iconName: 'volume', accent: 'sky' },
  'english-dialogue': { tag: '情境對話', iconName: 'users', accent: 'sky' },
  'english-word': { tag: '單字與字義', iconName: 'book', accent: 'sky' },
  'english-sentence': { tag: '句型結構', iconName: 'tag', accent: 'sky' },
  'chinese-organizer': { tag: '圖像與筆記', iconName: 'clipboard', accent: 'violet' },
  'chinese-timeline': { tag: '情節與順序', iconName: 'clock', accent: 'violet' },
  'chinese-compare': { tag: '文本比較', iconName: 'book', accent: 'violet' },
  'chinese-evidence': { tag: '閱讀理解', iconName: 'eye', accent: 'violet' },
  'social-debate': { tag: '四角辯論', iconName: 'handshake', accent: 'emerald' },
  'social-energy': { tag: '能源與環境', iconName: 'sun', accent: 'emerald' },
  'social-technology': { tag: '科技與生活', iconName: 'compass', accent: 'emerald' },
  'social-civic': { tag: '民主與權益', iconName: 'scale', accent: 'emerald' },
  'social-judgement': { tag: '情境判斷', iconName: 'shield', accent: 'emerald' },
  'science-magnetism': { tag: '磁與電磁作用', iconName: 'bolt', accent: 'cyan' },
  'science-breathing': { tag: '動物呼吸', iconName: 'sparkles', accent: 'cyan' },
  'science-movement': { tag: '動物運動', iconName: 'gamepad', accent: 'cyan' },
  'science-skeleton': { tag: '骨骼功能', iconName: 'shield', accent: 'cyan' },
  'science-animal-life': { tag: '動物與生活', iconName: 'flask', accent: 'cyan' },
};

export function makeFallbackPlan(question: QuestionItem): QuestionLearningAnimation {
  const answer = formatCorrectAnswerText(question);
  const isChoice = ['singleChoice', 'listening', 'trueFalse'].includes(question.type);
  const optionReview = isChoice ? question.options.map(option => ({
      ...option, correct: option.id === question.answer.correctOptionId,
      reason: option.id === question.answer.correctOptionId ? question.explanation.whyCorrect : question.explanation.wrongOptionsReason[option.id],
    })) : [];
  const sources = [{ label: '題目', text: question.question }];
  if (question.readingPassage) sources.push({ label: '閱讀材料', text: question.readingPassage });
  if (question.type === 'listening' && question.audioText) sources.push({ label: '聽力原文', text: question.audioText });
  return {
    scene: question.subjectId, title: question.question, concept: question.knowledgePointName,
    stages: [
      { title: '讀題與線索', narration: question.hint, nodes: sources },
      { title: '逐步推理', narration: question.explanation.whyCorrect,
        nodes: question.explanation.steps.map((text, i) => ({ label: `推理 ${i + 1}`, text })) },
      { title: '核對答案', narration: question.explanation.whyCorrect, nodes: [{ label: '正確答案', text: answer }] },
    ],
    answerText: answer, audioText: question.audioText, optionReview,
  };
}

export function HighlightedText({ text, terms = [] }: { text: string; terms?: string[] }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (const [i, term] of terms.entries()) {
    const start = text.indexOf(term, cursor);
    if (start < 0 || !term) continue;
    parts.push(text.slice(cursor, start));
    parts.push(<mark key={i} className="lesson-evidence-mark" style={{ animationDelay: `${300 + i * 650}ms` }}>{term}</mark>);
    cursor = start + term.length;
  }
  return <>{parts}{text.slice(cursor)}</>;
}

function SpellingTiles({ words }: { words: string[] }) {
  return <div className="flex flex-wrap justify-center gap-2">{words.map((word, i) =>
    <span className="phonics-letter-tile lesson-scene-node" key={i} style={{ animationDelay: `${i * 180}ms` }}>{word}</span>
  )}</div>;
}

function PhonicsExamples({ plan }: { plan: QuestionLearningAnimation }) {
  if (!plan.phonicsExamples?.length) {
    return plan.phonicsPatterns?.length ? <SpellingTiles words={plan.phonicsPatterns} /> : null;
  }
  return <div className="flex flex-wrap items-center justify-center gap-4">{plan.phonicsExamples.map(({ word, pattern, sound }, i) => {
    const start = word.toLowerCase().lastIndexOf(pattern);
    return <div className="lesson-scene-node text-center" style={{ animationDelay: `${i * 350}ms` }} key={word}>
      <div className="phonics-letter-tile" aria-label={word}>
        {word.slice(0, start)}<mark className="rounded bg-amber-200 text-inherit">{word.slice(start, start + pattern.length)}</mark>{word.slice(start + pattern.length)}
      </div>
      <div className="mt-2 text-sm font-bold text-sky-900">{pattern} · /{sound}/</div>
    </div>;
  })}</div>;
}

export function AnimationScene({ plan, question, stageIndex }: { plan: QuestionLearningAnimation; question: QuestionItem; stageIndex: number }) {
  const stage = plan.stages[stageIndex];
  const isOpening = stageIndex === 0;
  const isReasoning = stageIndex === 1;
  const isResult = stageIndex === plan.stages.length - 1;
  const answerIndex = question.options.findIndex(option => option.id === question.answer.correctOptionId);
  const answer = answerIndex >= 0 ? `${String.fromCharCode(65 + answerIndex)}｜${question.options[answerIndex].text}` : plan.answerText;
  const nodes = stage.nodes.filter(node => node.text !== question.question && node.text !== stage.narration && !(isResult && node.text === plan.answerText));
  const correctSequence = question.answer.orderedIds?.map(id => question.options.find(option => option.id === id)?.text || id);
  const accent = SCENE_META[plan.scene]?.accent || 'violet';
  return <div className={`lesson-scene lesson-scene-${accent} rounded-2xl border-2 p-4 space-y-4`}>
    {isOpening && ['singleChoice', 'listening', 'trueFalse'].includes(question.type) &&
      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((o, i) => <div key={o.id} className="lesson-scene-node rounded-xl bg-white/85 px-3 py-2 text-sm font-bold" style={{ animationDelay: `${i * 85}ms` }}>
          <b className="mr-2 text-slate-500">{String.fromCharCode(65 + i)}</b>{o.text}
        </div>)}
      </div>}
    {isReasoning && plan.graphic && <div className="rounded-xl bg-white/90 p-3 font-bold text-amber-950">
      <LessonMathGraphic graphic={plan.graphic} />
    </div>}
    {isReasoning && question.subjectId === 'science' && <ScienceDemonstration question={question} />}
    {isReasoning && plan.scene === 'english-phonics' && <PhonicsExamples plan={plan} />}
    {isReasoning && question.type === 'ordering' && correctSequence && <SpellingTiles words={correctSequence} />}
    {isReasoning && question.type === 'spelling' && <SpellingTiles words={Array.from(question.answer.acceptableText?.[0] || '')} />}
    {nodes.map((node, index) => <div key={index} className="lesson-scene-node flex items-start gap-3 rounded-xl bg-white/90 px-4 py-3" style={{ animationDelay: `${index * 340}ms` }}>
      <span className="shrink-0 text-xs font-black text-slate-600 mt-1">{node.label}</span>
      <div className="min-w-0 break-words font-bold leading-relaxed">{node.text}</div>
    </div>)}
    {isResult && <div className="lesson-scene-node rounded-xl bg-emerald-50 px-4 py-3 text-emerald-950">
      <div className="text-xs font-black">正確答案</div>
      <p className="mt-1 font-black">{answer}</p>
    </div>}
    {stage.narration !== question.question && stage.narration !== plan.answerText && <div className="rounded-xl bg-white/90 px-4 py-3 font-bold leading-loose text-slate-900">
      <HighlightedText text={stage.narration} terms={isReasoning ? plan.focusTerms : []} />
    </div>}
  </div>;
}
