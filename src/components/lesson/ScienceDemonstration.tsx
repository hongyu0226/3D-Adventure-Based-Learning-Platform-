import { ArrowLeft, ArrowRight, Fish } from 'lucide-react';
import type { QuestionItem } from '../../types/learniverse';

function Magnet({ reversed = false }: { reversed?: boolean }) {
  return <span className="inline-flex overflow-hidden rounded-md text-base text-white shadow-sm" aria-label={reversed ? '南極、北極' : '北極、南極'}>
    {(reversed ? ['S', 'N'] : ['N', 'S']).map(pole =>
      <span className={`px-4 py-2 ${pole === 'N' ? 'bg-rose-600' : 'bg-blue-600'}`} key={pole}>{pole}</span>)}
  </span>;
}

export function ScienceDemonstration({ question }: { question: QuestionItem }) {
  const prompt = question.question;
  const explanation = question.explanation.whyCorrect;
  if (question.unitId === 'science-unit-02') {
    const pairs: [string, string][] = [];
    if (/魚/.test(explanation) && explanation.includes('鰓')) pairs.push(['魚', '鰓']);
    if (explanation.includes('蝌蚪用鰓')) pairs.push(['蝌蚪', '鰓']);
    if (/成蛙|成體青蛙|青蛙成體/.test(explanation)) pairs.push(['成蛙', '肺、濕潤的皮膚']);
    if (explanation.includes('蚯蚓') && /濕潤(的皮膚|體表|黏液膜)/.test(explanation)) pairs.push(['蚯蚓', '濕潤的體表']);
    if (/昆蟲/.test(explanation) && /氣管|氣門/.test(explanation)) {
      const openings = explanation.includes('氣門');
      const tubes = explanation.includes('氣管');
      pairs.push(['昆蟲', openings && tubes ? '氣門 → 氣管' : openings ? '氣門' : '氣管']);
    }
    if (explanation.includes('肺泡') && prompt.includes('人類')) pairs.push(['人', '肺泡']);
    if (pairs.length) return <div className="flex flex-wrap justify-center gap-3" aria-label="動物與呼吸構造">
      {pairs.map(([animal, organ], i) => <div key={animal} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 font-black">
        <span>{animal}</span><ArrowRight className="h-4 w-4 text-cyan-700" />
        <span className="lesson-scene-node text-cyan-800" style={{ animationDelay: `${250 + i * 300}ms` }}>{organ}</span>
      </div>)}
    </div>;
  }
  if (question.unitId === 'science-unit-04') {
    if (prompt.includes('折斷')) return <div className="flex flex-wrap items-center justify-center gap-3" aria-label="折斷前後，每段都有南北兩極">
      <Magnet /><ArrowRight /><span className="lesson-scene-node"><Magnet /></span><span className="lesson-scene-node"><Magnet /></span>
    </div>;
    if (prompt.includes('兩個北極') || prompt.includes('靠近條形磁鐵的 S 極')) {
      const repel = prompt.includes('兩個北極');
      return <div className="flex flex-wrap items-center justify-center gap-2" aria-label={repel ? '兩個北極相斥' : '指北針北極與條形磁鐵南極相吸'}>
        <div className="text-center"><Magnet reversed /><small className="block">{repel ? '磁鐵' : '指北針磁針'}</small></div>
        {repel ? <><ArrowLeft /><ArrowRight /></> : <><ArrowRight /><ArrowLeft /></>}
        <div className="text-center"><Magnet reversed={!repel} /><small className="block">條形磁鐵</small></div>
      </div>;
    }
    if (prompt.includes('條形磁鐵的兩端')) return <div className="text-center"><Magnet /></div>;
  }
  if (question.unitId === 'science-unit-01' && /尾鰭|推動水流|擺動尾部向後推水/.test(prompt)) {
    return <div className="flex flex-wrap items-center justify-center gap-4 text-sky-900">
      <div className="text-center"><ArrowLeft className="mx-auto lesson-flow-arrow" /><span>魚向前</span></div>
      <Fish className="h-14 w-14 -scale-x-100" aria-hidden="true" />
      <div className="text-center"><ArrowRight className="mx-auto lesson-flow-arrow" /><span>尾部向後推水</span></div>
    </div>;
  }
  return null;
}
