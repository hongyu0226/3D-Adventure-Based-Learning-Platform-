import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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
          if (!Array.isArray(stage.nodes) || stage.nodes.length < 1 || stage.nodes.length > 3) issues.push(`第 ${index + 1} 幕視覺節點數不合理`);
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
        if (subject === 'math' && p.scene.startsWith('math-')) {
          if (Array.isArray(p.mathValues) && p.mathValues.some((v) => !String(v).trim())) issues.push('數學視覺有空白數值');
          const sourceText = [q.question, ...(q.explanation.steps || []), q.explanation.whyCorrect].join(' ');
          for (const value of p.mathValues || []) if (!sourceText.includes(value)) issues.push(`動畫數值「${value}」沒有出現在題幹或原解析中`);
          if (p.formula && !(q.explanation.steps || []).some((step) => clean(step, 180) === p.formula)) issues.push('動畫公式不是直接取自本題解題步驟');
        }
        if (subject === 'english' && p.scene === 'english-phonics') {
          if (p.phonicsPattern && p.phonicsPattern.length > 5) issues.push('音韻焦點格式異常');
          if (!Array.isArray(p.phonicsPatterns) || p.phonicsPatterns.length === 0) issues.push('動畫缺少具體字母組合焦點');
          if (p.phonicsPattern && !(p.phonicsPatterns || []).includes(p.phonicsPattern)) issues.push('主要字母焦點不在展示的字母組合清單中');
          if (p.phonicsWord && p.phonicsPattern) {
            const word = p.phonicsWord.toLowerCase();
            const pattern = p.phonicsPattern.toLowerCase();
            const containsPattern = pattern === 'y' ? word.endsWith('y') : word.includes(pattern);
            if (!containsPattern) issues.push('音韻例字不含動畫標示的字母組合');
          }
          for (const sound of p.phonicsSounds || []) if (!['aɪ', 'aʊ', 'ɔɪ', 'i', 'iː'].includes(sound)) issues.push(`動畫發音符號超出指定音韻範圍：${sound}`);
        }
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
        correctAnswer: p?.answerText || '',
        formula: p?.formula || '',
        mathValues: (p?.mathValues || []).join('、'),
        phonicsPatterns: (p?.phonicsPatterns || []).join('／'),
        phonicsSounds: (p?.phonicsSounds || []).map((sound) => `/${sound}/`).join('、'),
        phonicsWord: p?.phonicsWord || '',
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
fs.writeFileSync(path.join(root, 'LEARNIVERSE_第十輪_870題動畫解題逐題稽核.csv'), '\uFEFF' + csv, 'utf8');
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
fs.writeFileSync(path.join(root, 'LEARNIVERSE_第十輪_動畫解題驗證結果.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;
