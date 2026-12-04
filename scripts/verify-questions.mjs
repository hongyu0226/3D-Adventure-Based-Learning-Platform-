// LEARNIVERSE 42 子單元題庫驗證：840 題一般題 + 30 題 Boss 題。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const expectedUnits = { chinese: 10, english: 7, math: 13, social: 6, science: 6 };
const expectedBossPerSubject = 6;
const targetDifficulty = { basic: 6, intermediate: 8, challenge: 6 };

function assert(condition, message) {
  if (!condition) throw new Error(`題庫驗證失敗：${message}`);
}

function validateQuestion(q, fileLabel, seenIds, knowledgePointIds, checkPending = false) {
  assert(typeof q.id === 'string' && q.id.length >= 5, `${fileLabel} 缺少有效題目 id`);
  assert(!seenIds.has(q.id), `發現重複題目 ID：${q.id}`);
  seenIds.add(q.id);
  assert(typeof q.question === 'string' && q.question.trim().length > 0, `${q.id} 題幹空白`);
  assert(typeof q.hint === 'string' && q.hint.trim().length > 0, `${q.id} 缺少提示`);
  assert(q.explanation && typeof q.explanation.summary === 'string' && q.explanation.summary.trim(), `${q.id} 缺少解說摘要`);
  assert(Array.isArray(q.explanation.steps) && q.explanation.steps.length >= 1, `${q.id} 缺少解題步驟`);
  assert(typeof q.explanation.whyCorrect === 'string' && q.explanation.whyCorrect.trim(), `${q.id} 缺少正確原因說明`);
  assert(q.explanation.similarQuestion && q.explanation.similarQuestion.options.length >= 2, `${q.id} 缺少相似確認題`);
  assert(q.explanation.similarQuestion.options.some((o) => o.id === q.explanation.similarQuestion.correctOptionId), `${q.id} 相似確認題正解不在選項中`);
  assert(q.source && q.source.grade === 6 && q.source.textbook && q.source.unit && q.source.version, `${q.id} 缺少教材來源欄位`);
  if (checkPending) assert(q.source.reviewStatus === 'Pending', `${q.id} 新題狀態應保持 Pending，實際為 ${q.source.reviewStatus}`);
  if (knowledgePointIds) assert(knowledgePointIds.has(q.knowledgePointId), `${q.id} 的 knowledgePointId 不存在於單元目錄：${q.knowledgePointId}`);

  if (q.type === 'listening') {
    assert(typeof q.audioText === 'string' && q.audioText.trim().length > 0, `${q.id} 聽力題缺少可播放的 audioText`);
  }

  if (q.type === 'singleChoice' || q.type === 'trueFalse' || q.type === 'listening') {
    assert(Array.isArray(q.options) && q.options.length === 4, `${q.id} 選擇題應有 4 個選項`);
    const ids = q.options.map((o) => o.id);
    const texts = q.options.map((o) => o.text.trim());
    assert(new Set(ids).size === ids.length, `${q.id} 選項 ID 重複`);
    assert(new Set(texts).size === texts.length, `${q.id} 出現重複選項文字`);
    assert(ids.includes(q.answer.correctOptionId), `${q.id} 正確選項 ${q.answer.correctOptionId} 不在 options 中`);
    for (const option of q.options) {
      assert(typeof option.text === 'string' && option.text.trim(), `${q.id} 有空白選項`);
      if (option.id !== q.answer.correctOptionId) {
        assert(typeof q.explanation.wrongOptionsReason?.[option.id] === 'string' && q.explanation.wrongOptionsReason[option.id].trim(), `${q.id} 錯誤選項 ${option.id} 缺少說明`);
      }
    }
  }
}

function answerText(q) {
  return q.options.find((o) => o.id === q.answer.correctOptionId)?.text ?? '';
}

function runMathSanityChecks() {
  const dir = path.join(rootDir, 'public/data/subjects/math/questions');
  const cases = [
    ['unit-01.json', 'MATH-U01-Q001', '120'],
    ['unit-02.json', 'MATH-U02-Q001', '20'],
    ['unit-03.json', 'MATH-U03-Q001', '直徑'],
    ['unit-04.json', 'MATH-U04-Q001', '31.4'],
    ['unit-05.json', 'MATH-U05-Q001', '四分之一'],
    ['unit-05.json', 'MATH-U05-Q003', '10.99'],
    ['unit-06.json', 'MATH-U06-Q001', '157'],
    ['unit-06.json', 'MATH-U06-Q016', '100.48'],
    ['unit-07.json', 'MATH-U07-Q001', '2 倍'],
    ['unit-08.json', 'MATH-U08-Q001', '6 格'],
    ['unit-09.json', 'MATH-U09-Q001', '100 公分'],
    ['unit-10.json', 'MATH-U10-Q001', '7'],
    ['unit-10.json', 'MATH-U10-Q007', '5 盞'],
    ['unit-10.json', 'MATH-U10-Q016', '7 個'],
    ['unit-10.json', 'MATH-U10-Q020', '16 個'],
    ['unit-11.json', 'MATH-U11-Q001', '15'],
    ['unit-11.json', 'MATH-U11-Q003', '162'],
    ['unit-11.json', 'MATH-U11-Q015', '26'],
    ['unit-11.json', 'MATH-U11-Q004', '8'],
    ['unit-11.json', 'MATH-U11-Q007', '42'],
    ['unit-11.json', 'MATH-U11-Q014', '2'],
    ['unit-11.json', 'MATH-U11-Q016', '125'],
    ['unit-11.json', 'MATH-U11-Q018', '21'],
    ['unit-12.json', 'MATH-U12-Q001', '6 種'],
    ['unit-12.json', 'MATH-U12-Q002', '12 種'],
    ['unit-12.json', 'MATH-U12-Q010', '35 種'],
    ['unit-12.json', 'MATH-U12-Q012', '70 種'],
    ['unit-13.json', 'MATH-U13-Q001', '19'],
    ['unit-13.json', 'MATH-U13-Q003', '30 人'],
    ['unit-13.json', 'MATH-U13-Q007', '19'],
  ];
  for (const [file, id, expected] of cases) {
    const questions = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const question = questions.find((q) => q.id === id);
    assert(question, `數學驗算找不到 ${id}`);
    assert(answerText(question).includes(expected), `${id} 答案應包含「${expected}」，實際為「${answerText(question)}」`);
  }
}

function main() {
  const seenIds = new Set();
  let unitCount = 0;
  let totalGeneral = 0;
  let totalBoss = 0;
  const subjectCounts = {};

  for (const [subjectId, expectedCount] of Object.entries(expectedUnits)) {
    const subjectDir = path.join(rootDir, 'public/data/subjects', subjectId);
    const units = JSON.parse(fs.readFileSync(path.join(subjectDir, 'units.json'), 'utf8'));
    assert(units.length === expectedCount, `${subjectId} 應有 ${expectedCount} 個單元，實際 ${units.length}`);
    const actualFiles = fs.readdirSync(path.join(subjectDir, 'questions')).filter((f) => /^unit-\d+\.json$/.test(f)).sort();
    assert(actualFiles.length === expectedCount, `${subjectId} 一般題檔案數應為 ${expectedCount}，實際 ${actualFiles.length}`);
    let subjectGeneral = 0;
    for (let i = 1; i <= expectedCount; i++) {
      const unit = units[i - 1];
      assert(unit.order === i, `${subjectId} 單元排序錯誤：第 ${i} 筆 order=${unit.order}`);
      assert(unit.id === `${subjectId}-unit-${String(i).padStart(2,'0')}`, `${subjectId} 單元 ID 不符合預期：${unit.id}`);
      const fileName = `unit-${String(i).padStart(2, '0')}.json`;
      const list = JSON.parse(fs.readFileSync(path.join(subjectDir, 'questions', fileName), 'utf8'));
      assert(list.length === 20, `${subjectId}/${fileName} 應恰好 20 題，實際 ${list.length}`);
      const counts = { basic: 0, intermediate: 0, challenge: 0 };
      const stems = new Set();
      const knowledgePointIds = new Set(unit.knowledgePoints.map((kp) => kp.id));
      for (const q of list) {
        counts[q.difficulty] = (counts[q.difficulty] || 0) + 1;
        assert(!stems.has(q.question.trim()), `${q.id} 同單元有完全相同的重複題幹`);
        stems.add(q.question.trim());
        validateQuestion(q, `${subjectId}/${fileName}`, seenIds, knowledgePointIds, true);
      }
      assert(JSON.stringify(counts) === JSON.stringify(targetDifficulty), `${subjectId}/${fileName} 難度須 6/8/6，實際 ${JSON.stringify(counts)}`);
      subjectGeneral += list.length;
      unitCount++;
    }
    const bossPath = path.join(subjectDir, 'boss.json');
    const boss = JSON.parse(fs.readFileSync(bossPath, 'utf8'));
    assert(boss.length === expectedBossPerSubject, `${subjectId}/boss.json 應保留 ${expectedBossPerSubject} 題，實際 ${boss.length}`);
    for (const q of boss) validateQuestion(q, `${subjectId}/boss.json`, seenIds, null, false);
    totalGeneral += subjectGeneral;
    totalBoss += boss.length;
    subjectCounts[subjectId] = { units: units.length, general: subjectGeneral, boss: boss.length };
  }
  assert(unitCount === 42, `單元總數應為 42，實際 ${unitCount}`);
  assert(totalGeneral === 840, `一般題總數應為 840，實際 ${totalGeneral}`);
  assert(totalBoss === 30, `Boss 題總數應為 30，實際 ${totalBoss}`);
  assert(totalGeneral + totalBoss === 870, `總題數應為 870，實際 ${totalGeneral + totalBoss}`);
  runMathSanityChecks();
  console.log('✅ 題庫結構與數量驗證通過：42 單元、840 一般題、30 Boss 題、合計 870 題。');
  console.log('✅ 每單元 20 題且難度精確符合 6/8/6；題目 ID、選項、正解、解析、知識點和來源狀態檢查通過。');
  console.log('✅ 數學關鍵計算抽查通過。');
  console.log(JSON.stringify(subjectCounts));
}

main();
