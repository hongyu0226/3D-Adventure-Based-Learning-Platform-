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
import { QuestionItem, QuestionLearningAnimation, LearningAnimationNode } from '../../types/learniverse';
import { formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';

const SCENE_META: Record<string, { tag: string; icon: string; descriptor: string; accent: string }> = {
  'math-geometry': { tag: '圖形與量', icon: '📐', descriptor: '圖形 → 數量關係 → 計算', accent: 'amber' },
  'math-scale': { tag: '比例與縮放', icon: '🔍', descriptor: '原圖 → 對應關係 → 倍率', accent: 'amber' },
  'math-comparison': { tag: '兩量關係', icon: '⚖️', descriptor: '基準量 → 比較關係 → 求解', accent: 'amber' },
  'math-interval': { tag: '間隔與計數', icon: '📍', descriptor: '端點 → 間隔 → 數量', accent: 'amber' },
  'math-pattern': { tag: '規律推理', icon: '🔢', descriptor: '已知項 → 變化規律 → 指定項', accent: 'amber' },
  'math-combination': { tag: '選擇與組合', icon: '🌳', descriptor: '選擇條件 → 分支 → 完整組合', accent: 'amber' },
  'math-equation': { tag: '算式推理', icon: '🧮', descriptor: '已知條件 → 算式 → 驗算', accent: 'amber' },
  'english-phonics': { tag: 'Phonics 發音', icon: '🔤', descriptor: '字母組合 → 聲音 → 例字', accent: 'sky' },
  'english-dialogue': { tag: '情境對話', icon: '💬', descriptor: '問句 → 聽取資訊 → 回答', accent: 'sky' },
  'english-word': { tag: '單字與字義', icon: '📖', descriptor: '字形 → 字義 → 配對', accent: 'sky' },
  'english-sentence': { tag: '句型結構', icon: '🧩', descriptor: '問句焦點 → 語序 → 完整句意', accent: 'sky' },
  'chinese-organizer': { tag: '圖像與筆記', icon: '🗂️', descriptor: '訊息 → 分類整理 → 架構', accent: 'violet' },
  'chinese-timeline': { tag: '情節與順序', icon: '🕰️', descriptor: '人物情境 → 事件脈絡 → 推論', accent: 'violet' },
  'chinese-compare': { tag: '文本比較', icon: '📚', descriptor: '比較對象 → 共同／差異 → 判斷', accent: 'violet' },
  'chinese-evidence': { tag: '閱讀證據', icon: '🔎', descriptor: '閱讀任務 → 線索證據 → 推論', accent: 'violet' },
  'social-debate': { tag: '四角辯論', icon: '🗣️', descriptor: '立場 → 理由證據 → 回應修正', accent: 'emerald' },
  'social-energy': { tag: '能源與環境', icon: '🌱', descriptor: '能源來源 → 使用影響 → 選擇', accent: 'emerald' },
  'social-technology': { tag: '科技與規範', icon: '🧭', descriptor: '科技情境 → 效益／風險 → 負責任使用', accent: 'emerald' },
  'social-civic': { tag: '民主與權益', icon: '⚖️', descriptor: '公共情境 → 權利原則 → 合宜行動', accent: 'emerald' },
  'social-judgement': { tag: '情境判斷', icon: '🧠', descriptor: '情境 → 判準 → 結論', accent: 'emerald' },
  'science-magnetism': { tag: '磁與電磁作用', icon: '🧲', descriptor: '磁性條件 → 作用變化 → 觀察結果', accent: 'cyan' },
  'science-breathing': { tag: '動物呼吸', icon: '🌬️', descriptor: '呼吸構造 → 氣體交換 → 功能', accent: 'cyan' },
  'science-movement': { tag: '動物運動', icon: '🦴', descriptor: '骨骼 → 關節／肌肉 → 動作', accent: 'cyan' },
  'science-skeleton': { tag: '骨骼功能', icon: '🦴', descriptor: '支撐身體 → 保護器官 → 對應功能', accent: 'cyan' },
  'science-animal-life': { tag: '動物與生活', icon: '🐾', descriptor: '動物特徵 → 行為功能 → 生活關係', accent: 'cyan' },
};

const STAGE_GUIDES = ['看見題目線索', '建立關係與證據', '核對推論與答案'];

function makeFallbackPlan(question: QuestionItem): QuestionLearningAnimation {
  const answer = formatCorrectAnswerText(question);
  const fallbackScene: Record<string, string> = {
    chinese: 'chinese-evidence', english: question.type === 'listening' ? 'english-dialogue' : 'english-word',
    math: 'math-equation', social: 'social-judgement', science: 'science-animal-life',
  };
  const optionReview = ['singleChoice', 'listening', 'trueFalse'].includes(question.type)
    ? question.options.map((option) => ({
        id: option.id, text: option.text, correct: option.id === question.answer.correctOptionId,
        reason: option.id === question.answer.correctOptionId ? question.explanation.whyCorrect : (question.explanation.wrongOptionsReason[option.id] || '回到題目條件與解析逐項核對。'),
      }))
    : [];
  return {
    scene: fallbackScene[question.subjectId] || 'chinese-evidence',
    title: `理解「${question.knowledgePointName}」的關鍵關係`,
    concept: question.knowledgePointName,
    stages: [
      { title: '先讀懂題目情境', narration: question.question, nodes: [{ label: '題目任務', text: question.question, tone: 'blue' }] },
      { title: '連結概念與理由', narration: question.explanation.whyCorrect, nodes: [{ label: '判斷依據', text: question.explanation.whyCorrect, tone: 'purple' }] },
      { title: '回到條件檢查答案', narration: question.explanation.whyCorrect, nodes: [{ label: '答案', text: answer, tone: 'green' }] },
    ],
    answerText: answer,
    audioText: question.audioText,
    optionReview,
  };
}

function splitPhonicsWord(word: string, pattern: string) {
  if (!word || !pattern) return [{ text: word || '觀察例字', highlighted: false }];
  const lower = word.toLowerCase();
  const needle = pattern.toLowerCase();
  const index = lower.lastIndexOf(needle);
  if (index < 0) return [{ text: word, highlighted: false }];
  return [
    ...(index > 0 ? [{ text: word.slice(0, index), highlighted: false }] : []),
    { text: word.slice(index, index + needle.length), highlighted: true },
    ...(index + needle.length < word.length ? [{ text: word.slice(index + needle.length), highlighted: false }] : []),
  ];
}

const toneClasses: Record<string, string> = {
  blue: 'bg-sky-50 border-sky-200 text-sky-950',
  gold: 'bg-amber-50 border-amber-200 text-amber-950',
  purple: 'bg-violet-50 border-violet-200 text-violet-950',
  green: 'bg-emerald-50 border-emerald-200 text-emerald-950',
};

const SceneCard: React.FC<{ node: LearningAnimationNode; index: number; isLast: boolean }> = ({ node, index, isLast }) => (
  <div
    className={`lesson-scene-node min-w-0 flex-1 rounded-2xl border-2 p-3 md:p-4 shadow-sm ${toneClasses[node.tone || 'blue']}`}
    style={{ animationDelay: `${index * 150}ms` }}
  >
    <div className="text-[10px] md:text-xs font-black opacity-70 mb-1.5">{node.label}</div>
    <div className="text-xs md:text-sm font-extrabold leading-relaxed break-words">{node.text}</div>
    {isLast && <div className="mt-2 h-1.5 rounded-full bg-current/15 overflow-hidden"><div className="h-full w-full rounded-full bg-current/45 lesson-result-bar" /></div>}
  </div>
);

const MathConceptGraphic: React.FC<{ scene: string; concept: string; question: string; values: string[] }> = ({ scene, concept, question, values }) => {
  const isClosed = /封閉|環狀|圓形|圍成一圈|整圈|一圈|首尾相接|跑道/.test(question + concept) && !/直線|直路|走廊/.test(question);
  if (scene === 'math-geometry') {
    const isSector = /扇形|弧長|圓心角/.test(question + concept);
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        <svg viewBox="0 0 320 118" className="w-full h-28" role="img" aria-label={isSector ? '圓心角、半徑與弧長關係示意圖' : '圓心、直徑與圓周關係示意圖'}>
          <circle cx="76" cy="58" r="43" fill="#FFF5D8" stroke="#D99A2B" strokeWidth="3" />
          {isSector ? (
            <>
              <path d="M 76 58 L 119 58 A 43 43 0 0 0 76 15 Z" fill="#FFD76A" stroke="#C77A13" strokeWidth="2" />
              <line x1="76" y1="58" x2="119" y2="58" stroke="#D15A35" strokeWidth="3" />
              <line x1="76" y1="58" x2="76" y2="15" stroke="#D15A35" strokeWidth="3" />
              <text x="150" y="34" fontSize="13" fontWeight="900" fill="#74430A">兩條半徑</text>
              <text x="150" y="58" fontSize="13" fontWeight="900" fill="#74430A">夾出圓心角</text>
              <text x="150" y="82" fontSize="13" fontWeight="900" fill="#74430A">外側弧線是弧長</text>
            </>
          ) : (
            <>
              <line x1="33" y1="58" x2="119" y2="58" stroke="#DC5555" strokeWidth="3" strokeDasharray="5 3" />
              <circle cx="76" cy="58" r="3.5" fill="#7B4E1A" />
              <text x="150" y="34" fontSize="13" fontWeight="900" fill="#74430A">直徑穿過圓心</text>
              <text x="150" y="58" fontSize="13" fontWeight="900" fill="#74430A">圓周是外圍一整圈</text>
              <text x="150" y="82" fontSize="13" fontWeight="900" fill="#74430A">圓周率連結兩者</text>
            </>
          )}
        </svg>
        <div className="text-center text-[10px] font-bold text-amber-800">圖形用來辨認構造與關係；實際數值以本題條件為準。</div>
      </div>
    );
  }
  if (scene === 'math-scale') {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        <svg viewBox="0 0 320 116" className="w-full h-28" role="img" aria-label="原圖與縮放圖的對應關係示意">
          <polygon points="25,82 80,82 52,36" fill="#BDE9C6" stroke="#32814A" strokeWidth="2.5" />
          <path d="M 105 60 H 160" stroke="#B7791F" strokeWidth="3" strokeDasharray="4 3" />
          <path d="M 151 53 L 161 60 L 151 67" fill="none" stroke="#B7791F" strokeWidth="3" />
          <polygon points="186,93 300,93 243,12" fill="#7ED69A" stroke="#21763D" strokeWidth="3" />
          <text x="52" y="103" fontSize="11" textAnchor="middle" fontWeight="900" fill="#286B3B">原圖</text>
          <text x="243" y="108" fontSize="11" textAnchor="middle" fontWeight="900" fill="#286B3B">縮放後</text>
        </svg>
        <div className="flex flex-wrap justify-center gap-2 text-[10px] font-black text-amber-900"><span>形狀相同</span><span>•</span><span>對應角不變</span><span>•</span><span>對應邊按同一倍率改變</span></div>
      </div>
    );
  }
  if (scene === 'math-comparison') {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3 space-y-2">
        <div className="flex items-center gap-2"><span className="w-20 text-[10px] font-black text-amber-900">基準量</span><div className="h-5 flex-1 rounded-md bg-sky-200 border border-sky-400" /></div>
        <div className="flex items-center gap-2"><span className="w-20 text-[10px] font-black text-amber-900">比較量</span><div className="h-5 flex-1 flex"><div className="w-3/4 rounded-l-md bg-sky-200 border-y border-l border-sky-400"/><div className="flex-1 rounded-r-md bg-amber-300 border border-amber-500 lesson-result-bar"/></div></div>
        <div className="flex justify-end"><span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-900">多出的部分／差量</span></div>
        <p className="text-center text-[10px] font-bold text-amber-800">示意圖不按數值比例繪製；先辨認共同基準與差量。</p>
      </div>
    );
  }
  if (scene === 'math-interval') {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        {isClosed ? (
          <svg viewBox="0 0 320 108" className="w-full h-24" role="img" aria-label="封閉路線上點與間隔的關係">
            <circle cx="78" cy="54" r="35" fill="none" stroke="#B7791F" strokeWidth="4" strokeDasharray="4 3" />
            {[0,1,2,3,4,5].map((n) => { const a = n * Math.PI / 3 - Math.PI / 2; return <circle key={n} cx={78 + Math.cos(a)*35} cy={54 + Math.sin(a)*35} r="7" fill="#69C78A" stroke="#287A46" strokeWidth="2"/>; })}
            <text x="145" y="43" fontSize="13" fontWeight="900" fill="#74430A">封閉路線</text><text x="145" y="66" fontSize="12" fontWeight="800" fill="#74430A">點數與間隔數相同</text>
          </svg>
        ) : (
          <svg viewBox="0 0 320 108" className="w-full h-24" role="img" aria-label="直線上端點和間隔的關係">
            <line x1="30" y1="56" x2="290" y2="56" stroke="#B7791F" strokeWidth="4" />
            {[0,1,2,3,4].map((n) => <g key={n}><circle cx={36+n*62} cy="56" r="8" fill="#65C98A" stroke="#26753E" strokeWidth="2"/><text x={36+n*62} y="83" textAnchor="middle" fontSize="10" fontWeight="900" fill="#74430A">點{n+1}</text></g>)}
            {[0,1,2,3].map((n) => <text key={n} x={67+n*62} y="34" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2563A6">間隔</text>)}
          </svg>
        )}
        <p className="text-center text-[10px] font-bold text-amber-800">先數間隔，再依直線或封閉路線判斷端點是否另加。</p>
      </div>
    );
  }
  if (scene === 'math-pattern') {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {(values.length ? values.slice(0, 5) : ['觀察', '變化', '延伸']).map((value, index) => <React.Fragment key={`${value}-${index}`}><span className="lesson-number-chip">{value}</span>{index < Math.min(values.length || 3, 5)-1 && <ArrowRight className="w-4 h-4 text-amber-600"/>}</React.Fragment>)}
        </div>
        <p className="mt-2 text-center text-[10px] font-bold text-amber-800">比較相鄰項目的變化，再用同一規律推到題目指定的位置。</p>
      </div>
    );
  }
  if (scene === 'math-combination') {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        <svg viewBox="0 0 320 112" className="w-full h-24" role="img" aria-label="選擇與組合的分支示意">
          <circle cx="160" cy="16" r="11" fill="#FFD76A" stroke="#A56A18" strokeWidth="2"/><path d="M 160 27 L 82 66 M 160 27 L 238 66" stroke="#8C69C5" strokeWidth="2.5" fill="none"/><path d="M 82 66 L 42 96 M 82 66 L 122 96 M 238 66 L 198 96 M 238 66 L 278 96" stroke="#5A9BD5" strokeWidth="2.5" fill="none"/>
          {[42,122,198,278].map((x,i)=><circle key={x} cx={x} cy="96" r="8" fill={i%2===0?'#8ED4A1':'#8DC9F3'} stroke="#286A8D" strokeWidth="2"/>)}
          <text x="160" y="12" textAnchor="middle" fontSize="8" fontWeight="900" fill="#6A430D">選擇</text>
        </svg>
        <p className="text-center text-[10px] font-bold text-amber-800">每一層代表一次選擇；沿著不同分支列出不重複的組合。</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white border border-amber-200 p-3 space-y-2">
      <div className="text-center text-[10px] font-black text-amber-800">條件轉換成算式</div>
      <div className="flex items-center justify-center gap-2">
        <span className="rounded-xl bg-sky-100 border border-sky-300 px-3 py-2 text-xs font-black text-sky-900">已知條件</span>
        <ArrowRight className="w-4 h-4 text-amber-700"/>
        <span className="rounded-xl bg-violet-100 border border-violet-300 px-3 py-2 text-xs font-black text-violet-900">數量關係</span>
        <ArrowRight className="w-4 h-4 text-amber-700"/>
        <span className="rounded-xl bg-emerald-100 border border-emerald-300 px-3 py-2 text-xs font-black text-emerald-900">驗算</span>
      </div>
      <div className="text-center text-[10px] font-bold text-amber-800">逐一對照單位與題目要求，避免只看數字而忽略量的意義。</div>
    </div>
  );
};

const SubjectConceptGraphic: React.FC<{ plan: QuestionLearningAnimation; stageIndex: number }> = ({ plan, stageIndex }) => {
  const first = plan.stages[0]?.nodes?.[0]?.text || plan.concept;
  const middle = plan.stages[1]?.nodes?.[0]?.text || plan.concept;
  const last = plan.stages[2]?.nodes?.[0]?.text || plan.answerText;
  const activeClass = (index: number) => stageIndex === index ? 'lesson-active-step ring-2 ring-offset-1' : 'opacity-75';

  if (plan.scene.startsWith('chinese-')) {
    const isCompare = plan.scene === 'chinese-compare';
    const isTimeline = plan.scene === 'chinese-timeline';
    const isOrganizer = plan.scene === 'chinese-organizer';
    return (
      <div className="rounded-2xl bg-white/90 border-2 border-violet-200 p-3 mb-3 space-y-2">
        <div className="text-[10px] font-black text-violet-800">{isCompare ? '文本比較板' : isTimeline ? '事件脈絡板' : isOrganizer ? '圖像筆記整理板' : '文本證據推論板'}</div>
        {isTimeline ? (
          <div className="grid grid-cols-3 gap-2 items-start">
            {[['起點', first], ['發展／線索', middle], ['結果／推論', last]].map(([label, value], index) => <div key={label} className={`rounded-xl border border-violet-200 bg-violet-50 p-2 ${activeClass(index)}`}><div className="text-[10px] font-black text-violet-800">{label}</div><div className="mt-1 text-[10px] font-bold leading-relaxed text-violet-950">{value}</div></div>)}
          </div>
        ) : isCompare ? (
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-xl border border-sky-200 bg-sky-50 p-2 ${activeClass(0)}`}><div className="text-[10px] font-black text-sky-800">比較對象／文本 A</div><div className="text-[10px] font-bold text-sky-950">{first}</div></div>
            <div className={`rounded-xl border border-amber-200 bg-amber-50 p-2 ${activeClass(1)}`}><div className="text-[10px] font-black text-amber-800">比較依據／文本 B</div><div className="text-[10px] font-bold text-amber-950">{middle}</div></div>
            <div className={`col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2 ${activeClass(2)}`}><div className="text-[10px] font-black text-emerald-800">比較後的結論</div><div className="text-[10px] font-bold text-emerald-950">{last}</div></div>
          </div>
        ) : isOrganizer ? (
          <div className="space-y-2">
            <div className={`mx-auto max-w-md rounded-xl border border-violet-300 bg-violet-100 p-2 text-center text-[10px] font-black text-violet-950 ${activeClass(0)}`}>{first}</div>
            <div className="mx-auto h-4 w-px bg-violet-400"/>
            <div className="grid grid-cols-2 gap-2"><div className={`rounded-xl border border-sky-200 bg-sky-50 p-2 text-[10px] font-bold text-sky-950 ${activeClass(1)}`}>{middle}</div><div className={`rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-[10px] font-bold text-emerald-950 ${activeClass(2)}`}>{last}</div></div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {[['任務', first], ['文本線索', middle], ['推論', last]].map(([label, value], index) => <div key={label} className={`rounded-xl border p-2 ${index===0?'border-violet-200 bg-violet-50':index===1?'border-sky-200 bg-sky-50':'border-emerald-200 bg-emerald-50'} ${activeClass(index)}`}><div className="text-[10px] font-black">{label}</div><div className="mt-1 text-[10px] font-bold leading-relaxed">{value}</div></div>)}
          </div>
        )}
        <p className="text-center text-[10px] font-bold text-violet-800">選答案前，先指出哪一段文字或事件能支持你的判斷。</p>
      </div>
    );
  }

  if (plan.scene.startsWith('social-')) {
    const titles = plan.scene === 'social-debate' ? ['立場', '理由與證據', '回應'] : plan.scene === 'social-energy' ? ['能源來源', '使用與影響', '選擇'] : plan.scene === 'social-technology' ? ['科技用途', '效益與風險', '規範行動'] : ['公共情境', '權利與規範', '合宜作法'];
    const texts = [first, middle, last];
    return (
      <div className="rounded-2xl bg-white/90 border-2 border-emerald-200 p-3 mb-3">
        <div className="text-[10px] font-black text-emerald-800 mb-2">{plan.scene === 'social-debate' ? '論證結構圖' : plan.scene === 'social-energy' ? '能源影響路徑圖' : '情境判斷決策圖'}</div>
        <div className="grid grid-cols-3 gap-2">{titles.map((title, index) => <div key={title} className={`rounded-xl border p-2 ${index===0?'border-sky-200 bg-sky-50':index===1?'border-amber-200 bg-amber-50':'border-emerald-200 bg-emerald-50'} ${activeClass(index)}`}><div className="text-[10px] font-black">{title}</div><div className="mt-1 text-[10px] font-bold leading-relaxed">{texts[index]}</div></div>)}</div>
        <div className="mt-2 text-center text-[10px] font-bold text-emerald-800">結論必須能回應情境，並有理由或規範作為依據。</div>
      </div>
    );
  }

  if (plan.scene.startsWith('science-')) {
    const isMagnetism = plan.scene === 'science-magnetism';
    const isBreathing = plan.scene === 'science-breathing';
    const isMovement = plan.scene === 'science-movement';
    const isSkeleton = plan.scene === 'science-skeleton';
    return (
      <div className="rounded-2xl bg-white/90 border-2 border-cyan-200 p-3 mb-3 space-y-2">
        <div className="text-[10px] font-black text-cyan-800">{isMagnetism ? '電磁作用觀察圖' : isBreathing ? '呼吸構造與功能圖' : isMovement ? '骨骼、關節與肌肉合作圖' : isSkeleton ? '骨骼支撐與保護功能圖' : '動物特徵與生活功能圖'}</div>
        {isMagnetism ? (
          <svg viewBox="0 0 320 124" className="w-full h-28" role="img" aria-label="電池、導線線圈與鐵芯的電磁鐵概念圖">
            <rect x="12" y="39" width="48" height="42" rx="7" fill="#E0F2FE" stroke="#2685B9" strokeWidth="2"/><text x="36" y="56" textAnchor="middle" fontSize="10" fontWeight="900" fill="#075985">電池</text><text x="36" y="69" textAnchor="middle" fontSize="8" fill="#075985">電流來源</text>
            <path d="M 60 50 H 92 C 105 50 105 18 124 18 C 143 18 143 50 156 50 H 208" stroke="#D97706" strokeWidth="3" fill="none"/><path d="M 60 70 H 208" stroke="#D97706" strokeWidth="3" fill="none"/>
            <rect x="108" y="48" width="84" height="24" rx="8" fill="#94A3B8" stroke="#475569" strokeWidth="2"/><text x="150" y="64" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0F172A">鐵芯／線圈</text>
            <path d="M 214 29 C 245 8 281 22 287 52 M 214 91 C 245 112 281 98 287 68" stroke="#0EA5E9" strokeWidth="2" strokeDasharray="4 3" fill="none"/><text x="255" y="61" textAnchor="middle" fontSize="9" fontWeight="900" fill="#075985">磁作用</text>
          </svg>
        ) : isMovement ? (
          <svg viewBox="0 0 320 124" className="w-full h-28" role="img" aria-label="骨骼以關節為支點、肌肉收縮拉動的示意圖">
            <circle cx="92" cy="70" r="12" fill="#FDE68A" stroke="#A16207" strokeWidth="2"/><path d="M 24 70 H 92 L 197 35" stroke="#64748B" strokeWidth="11" strokeLinecap="round" fill="none"/><path d="M 92 70 L 205 103" stroke="#94A3B8" strokeWidth="10" strokeLinecap="round" fill="none"/><path d="M 54 38 Q 85 5 122 46" stroke="#EF4444" strokeWidth="9" strokeLinecap="round" fill="none"/><text x="18" y="18" fontSize="10" fontWeight="900" fill="#991B1B">肌肉收縮</text><text x="70" y="102" fontSize="10" fontWeight="900" fill="#854D0E">關節</text><text x="218" y="37" fontSize="10" fontWeight="900" fill="#334155">骨骼被拉動</text><path d="M 198 42 L 213 37 L 201 28" fill="none" stroke="#334155" strokeWidth="2"/>
          </svg>
        ) : isSkeleton ? (
          <svg viewBox="0 0 320 124" className="w-full h-28" role="img" aria-label="骨骼支撐身體外形並保護重要器官的概念圖">
            <circle cx="85" cy="19" r="12" fill="#FDE68A" stroke="#A16207" strokeWidth="2"/><path d="M 85 32 L 85 82 M 85 45 L 55 69 M 85 45 L 115 69 M 85 82 L 64 112 M 85 82 L 106 112" stroke="#94A3B8" strokeWidth="7" strokeLinecap="round" fill="none"/><path d="M 68 48 Q 85 38 102 48 M 68 58 Q 85 48 102 58 M 70 68 Q 85 58 100 68" stroke="#0EA5E9" strokeWidth="2.5" fill="none"/><text x="150" y="36" fontSize="12" fontWeight="900" fill="#0E7490">支撐身體</text><text x="150" y="60" fontSize="11" fontWeight="800" fill="#0E7490">維持身體外形</text><text x="150" y="88" fontSize="12" fontWeight="900" fill="#0E7490">保護重要器官</text>
          </svg>
        ) : isBreathing ? (
          <div className="flex items-center justify-center gap-2 py-3">
            {[['外界空氣','氧氣進入'],['呼吸器官','依動物種類不同'],['氣體交換','氧氣／二氧化碳']].map(([title, detail], index) => <React.Fragment key={title}><div className={`flex-1 rounded-xl border p-2 text-center ${index===0?'border-sky-200 bg-sky-50':index===1?'border-cyan-300 bg-cyan-50':'border-emerald-200 bg-emerald-50'} ${activeClass(index)}`}><div className="text-[10px] font-black">{title}</div><div className="mt-1 text-[9px] font-bold">{detail}</div></div>{index<2 && <ArrowRight className="w-4 h-4 text-cyan-700 shrink-0"/>}</React.Fragment>)}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">{[['特徵', first], ['行為／作用', middle], ['生活功能', last]].map(([title, value], index) => <div key={title} className={`rounded-xl border border-cyan-200 bg-cyan-50 p-2 ${activeClass(index)}`}><div className="text-[10px] font-black">{title}</div><div className="mt-1 text-[10px] font-bold leading-relaxed">{value}</div></div>)}</div>
        )}
        <div className="text-center text-[10px] font-bold text-cyan-800">畫面是概念示意；判斷仍以題目中的動物、構造與實驗條件為準。</div>
      </div>
    );
  }
  if (plan.scene === 'english-word' || plan.scene === 'english-sentence') {
    return (
      <div className="rounded-2xl bg-white/90 border-2 border-sky-200 p-3 mb-3 space-y-2">
        <div className="text-[10px] font-black text-sky-800">{plan.scene === 'english-word' ? '字義配對板' : '句型線索板'}</div>
        <div className="grid grid-cols-3 gap-2">
          {[['題目線索', first], [plan.scene === 'english-word' ? '字義／拼字' : '句型依據', middle], ['完整答案', last]].map(([label, value], index) => <div key={label} className={`rounded-xl border p-2 ${index===0?'border-sky-200 bg-sky-50':index===1?'border-violet-200 bg-violet-50':'border-emerald-200 bg-emerald-50'} ${activeClass(index)}`}><div className="text-[10px] font-black">{label}</div><div className="mt-1 text-[10px] font-bold leading-relaxed">{value}</div></div>)}
        </div>
      </div>
    );
  }
  return null;
};

const AnimationScene: React.FC<{ plan: QuestionLearningAnimation; question: QuestionItem; stageIndex: number }> = ({ plan, question, stageIndex }) => {
  const stage = plan.stages[stageIndex];
  const meta = SCENE_META[plan.scene] || { tag: '概念圖解', icon: '✨', descriptor: '條件 → 關係 → 結論', accent: 'violet' };
  const isMath = plan.scene.startsWith('math-');
  const isPhonics = plan.scene === 'english-phonics';
  const isDialogue = plan.scene === 'english-dialogue';
  const phonicsParts = splitPhonicsWord(plan.phonicsWord || '', plan.phonicsPattern || '');

  return (
    <div className={`rounded-[26px] border-[3px] p-4 md:p-5 shadow-inner lesson-scene lesson-scene-${meta.accent}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-xs font-black text-slate-800 shadow-sm">
          <span className="text-lg" aria-hidden="true">{meta.icon}</span>{meta.tag}
        </span>
        <span className="text-[10px] md:text-xs font-black text-slate-600">{meta.descriptor}</span>
      </div>

      {isMath && (
        <div className="rounded-2xl bg-white/90 border-2 border-amber-200 p-3 md:p-4 mb-3 space-y-3">
          <div className="text-[10px] font-black tracking-widest text-amber-800">數學關係板</div>
          {stageIndex === 0 && (
            <div className="lesson-scene-node">
              <div className="text-[10px] font-black text-amber-800 mb-2">題目給定的數量／條件</div>
              <div className="flex flex-wrap gap-2">
                {(plan.mathValues?.length ? plan.mathValues : [plan.concept]).map((value, index) => (
                  <span key={`${value}-${index}`} className="lesson-number-chip">{value}</span>
                ))}
              </div>
              <p className="mt-2 text-xs font-bold text-amber-950">先辨認每個數值的單位與角色，不急著直接相乘或相除。</p>
            </div>
          )}
          {stageIndex === 1 && (
            <div className="lesson-scene-node space-y-2">
              <MathConceptGraphic scene={plan.scene} concept={plan.concept} question={question.question} values={plan.mathValues || []} />
              {plan.formula ? (
                <div className="rounded-xl bg-amber-100 border border-amber-300 p-3 text-center text-sm md:text-lg font-black text-amber-950 lesson-formula-focus">{plan.formula}</div>
              ) : (
                <div className="rounded-xl bg-amber-100 border border-amber-300 p-3 text-center text-xs md:text-sm font-black text-amber-950">{stage.nodes[0]?.text || stage.narration}</div>
              )}
            </div>
          )}
          {stageIndex === 2 && (
            <div className="lesson-scene-node rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 text-center">
              <div className="text-[10px] font-black text-emerald-800 mb-1">計算／判斷結果</div>
              <div className="text-base md:text-xl font-black text-emerald-950">{plan.answerText}</div>
              <p className="mt-2 text-xs font-bold text-emerald-900">{stage.nodes.find((node) => node.label.includes('驗算') || node.label.includes('依據'))?.text || stage.narration}</p>
            </div>
          )}
        </div>
      )}

      {!isMath && !isPhonics && !isDialogue && <SubjectConceptGraphic plan={plan} stageIndex={stageIndex} />}

      {isPhonics && (
        <div className="rounded-2xl bg-white/90 border-2 border-sky-200 p-3 md:p-4 mb-3">
          <div className="text-[10px] font-black tracking-widest text-sky-800 mb-2">字母與發音觀察板</div>
          {stageIndex === 0 && (
            <div className="lesson-scene-node text-center py-2">
              <div className="text-xs font-bold text-sky-800">題目要辨認的拼讀焦點</div>
              <div className="my-2 flex flex-wrap items-center justify-center gap-2">
                {(plan.phonicsPatterns?.length ? plan.phonicsPatterns : [plan.phonicsPattern || plan.concept]).map((pattern, index) => (
                  <span key={`${pattern}-${index}`} className="phonics-letter-tile phonics-letter-focus">{pattern}</span>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(plan.phonicsSounds?.length ? plan.phonicsSounds : (plan.phonicsSound ? [plan.phonicsSound] : [])).map((sound, index) => <span key={`${sound}-${index}`} className="rounded-full bg-violet-100 border border-violet-200 px-3 py-1 text-sm font-black text-violet-900">/{sound}/</span>)}
              </div>
              {!plan.phonicsSounds?.length && !plan.phonicsSound && <p className="mt-2 text-[10px] font-bold text-sky-800">先比對字母組合，再依本課例字確認讀音。</p>}
            </div>
          )}
          {stageIndex === 1 && (
            <div className="lesson-scene-node">
              <div className="flex flex-wrap items-center justify-center gap-1.5 min-h-14">
                {plan.phonicsWord && plan.phonicsPattern ? phonicsParts.map((part, index) => (
                  <span key={index} className={`phonics-letter-tile ${part.highlighted ? 'phonics-letter-focus' : ''}`}>{part.text}</span>
                )) : (plan.phonicsPatterns?.length ? plan.phonicsPatterns : [plan.phonicsPattern || plan.concept]).map((pattern, index) => (
                  <span key={`${pattern}-${index}`} className="phonics-letter-tile">{pattern}</span>
                ))}
              </div>
              <p className="mt-2 text-center text-xs font-bold text-sky-900">{plan.phonicsWord ? `在例字 ${plan.phonicsWord} 中定位字母組合，觀察它與整個單字讀音的關係。` : '把不同字母組合並列，再依例字發音比較它們代表的聲音。'}</p>
            </div>
          )}
          {stageIndex === 2 && (
            <div className="lesson-scene-node rounded-xl bg-emerald-50 border border-emerald-300 p-3 text-center">
              <div className="text-[10px] font-black text-emerald-800">規則核對後的答案</div>
              <div className="mt-1 text-base md:text-xl font-black text-emerald-950">{plan.answerText}</div>
            </div>
          )}
        </div>
      )}

      {isDialogue && (
        <div className="rounded-2xl bg-white/90 border-2 border-sky-200 p-3 md:p-4 mb-3 space-y-2">
          <div className="text-[10px] font-black tracking-widest text-sky-800">對話／聽力資訊板</div>
          {stageIndex === 0 && (
            <div className="lesson-scene-node max-w-[92%] rounded-2xl rounded-tl-sm bg-sky-100 border border-sky-200 p-3 text-xs md:text-sm font-bold text-sky-950">
              <span className="block text-[10px] font-black text-sky-700 mb-1">先讀問句：要找什麼？</span>{question.question}
            </div>
          )}
          {stageIndex === 1 && (
            <div className="lesson-scene-node ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-amber-100 border border-amber-200 p-3 text-xs md:text-sm font-bold text-amber-950">
              <span className="block text-[10px] font-black text-amber-800 mb-1">聽到的內容／題目語音文字</span>{plan.audioText || stage.nodes[0]?.text || stage.narration}
            </div>
          )}
          {stageIndex === 2 && (
            <div className="lesson-scene-node max-w-[92%] rounded-2xl rounded-tl-sm bg-emerald-100 border border-emerald-200 p-3 text-xs md:text-sm font-black text-emerald-950">
              <span className="block text-[10px] font-black text-emerald-800 mb-1">核對後的回答</span>{plan.answerText}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
        {stage.nodes.map((node, index) => (
          <React.Fragment key={`${stageIndex}-${node.label}-${index}`}>
            <SceneCard node={node} index={index} isLast={index === stage.nodes.length - 1} />
            {index < stage.nodes.length - 1 && <div className="hidden md:flex items-center justify-center text-slate-500"><ArrowRight className="w-5 h-5 lesson-flow-arrow" /></div>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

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
