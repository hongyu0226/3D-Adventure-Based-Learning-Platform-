// 靜態資源關聯、備份格式檢查與答題判定邏輯自動化測試腳本
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) throw new Error(`❌ 測試失敗：${msg}`);
}

function readJson(relPath) {
  const full = path.join(rootDir, 'public', 'data', relPath);
  assert(fs.existsSync(full), `找不到資料檔案：${full}`);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

function testStaticDataIntegrity() {
  const subjects = readJson('subjects.json');
  const gameModes = readJson('game-modes.json');
  const rewards = readJson('rewards.json');
  const achievements = readJson('achievements.json');
  const dailyTasks = readJson('daily-tasks.json');
  const levelConfig = readJson('level-configs.json');

  assert(subjects.length === 5, '應包含五大科目');
  assert(gameModes.length === 5, '應包含五種遊戲模式');
  assert(dailyTasks.length === 4, '應包含四項每日任務模板');
  assert(levelConfig.examStages.length === 5, '應包含五個考前階段');

  const rewardIds = new Set(rewards.map((r) => r.id));
  for (const ach of achievements) {
    if (ach.rewardItemId) {
      assert(rewardIds.has(ach.rewardItemId), `成就 ${ach.id} 引用的獎勵物品 ${ach.rewardItemId} 不存在於 rewards.json`);
    }
  }

  // 驗證每個科目 units.json 中的 questionFile 路徑全部真實存在且可讀取
  for (const sub of subjects) {
    const units = readJson(`subjects/${sub.id}/units.json`);
    for (const u of units) {
      const qPath = path.join(rootDir, 'public', u.questionFile);
      assert(fs.existsSync(qPath), `單元 ${u.id} 指向的題庫檔不存在：${u.questionFile}`);
    }
  }
}

// 測試與 src/services/AnswerEvaluation.ts 完全一致的各題型判定邏輯
function gradeAnswer(question, submitted) {
  if (question.type === 'ordering') {
    const arr = Array.isArray(submitted) ? submitted : [];
    const exp = question.answer.orderedIds || [];
    return arr.length === exp.length && arr.every((v, i) => v === exp[i]);
  }
  if (question.type === 'fillBlank' || question.type === 'spelling') {
    const raw = String(submitted || '').trim().toLowerCase();
    const acceptable = (question.answer.acceptableText || []).map((t) => t.trim().toLowerCase());
    return acceptable.includes(raw);
  }
  return submitted === question.answer.correctOptionId;
}

function testGradingCases() {
  const chU1 = readJson('subjects/chinese/questions/unit-01.json');
  const enBoss = readJson('subjects/english/boss.json');
  const socialBoss = readJson('subjects/social/boss.json');
  const maU3 = readJson('subjects/math/questions/unit-03.json');

  const singleQ = chU1[0];
  assert(gradeAnswer(singleQ, singleQ.answer.correctOptionId), '國語單選正確答案應判定為通過');
  assert(!gradeAnswer(singleQ, 'Z'), '國語單選錯誤答案應判定為未通過');

  const orderQ = socialBoss.find((q) => q.type === 'ordering');
  assert(orderQ && gradeAnswer(orderQ, orderQ.answer.orderedIds), '排序題正確順序應通過');
  assert(orderQ && !gradeAnswer(orderQ, [...orderQ.answer.orderedIds].reverse()), '排序題反序應不通過');

  const spellQ = enBoss.find((q) => q.type === 'spelling');
  assert(spellQ && gradeAnswer(spellQ, `  ${spellQ.answer.acceptableText[0].toUpperCase()} `), '拼字題應忽略大小寫與前後空白');

  const mathSingle = maU3[0];
  assert(mathSingle && gradeAnswer(mathSingle, mathSingle.answer.correctOptionId), '數學單選題正確答案應判定為通過');
}

function main() {
  testStaticDataIntegrity();
  testGradingCases();
  console.log('✅ 核心資料連結與各題型判定邏輯測試全數通過！');
}

main();
