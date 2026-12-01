// 依據每題題幹、知識點、錯誤選項與正確答案，產生有上下文的誤選解析。
// 此模組同時供既有 JSON 修補與題庫重新生成流程使用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SUBJECT_LABEL = {
  chinese: '國語', english: '英語', math: '數學', science: '自然', social: '社會',
};

function clean(value, max = 110) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function getCorrectText(q) {
  const answerId = q.answer?.correctOptionId;
  if (answerId) return q.options?.find((o) => o.id === answerId)?.text ?? answerId;
  if (Array.isArray(q.answer?.acceptableText)) return q.answer.acceptableText.join('／');
  if (Array.isArray(q.answer?.orderedIds)) {
    return q.answer.orderedIds.map((id) => q.options?.find((o) => o.id === id)?.text ?? id).join(' → ');
  }
  return '題目所要求的正確答案';
}

export function contextualWrongReason(q, option, subjectId) {
  const subject = SUBJECT_LABEL[subjectId] ?? '本題';
  const stem = clean(q.question, 100);
  const point = clean(q.knowledgePointName || q.knowledgePointId || '題目核心概念', 45);
  const wrong = clean(option.text, 100);
  const correct = clean(getCorrectText(q), 100);

  const templates = {
    chinese: `你選的「${wrong}」和題目要判斷的「${point}」不相符。題幹問的是：${stem}；正確線索應對照「${correct}」。建議回到課文／語句，逐一核對題目要求的字義、修辭或內容細節。`,
    english: `「${wrong}」沒有符合本題的「${point}」要求。題目要你判斷：${stem}；符合題意的是「${correct}」。請再核對關鍵單字的意思、句型結構，以及主詞和動詞是否一致。`,
    math: `「${wrong}」不是依題目條件得到的結果。本題要處理的是「${point}」：${stem}；正確結果／作法為「${correct}」。請把已知條件、要求的量與運算順序重新列出，再檢查是否混用了不同的量或漏掉步驟。`,
    science: `「${wrong}」與本題要理解的「${point}」不吻合。題目探討的是：${stem}；應選「${correct}」。請從實驗現象、變因及因果關係重新檢查，避免把同時出現的現象誤當成真正原因。`,
    social: `「${wrong}」不符合本題的「${point}」判斷。題目聚焦在：${stem}；正確內容是「${correct}」。請再從人物／制度的角色、發生的時空背景與題目要求的權利義務或地理條件逐項比對。`,
  };
  return templates[subjectId] ?? `你選的「${wrong}」未符合題目「${stem}」的要求；本題正確答案是「${correct}」。請對照「${point}」這個知識重點，找出兩者不一致之處。`;
}

export function enrichQuestionWrongReasons(q, subjectId) {
  if (!Array.isArray(q.options) || !q.answer?.correctOptionId) return q;
  const reasons = {};
  for (const option of q.options) {
    if (option.id === q.answer.correctOptionId) continue;
    reasons[option.id] = contextualWrongReason(q, option, subjectId);
  }
  q.explanation ??= {};
  q.explanation.wrongOptionsReason = reasons;
  return q;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const subjectsDir = path.join(root, 'public', 'data', 'subjects');
  let updated = 0;
  let optionsUpdated = 0;
  for (const subjectId of fs.readdirSync(subjectsDir)) {
    const base = path.join(subjectsDir, subjectId);
    if (!fs.statSync(base).isDirectory()) continue;
    const files = [path.join(base, 'boss.json')];
    const questionDir = path.join(base, 'questions');
    if (fs.existsSync(questionDir)) {
      for (const name of fs.readdirSync(questionDir).filter((n) => n.endsWith('.json'))) files.push(path.join(questionDir, name));
    }
    for (const file of files) {
      if (!fs.existsSync(file)) continue;
      const list = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const q of list) {
        const before = Object.keys(q.explanation?.wrongOptionsReason ?? {}).length;
        enrichQuestionWrongReasons(q, subjectId);
        const after = Object.keys(q.explanation?.wrongOptionsReason ?? {}).length;
        if (after) { updated++; optionsUpdated += after; }
      }
      fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n', 'utf8');
    }
  }
  console.log(`已更新 ${updated} 題、${optionsUpdated} 個錯誤選項解析。`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
