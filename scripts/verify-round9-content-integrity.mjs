import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subjects = ['chinese', 'english', 'math', 'social', 'science'];
const errors = [];
const seenIds = new Set();
const stemsBySubject = new Map();
const rows = [];
let total = 0;
let general = 0;
let boss = 0;
let wrongReasonCount = 0;
const oldPatterns = [
  'undefined',
  '只看表面細節、憑空猜測或消極忽略條件',
  '這題考查數位生活', '這題考查能源來源', '這題考查生物科技',
  '這題考查日常規範', '這題考查民主社會', '這題考查四角辯論',
  '這題考查動物運動構造', '這題考查動物呼吸構造', '這題考查磁極、地球磁場',
  '這題考查電磁鐵的構造', '這題考查電流磁效應', '這題考查動物與人類生活',
  '此選項的數值與正確答案相差', '不符合正確的計數策略', '在和差換算時誤把',
  '句型／回答與題目情境不一致', '本題正確音是',
  '本題要掌握的是：', '人物／時間／地點／數量', '字尾／目標字母組合', '加總或找零結果',
  '未同時考慮動物的生活需求與照護', '與題目設定的條件沒有直接對應', '這個選項把「',
  '不能用另一項相關資訊取代題目指定的內容', '文本線索是「',
  '依比例縮放／比例尺關係計算應為', '與題目所求的量不符。依題目已知條件完成運算',
  '依據圓周率性質與本題條件推算結果應為', '忽略了「兩端都設', '依本題數學條件推算（',
  '沒有依題目規定的選取條件計數', '小數點或 0 的個數多寫／漏寫所致',
  '錯誤選項「', '不是本題所問的「', '翅膀／尾鰭／腳蹼／後肢',
  '是其他動物的呼吸構造或不同器官', '「「', '」」', '。；', '。。'
];

function commonTrailingSuffix(list) {
  if (list.length < 2) return '';
  const first = list[0];
  let out = '';
  const limit = Math.min(...list.map((s) => s.length));
  for (let i = 1; i <= limit; i++) {
    const ch = first[first.length - i];
    if (list.every((s) => s[s.length - i] === ch)) out = ch + out;
    else break;
  }
  return out;
}

for (const subject of subjects) {
  const base = path.join(root, 'public', 'data', 'subjects', subject);
  const questionDir = path.join(base, 'questions');
  const files = fs.readdirSync(questionDir)
    .filter((name) => /^unit-\d+\.json$/.test(name))
    .sort()
    .map((name) => path.join(questionDir, name));
  files.push(path.join(base, 'boss.json'));
  const subjectStems = new Set();
  stemsBySubject.set(subject, subjectStems);

  for (const file of files) {
    const isBoss = file.endsWith('boss.json');
    const questions = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const q of questions) {
      total += 1;
      isBoss ? boss++ : general++;
      const problems = [];
      const stem = typeof q.question === 'string' ? q.question.trim() : '';
      if (!stem) problems.push('題幹空白');
      if (/undefined|null|TBD|TODO|題目待補/i.test(stem)) problems.push('題幹含疑似佔位文字');
      if (!q.id || seenIds.has(q.id)) problems.push('題目 ID 缺漏或重複');
      seenIds.add(q.id);
      if (subjectStems.has(stem) && stem) problems.push('同科題幹重複');
      if (stem) subjectStems.add(stem);

      const options = Array.isArray(q.options) ? q.options : [];
      const optionIds = options.map((o) => o?.id);
      const optionTexts = options.map((o) => String(o?.text ?? '').trim());
      const isChoice = q.type === 'singleChoice' || q.type === 'listening';
      const optionTextsUniqueRequired = q.type !== 'spelling';
      const optionsComplete = options.length > 0 && optionIds.every(Boolean) && optionTexts.every(Boolean)
        && new Set(optionIds).size === optionIds.length
        && (!optionTextsUniqueRequired || new Set(optionTexts).size === optionTexts.length);
      if (!optionsComplete) problems.push('選項空白／重複／缺漏');
      if (isChoice && options.length !== 4) problems.push('選擇題非四選項');

      let answerValid = true;
      let wrongReasonsComplete = true;
      const wrongReasons = q.explanation?.wrongOptionsReason ?? {};
      if (isChoice) {
        const correctId = q.answer?.correctOptionId;
        answerValid = optionIds.includes(correctId);
        if (!answerValid) problems.push('正解 ID 不存在於選項');
        const expectedWrongIds = optionIds.filter((id) => id !== correctId).sort();
        const actualWrongIds = Object.keys(wrongReasons).sort();
        wrongReasonsComplete = JSON.stringify(expectedWrongIds) === JSON.stringify(actualWrongIds)
          && expectedWrongIds.every((id) => typeof wrongReasons[id] === 'string' && wrongReasons[id].trim().length > 0);
        if (!wrongReasonsComplete) problems.push('錯誤選項解析未逐項對應');
        else {
          const optTextById = Object.fromEntries(options.map((o) => [o.id, String(o.text ?? '').trim()]));
          const skeletons = expectedWrongIds.map((id) => {
            const txt = optTextById[id];
            return txt ? wrongReasons[id].replaceAll(txt, '{OPT}') : wrongReasons[id];
          });
          if (new Set(skeletons).size !== skeletons.length) {
            problems.push('同題錯誤選項共用相同套版骨架');
          }
          const sharedSuffix = commonTrailingSuffix(expectedWrongIds.map((id) => wrongReasons[id].trim()));
          if (sharedSuffix.length >= 16) {
            problems.push(`同題錯誤選項共用重複結尾（${sharedSuffix.length}字）`);
          }
        }
        wrongReasonCount += Object.keys(wrongReasons).length;
      } else if (q.type === 'ordering') {
        const ordered = q.answer?.orderedIds;
        answerValid = Array.isArray(ordered) && ordered.length === optionIds.length
          && new Set(ordered).size === optionIds.length && ordered.every((id) => optionIds.includes(id));
        if (!answerValid) problems.push('排序題答案未涵蓋全部選項');
      } else if (q.type === 'spelling') {
        answerValid = Array.isArray(q.answer?.acceptableText) && q.answer.acceptableText.some((s) => String(s).trim());
        if (!answerValid) problems.push('拼字題缺少可接受答案');
      } else {
        problems.push(`未識別題型：${q.type}`);
      }

      const exp = q.explanation ?? {};
      if (!String(exp.whyCorrect ?? '').trim() || !String(exp.summary ?? '').trim()) {
        problems.push('正解解析／摘要空白');
      }

      const reasonText = Object.values(wrongReasons).join(' ');
      const residue = oldPatterns.filter((pattern) => reasonText.includes(pattern));
      if (residue.length) problems.push(`舊解析套版殘留：${residue.join('|')}`);

      const sourceStatus = q.source?.reviewStatus ?? 'Missing';
      if (sourceStatus !== 'Pending') problems.push(`來源狀態不是 Pending：${sourceStatus}`);
      if (problems.length) errors.push({ id: q.id, subject, problems });

      rows.push({
        id: q.id,
        subject,
        type: q.type,
        stemPresent: Boolean(stem),
        stemLength: stem.length,
        optionsComplete,
        answerValid,
        wrongReasonsComplete,
        noOldTemplateResidue: residue.length === 0,
        sourceReviewStatus: sourceStatus,
        reviewStatus: problems.length ? 'FAIL' : '欄位與對應通過；教材事實待人工核對',
        issues: problems.join('；')
      });
    }
  }
}

const expected = { total: 870, general: 840, boss: 30 };
if (total !== expected.total || general !== expected.general || boss !== expected.boss) {
  errors.push({ id: 'TOTAL', problems: [`數量錯誤：total=${total}, general=${general}, boss=${boss}`] });
}
const mathQ4 = JSON.parse(fs.readFileSync(path.join(root, 'public/data/subjects/math/questions/unit-04.json'), 'utf8'))
  .find((q) => q.id === 'MATH-U04-Q004');
if (!mathQ4?.explanation?.whyCorrect?.includes('(2×3.14×6)－(2×3.14×4)')) {
  errors.push({ id: 'MATH-U04-Q004', problems: ['兩圓周長差列式未使用明確括號'] });
}

const report = {
  totals: { total, general, boss, subjects: subjects.length },
  wrongOptionReasonsChecked: wrongReasonCount,
  blankQuestionStems: rows.filter((r) => !r.stemPresent).length,
  errors
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;
