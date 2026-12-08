// 直接執行正式 RewardService.ts，驗證連續登入日計算。
import assert from 'node:assert/strict';
import { loadStandaloneTs } from './load-standalone-ts.mjs';
const { computeAchievementProgress, countAnswer } = await loadStandaloneTs('../src/services/RewardService.ts');
const key = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const today = new Date();
const dates = [0, 1, 2].map((offset) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset); return key(d); });
const save = { activeDates: dates, dailyTaskState: { tasks: [] } };
assert.equal(computeAchievementProgress(save, 'streakDays'), 3);
const broken = { ...save, activeDates: [dates[0], dates[2]] };
assert.equal(computeAchievementProgress(broken, 'streakDays'), 1);
const yesterdayOnly = { ...save, activeDates: [dates[1]] };
assert.equal(computeAchievementProgress(yesterdayOnly, 'streakDays'), 1);
console.log('正式 RewardService.ts 連續學習日期計算測試通過（連續、斷日及昨日登入）。');

let totals = {};
for (let index = 0; index < 1000; index++) {
  totals = countAnswer(totals, { subjectId: 'math', isCorrectFinal: index % 2 === 0, usedHint: index % 4 === 0 });
}
const history = { answerTotals: totals, answerRecords: Array(600) };
assert.equal(computeAchievementProgress(history, 'questionsAnswered'), 1000);
assert.equal(computeAchievementProgress(history, 'correctAnswers'), 500);
assert.equal(computeAchievementProgress(history, 'noHintCorrectAnswers'), 250);
assert.equal(computeAchievementProgress(history, 'subjectCorrectAnswers', 'math'), 500);
