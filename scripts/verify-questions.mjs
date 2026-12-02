// 全台六年級題庫完整性與數學公式驗算腳本
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const expectedUnits = {
  chinese: 6,
  english: 6,
  math: 6,
  social: 5,
  science: 6,
};

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`題庫驗證失敗：${msg}`);
  }
}

function validateQuestion(q, fileLabel, seenIds) {
  assert(typeof q.id === 'string' && q.id.length >= 5, `${fileLabel} 缺少有效題目 id`);
  assert(!seenIds.has(q.id), `發現重複題目 ID：${q.id}`);
  seenIds.add(q.id);

  assert(typeof q.question === 'string' && q.question.trim().length > 0, `${q.id} 題幹空白`);
  assert(typeof q.hint === 'string' && q.hint.trim().length > 0, `${q.id} 缺少提示`);
  assert(q.explanation && typeof q.explanation.summary === 'string', `${q.id} 缺少完整解說摘要`);
  assert(Array.isArray(q.explanation.steps) && q.explanation.steps.length >= 1, `${q.id} 缺少解題步驟`);
  assert(typeof q.explanation.whyCorrect === 'string', `${q.id} 缺少正確原因說明`);
  assert(q.explanation.similarQuestion && q.explanation.similarQuestion.options.length >= 2, `${q.id} 缺少相似確認題`);
  assert(q.source && q.source.grade === 6 && q.source.textbook, `${q.id} 缺少六年級教材來源資訊`);

  if (q.type === 'singleChoice' || q.type === 'trueFalse' || q.type === 'listening') {
    assert(Array.isArray(q.options) && q.options.length >= 2, `${q.id} 選擇題選項不足`);
    const ids = q.options.map((o) => o.id);
    const texts = q.options.map((o) => o.text.trim());
    assert(new Set(texts).size === texts.length, `${q.id} 出現重複選項文字`);
    assert(texts.every((text) => !/備選\d+/.test(text)), `${q.id} 含有未完成的備選佔位文字`);
    assert(ids.includes(q.answer.correctOptionId), `${q.id} 正確選項 ${q.answer.correctOptionId} 不在 options 中`);
    for (const opt of q.options) {
      if (opt.id !== q.answer.correctOptionId) {
        const reason = q.explanation.wrongOptionsReason?.[opt.id];
        assert(typeof reason === 'string' && reason.length > 0, `${q.id} 錯誤選項 ${opt.id} 缺少錯誤解說`);
      }
    }
  } else if (q.type === 'fillBlank' || q.type === 'spelling') {
    assert(Array.isArray(q.answer.acceptableText) && q.answer.acceptableText.length >= 1, `${q.id} 缺少標準填空／拼字答案`);
  } else if (q.type === 'ordering') {
    assert(Array.isArray(q.options) && q.options.length >= 3, `${q.id} 排序題項目不足`);
    assert(Array.isArray(q.answer.orderedIds) && q.answer.orderedIds.length === q.options.length, `${q.id} 排序解答數量不符`);
  }
}

function runMathSanityChecks() {
  const mathDir = path.join(rootDir, 'public', 'data', 'subjects', 'math', 'questions');
  const u1 = JSON.parse(fs.readFileSync(path.join(mathDir, 'unit-01.json'), 'utf-8'));
  const u2 = JSON.parse(fs.readFileSync(path.join(mathDir, 'unit-02.json'), 'utf-8'));
  const u3 = JSON.parse(fs.readFileSync(path.join(mathDir, 'unit-03.json'), 'utf-8'));

  // 驗算 U1-Q002: 240 * (1 + 0.5) = 360
  const q1_2 = u1.find((q) => q.id === 'MATH-U01-Q002');
  const ans1_2 = q1_2.options.find((o) => o.id === q1_2.answer.correctOptionId)?.text;
  assert(ans1_2.includes('360'), `MATH-U01-Q002 驗算預期 360，實際為 ${ans1_2}`);

  // 驗算 U2-Q003: 10 * 3.14 = 31.4
  const q2_3 = u2.find((q) => q.id === 'MATH-U02-Q003');
  const ans2_3 = q2_3.options.find((o) => o.id === q2_3.answer.correctOptionId)?.text;
  assert(ans2_3.includes('31.4'), `MATH-U02-Q003 驗算預期 31.4，實際為 ${ans2_3}`);

  // 驗算 U3-Q007: 半徑10, 90度扇形周長 = 10*2*3.14*(90/360) + 20 = 15.7 + 20 = 35.7
  const q3_7 = u3.find((q) => q.id === 'MATH-U03-Q007');
  const ans3_7 = q3_7.options.find((o) => o.id === q3_7.answer.correctOptionId)?.text;
  assert(ans3_7.includes('35.7'), `MATH-U03-Q007 驗算預期 35.7，實際為 ${ans3_7}`);
}

function main() {
  const seenIds = new Set();
  let unitCount = 0;
  let totalUnitQuestions = 0;
  let totalBossQuestions = 0;

  for (const [subjectId, expectedCount] of Object.entries(expectedUnits)) {
    const subDir = path.join(rootDir, 'public', 'data', 'subjects', subjectId);
    const unitsMeta = JSON.parse(fs.readFileSync(path.join(subDir, 'units.json'), 'utf-8'));
    assert(unitsMeta.length === expectedCount, `${subjectId} units.json 應為 ${expectedCount} 個單元`);

    for (let i = 1; i <= expectedCount; i++) {
      const fileName = `unit-${String(i).padStart(2, '0')}.json`;
      const qPath = path.join(subDir, 'questions', fileName);
      assert(fs.existsSync(qPath), `找不到題庫檔案：${qPath}`);
      const list = JSON.parse(fs.readFileSync(qPath, 'utf-8'));
      assert(list.length === 15, `${subjectId}/${fileName} 應固定 15 題，實際為 ${list.length}`);

      const counts = { basic: 0, intermediate: 0, challenge: 0 };
      for (const q of list) {
        counts[q.difficulty] = (counts[q.difficulty] || 0) + 1;
        validateQuestion(q, `${subjectId}/${fileName}`, seenIds);
      }
      assert(counts.basic === 6 && counts.intermediate === 6 && counts.challenge === 3, `${subjectId}/${fileName} 難度比例必須為 6/6/3，實際為 ${JSON.stringify(counts)}`);

      unitCount++;
      totalUnitQuestions += list.length;
    }

    const bossPath = path.join(subDir, 'boss.json');
    assert(fs.existsSync(bossPath), `找不到魔王關題庫：${bossPath}`);
    const bossList = JSON.parse(fs.readFileSync(bossPath, 'utf-8'));
    assert(bossList.length >= 5, `${subjectId}/boss.json 題數不足`);
    for (const bq of bossList) {
      validateQuestion(bq, `${subjectId}/boss.json`, seenIds);
    }
    totalBossQuestions += bossList.length;
  }

  runMathSanityChecks();
  console.log(`✅ 驗證通過！共檢查 ${unitCount} 個學習單元（${totalUnitQuestions} 題）＋ ${totalBossQuestions} 題魔王關，總計 ${totalUnitQuestions + totalBossQuestions} 題全部符合規格且無重複 ID。`);
}

main();
