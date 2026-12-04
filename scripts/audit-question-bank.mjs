import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'public', 'data', 'subjects');
const subjects = ['chinese', 'english', 'math', 'social', 'science'];
const errors = [];
const report = {};
let totalGeneral = 0;
let totalBoss = 0;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (error) { errors.push(`${path.relative(root, file)}: JSON 讀取失敗：${error.message}`); return []; }
}
function addError(subject, id, message) { errors.push(`${subject}/${id}: ${message}`); }

for (const subject of subjects) {
  const dir = path.join(base, subject);
  const units = readJson(path.join(dir, 'units.json'));
  const validUnitIds = new Set(units.map((u) => u.id));
  const validKnowledgePoints = new Set(units.flatMap((u) => (u.knowledgePoints ?? []).map((kp) => kp.id)));
  const general = [];
  for (const unit of units) {
    const file = path.join(root, 'public', unit.questionFile);
    const questions = readJson(file);
    if (questions.length !== 20) addError(subject, unit.id, `一般題應為 20 題，實際 ${questions.length} 題`);
    general.push(...questions);
  }
  const boss = readJson(path.join(dir, 'boss.json'));
  if (boss.length !== 6) addError(subject, 'boss', `Boss 題應為 6 題，實際 ${boss.length} 題`);
  const all = [...general, ...boss];
  const ids = new Set();
  const stems = new Map();
  let optionsChecked = 0;
  let explanationsChecked = 0;

  for (const q of all) {
    if (ids.has(q.id)) addError(subject, q.id, '題目 ID 重複');
    ids.add(q.id);
    if (q.subjectId !== subject) addError(subject, q.id, `subjectId 不一致：${q.subjectId}`);
    if (!validUnitIds.has(q.unitId)) addError(subject, q.id, `unitId 不存在：${q.unitId}`);
    if (!validKnowledgePoints.has(q.knowledgePointId)) addError(subject, q.id, `knowledgePointId 不存在：${q.knowledgePointId}`);
    if (!q.source?.textbook || !q.source?.unit || !q.source?.version) addError(subject, q.id, '教材來源資訊不完整');
    if (!q.question?.trim()) addError(subject, q.id, '題幹空白');

    const stem = q.question.trim().replace(/\s+/g, ' ');
    if (stems.has(stem)) addError(subject, q.id, `與 ${stems.get(stem)} 題幹完全重複`);
    else stems.set(stem, q.id);

    if (Array.isArray(q.options)) {
      const texts = q.options.map((o) => String(o.text ?? '').trim().toLocaleLowerCase());
      if (texts.some((t) => !t)) addError(subject, q.id, '存在空白選項');
      if (['singleChoice', 'trueFalse', 'listening'].includes(q.type) && new Set(texts).size !== texts.length) addError(subject, q.id, '選項文字重複');
      optionsChecked += q.options.length;
    }

    if (['singleChoice', 'trueFalse', 'listening'].includes(q.type)) {
      const optionIds = new Set((q.options ?? []).map((o) => o.id));
      const answerId = q.answer?.correctOptionId;
      if (!answerId || !optionIds.has(answerId)) addError(subject, q.id, '正確答案 ID 不存在於選項');
      const expectedWrongIds = new Set([...optionIds].filter((id) => id !== answerId));
      const actualWrongIds = new Set(Object.keys(q.explanation?.wrongOptionsReason ?? {}));
      if (expectedWrongIds.size !== actualWrongIds.size || [...expectedWrongIds].some((id) => !actualWrongIds.has(id))) {
        addError(subject, q.id, '錯誤選項解析 key 未與實際錯誤選項一一對應');
      } else explanationsChecked += actualWrongIds.size;
    } else if (q.type === 'ordering') {
      const idsInOptions = new Set((q.options ?? []).map((o) => o.id));
      const order = q.answer?.orderedIds ?? [];
      if (order.length !== idsInOptions.size || new Set(order).size !== order.length || order.some((id) => !idsInOptions.has(id))) {
        addError(subject, q.id, '排序題答案未完整對應選項');
      }
    } else if (['spelling', 'fillBlank'].includes(q.type)) {
      if (!Array.isArray(q.answer?.acceptableText) || !q.answer.acceptableText.length) addError(subject, q.id, '拼字／填空題缺少 acceptableText');
    }
  }

  report[subject] = {
    units: units.length,
    general: general.length,
    boss: boss.length,
    exactDuplicateStems: 0,
    optionsChecked,
    wrongOptionReasonsChecked: explanationsChecked,
  };
  totalGeneral += general.length;
  totalBoss += boss.length;
}

console.log(JSON.stringify({ totals: { subjects: subjects.length, units: Object.values(report).reduce((n, x) => n + x.units, 0), general: totalGeneral, boss: totalBoss, all: totalGeneral + totalBoss }, subjects: report, errors }, null, 2));
if (errors.length) process.exitCode = 1;
else console.log('✅ 題庫品質結構稽核通過（不等同於逐題教材內容正確性認證）。');
