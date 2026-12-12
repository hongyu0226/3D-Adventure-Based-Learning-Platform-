import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = process.env.LESSON_REPORT_DIR || root;
const authoredCues = new Map(fs.readFileSync(path.join(root, 'scripts/animation-evidence.tsv'), 'utf8')
  .trim().split('\n').map(line => {
    const [id, terms, examples = ''] = line.split('\t');
    return [id, { terms: terms.split('|'), examples: examples.split(' ').filter(Boolean) }];
  }));
// Cases that previously passed the structural check while teaching a different problem.
const regressions = {
  'MATH-U05-Q006': q => q.learningAnimation.graphic?.angles.join() === '270' && q.learningAnimation.graphic.perimeter,
  'MATH-U05-Q013': q => q.learningAnimation.graphic?.angles.join() === '60,120',
  'MATH-U07-Q003': q => q.learningAnimation.graphic?.rows.map(r => r.value).join() === '10,5',
  'MATH-U08-Q008': q => { const g = q.learningAnimation.graphic; return g?.kind === 'coordinates' && g.x * g.factor === 4 && g.y * g.factor === 6; },
  'MATH-U10-Q017': q => q.learningAnimation.graphic?.distances.join() === '0,4,8,12,18,24,30,36',
  'MATH-U11-Q009': q => q.learningAnimation.graphic?.terms.join('') === '紅藍綠紅藍綠',
  'MATH-U12-Q009': q => q.learningAnimation.graphic?.kind === 'pairs' && q.learningAnimation.graphic.count === 4,
  'CHIN-BOSS-Q002': q => q.readingPassage?.includes('曹軍') && !q.readingPassage.includes('布萊恩'),
  'CHIN-BOSS-Q004': q => q.readingPassage?.includes('方法') && !q.readingPassage.includes('題西林壁'),
  'SOCI-BOSS-Q001': q => q.readingPassage?.includes('停水') && !q.readingPassage.includes('音箱'),
  'SCIE-BOSS-Q003': q => q.learningAnimation.scene === 'science-animal-life' && !q.readingPassage?.includes('指北針'),
  'ENGL-U02-Q013': q => q.learningAnimation.scene !== 'english-phonics',
  'ENGL-U03-Q019': q => q.learningAnimation.phonicsExamples?.map(e => e.word + '/' + e.sound).join() === 'house/aʊ,cow/aʊ,coin/ɔɪ',
  'ENGL-BOSS-Q006': q => q.learningAnimation.scene === 'english-spelling',
};
const seenLessons = new Map();
const subjects = ['chinese', 'english', 'math', 'social', 'science'];
const errors = [];
const rows = [];
const sceneCounts = {};
const genericTitles = /^(步驟\s*[一二三123]|第一步|第二步|第三步|步驟一|步驟二|步驟三)$/;
const clean = (value, limit = 220) => {
  const s = String(value || '').replace(/\s+/g, ' ').trim();
  return s.length > limit ? `${s.slice(0, limit).replace(/[，、；：,. ]+$/, '')}…` : s;
};
const expectedAnswerText = (q) => {
  const answer = q.answer || {};
  if (q.type === 'ordering') {
    const byId = new Map((q.options || []).map((o) => [o.id, o.text]));
    return clean((answer.orderedIds || []).map((id) => byId.get(id) ?? id).join(' → '), 220);
  }
  if (q.type === 'spelling' || answer.acceptableText) return clean((answer.acceptableText || []).join('／'), 220);
  const correct = (q.options || []).find((o) => o.id === answer.correctOptionId);
  return clean(correct ? `${correct.id}｜${correct.text}` : answer.correctOptionId || '', 220);
};
let total = 0;
let general = 0;
let boss = 0;
let optionReviewCount = 0;

for (const subject of subjects) {
  const base = path.join(root, 'public', 'data', 'subjects', subject);
  const files = fs.readdirSync(path.join(base, 'questions'))
    .filter((name) => /^unit-\d+\.json$/.test(name))
    .sort()
    .map((name) => path.join(base, 'questions', name));
  files.push(path.join(base, 'boss.json'));
  for (const file of files) {
    const isBoss = file.endsWith('boss.json');
    const questions = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const q of questions) {
      total++;
      if (isBoss) boss++; else general++;
      const p = q.learningAnimation;
      const issues = [];
      if (!p) issues.push('缺少 learningAnimation');
      if (p) {
        sceneCounts[p.scene] = (sceneCounts[p.scene] || 0) + 1;
        if (!p.scene || !p.scene.startsWith(`${subject}-`)) issues.push('動畫場景與科目不符');
        if (!String(p.title || '').trim()) issues.push('動畫標題空白');
        if (p.concept !== q.knowledgePointName) issues.push('動畫概念與題目知識點不一致');
        if (!Array.isArray(p.stages) || p.stages.length !== 3) issues.push('教學畫面不是 3 幕');
        for (const [index, stage] of (p.stages || []).entries()) {
          if (!String(stage.title || '').trim()) issues.push(`第 ${index + 1} 幕標題空白`);
          if (genericTitles.test(String(stage.title || '').trim())) issues.push(`第 ${index + 1} 幕仍是空泛步驟標題`);
          if (!String(stage.narration || '').trim()) issues.push(`第 ${index + 1} 幕講解空白`);
          if (!Array.isArray(stage.nodes) || stage.nodes.length < 1 || stage.nodes.length > 4) issues.push(`第 ${index + 1} 幕視覺節點數不合理`);
          for (const node of stage.nodes || []) {
            if (!String(node.label || '').trim() || !String(node.text || '').trim()) issues.push(`第 ${index + 1} 幕有空白視覺節點`);
          }
        }
        if (!String(p.answerText || '').trim()) issues.push('動畫答案文字空白');
        const expectedAnswer = expectedAnswerText(q);
        if (p.answerText !== expectedAnswer) issues.push(`動畫答案與題庫答案不一致（預期：${expectedAnswer}）`);
        if (subject === 'english' && (q.audioText || '') !== (p.audioText || '')) issues.push('動畫語音文字與題目 audioText 不一致');
        if (p.stages?.length === 3 && p.stages[2].narration === p.stages[1].narration) issues.push('最後一幕只是重複前一幕講解，未形成答案核對');
        if (['singleChoice', 'listening', 'trueFalse'].includes(q.type)) {
          const review = p.optionReview || [];
          const optionIds = q.options.map((o) => String(o.id));
          if (review.length !== q.options.length) issues.push('選項核對未涵蓋全部選項');
          const mapped = new Map(review.map((o) => [String(o.id), o]));
          for (const opt of q.options) {
            const entry = mapped.get(String(opt.id));
            if (!entry) issues.push(`動畫缺少選項 ${opt.id}`);
            else {
              if (entry.text !== opt.text) issues.push(`動畫選項 ${opt.id} 文字與題庫不一致`);
              const shouldBeCorrect = opt.id === q.answer.correctOptionId;
              if (entry.correct !== shouldBeCorrect) issues.push(`動畫選項 ${opt.id} 正誤標記不一致`);
              const expectedReason = shouldBeCorrect
                ? clean(q.explanation.whyCorrect, 240)
                : clean(q.explanation.wrongOptionsReason?.[opt.id], 220);
              if (!String(entry.reason || '').trim()) issues.push(`動畫選項 ${opt.id} 缺少理由`);
              if (entry.reason !== expectedReason) issues.push(`動畫選項 ${opt.id} 解析未忠實對應原題解析`);
            }
          }
          if (new Set(review.map((o) => String(o.id))).size !== review.length) issues.push('動畫選項核對出現重複 ID');
          optionReviewCount += review.length;
        }
        if (['ordering', 'spelling'].includes(q.type) && (p.optionReview || []).length !== 0) issues.push('排序／拼字題不應顯示單選選項正誤核對');
        if (regressions[q.id] && !regressions[q.id](q)) issues.push('重現已知的題目與動畫錯配');
        const [opening, reasoning, result] = p.stages ?? [];
        if (p.title !== q.question || opening?.nodes?.[0]?.text !== q.question) issues.push('開場沒有對應本題題幹');
        if (![q.question, q.hint].includes(opening?.narration)) issues.push('讀題提示並非本題內容');
        if (q.readingPassage && !opening?.nodes?.some(n => n.text === q.readingPassage)) issues.push('缺少本題閱讀材料');
        if (q.type === 'listening' && !opening?.nodes?.some(n => n.text === q.audioText)) issues.push('缺少本題聽力原文');
        if (reasoning?.narration !== q.explanation.whyCorrect) issues.push('推理講解與本題理由不符');
        const steps = q.explanation.steps.map(st => st.replace(/^(依據題幹條件判斷|依照線索與文本內容判斷)[：:]\s*/, '').trim());
        for (const node of reasoning?.nodes ?? []) {
          if (![...steps, q.explanation.whyCorrect].includes(node.text)) issues.push('推理節點並非本題步驟');
        }
        if (result?.narration !== expectedAnswer || !result?.nodes?.some(n => n.text === expectedAnswer)) issues.push('末幕未呈現本題結果');
        if (!p.focusTerms?.length) issues.push('缺少解題標示');
        let offset = 0;
        for (const term of p.focusTerms ?? []) {
          const at = q.explanation.whyCorrect.indexOf(term, offset);
          if (!term || at < 0) issues.push(`重點「${term}」無法依序對回本題解析`);
          offset = at + term.length;
        }
        const cues = authoredCues.get(q.id);
        if (subject !== 'math' && JSON.stringify(cues?.terms) !== JSON.stringify(p.focusTerms)) issues.push('與逐題選取的解析重點不符');
        const previous = seenLessons.get(reasoning?.narration);
        if (previous) issues.push(`與 ${previous} 重複使用整段推理講解`);
        seenLessons.set(reasoning?.narration, q.id);
        if (subject === 'math') {
          for (const value of p.mathValues ?? []) {
            if (!value.trim() || ![q.question, q.readingPassage ?? ''].some(text => text.includes(value))) issues.push(`已知數值「${value}」不在題目中`);
          }
          const formulaSteps = (p.formula || '').split(' → ').map(st => st.replace(/^[①②③④] /, '')).filter(Boolean);
          let last = -1;
          for (const formula of formulaSteps) {
            const index = steps.findIndex((st, i) => i > last && st.replace(/[。 ]+$/, '') === formula);
            if (index < 0) issues.push('動畫算式並非本題的有序推導');
            last = index;
          }
          const g = p.graphic;
          if (g?.kind === 'sequence' && !q.question.includes(g.terms.join('、'))) issues.push('數列順序或重複項與題意不同');
          if (g?.kind === 'route') {
            const n = g.distances.length - 1;
            const marks = g.shape === 'line' ? n + 1 - Number(!g.startMarked) - Number(!g.endMarked) : n;
            const answerNumber = Number(expectedAnswer.split('｜')[1]?.match(/\d+/)?.[0]);
            const expected = /(?:幾|多少)個間隔/.test(q.question) ? n : marks;
            if (expected !== answerNumber || g.distances[0] !== 0 || g.distances.some((v,i,a) => i && v <= a[i-1])) issues.push('路線標記或間隔數與答案不符');
          }
          if (g?.kind === 'sectors') {
            const required = [...q.question.matchAll(/(\d+)\s*°/g)].map(m => Number(m[1]));
            if (required.some(angle => !g.angles.includes(angle))) issues.push('扇形未畫出題幹指定角度');
          }
        }
        if (p.scene === 'english-phonics') {
          if (!p.phonicsPatterns?.length || !cues?.examples.length) issues.push('缺少本題拼讀焦點');
          const source = [q.question, q.audioText, q.hint, expectedAnswer, q.explanation.whyCorrect, ...steps].join(' ').toLowerCase();
          const expectedWords = cues?.examples.filter(w => !['oi', 'oy'].includes(w)) ?? [];
          if (JSON.stringify(p.phonicsExamples?.map(e => e.word)) !== JSON.stringify(expectedWords)) issues.push('拼讀示範未呈現指定例字');
          for (const {word, pattern, sound} of p.phonicsExamples ?? []) {
            if (!source.match(/[a-z]+/g)?.includes(word.toLowerCase()) || !cues?.examples.includes(word)) issues.push(`例字 ${word} 不屬於本題`);
            if (!word.toLowerCase().includes(pattern) || !p.phonicsPatterns.includes(pattern) || !['aɪ', 'i', 'aʊ', 'ɔɪ'].includes(sound)) issues.push('例字、標示字母或讀音不符');
          }
        }
        if (q.type === 'spelling' && p.scene !== 'english-spelling') issues.push('拼字題未顯示拼字過程');
        if (q.type === 'ordering' && p.scene === 'english-dialogue') issues.push('排序題錯配為對話');

      }
      if (issues.length) errors.push({ id: q.id, issues });
      rows.push({
        id: q.id,
        subject,
        unitId: q.unitId,
        questionType: q.type,
        knowledgePoint: q.knowledgePointName,
        question: q.question,
        scene: p?.scene || '',
        animationTitle: p?.title || '',
        stageTitles: (p?.stages || []).map((s) => s.title).join('｜'),
        stageNarrations: (p?.stages || []).map((s) => s.narration).join('｜'),
        scene1Content: (p?.stages?.[0]?.nodes || []).map((n) => `${n.label}：${n.text}`).join('；'),
        scene2Content: (p?.stages?.[1]?.nodes || []).map((n) => `${n.label}：${n.text}`).join('；'),
        scene3Content: (p?.stages?.[2]?.nodes || []).map((n) => `${n.label}：${n.text}`).join('；'),
        evidence: (p?.focusTerms || []).join('｜'),
        graphic: p?.graphic ? JSON.stringify(p.graphic) : '',
        phonicsExamples: (p?.phonicsExamples || []).map(e => `${e.word} (${e.pattern} /${e.sound}/)`).join('、'),
        correctAnswer: p?.answerText || '',
        formula: p?.formula || '',
        mathValues: (p?.mathValues || []).join('、'),
        phonicsPatterns: (p?.phonicsPatterns || []).join('／'),
        phonicsSounds: [...new Set((p?.phonicsExamples || []).map(e => `/${e.sound}/`))].join('、'),
        audioText: p?.audioText || '',
        optionReviewCount: p?.optionReview?.length || 0,
        optionReviewDetails: JSON.stringify(p?.optionReview || []),
        animationStructure: issues.length ? `FAIL：${issues.join('；')}` : 'PASS：三幕內容、視覺節點、答案及選項核對齊全',
      });
    }
  }
}

if (total !== 870 || general !== 840 || boss !== 30) errors.push({ id: 'TOTAL', issues: [`題數不符 total=${total}, general=${general}, boss=${boss}`] });
const csvEscape = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
const headers = Object.keys(rows[0] || {});
const csv = [headers.map(csvEscape).join(','), ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(','))].join('\n');
fs.writeFileSync(path.join(reportDir, 'LEARNIVERSE_第十輪_870題動畫解題逐題稽核.csv'), '\uFEFF' + csv, 'utf8');
const summary = {
  totalQuestions: total,
  generalQuestions: general,
  bossQuestions: boss,
  questionsWithAnimationPlan: rows.filter((r) => r.scene).length,
  threeStageAnimations: rows.filter((r) => r.stageTitles.split('｜').length === 3).length,
  optionReviews: optionReviewCount,
  questionsWithEnglishAudioText: rows.filter((r) => r.subject === 'english' && r.audioText).length,
  subjectCounts: Object.fromEntries(subjects.map((subject) => [subject, rows.filter((r) => r.subject === subject).length])),
  sceneCounts,
  errors,
};
fs.writeFileSync(path.join(reportDir, 'LEARNIVERSE_第十輪_動畫解題驗證結果.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;
