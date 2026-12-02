// 直接執行正式 RewardService.ts，驗證連續登入日計算。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../src/services/RewardService.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const { computeAchievementProgress } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const key = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const today = new Date();
const dates = [0, 1, 2].map((offset) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset); return key(d); });
const save = { activeDates: dates, dailyTaskState: { tasks: [] } };
assert.equal(computeAchievementProgress(save, 'streakDays'), 3);
const broken = { ...save, activeDates: [dates[0], dates[2]] };
assert.equal(computeAchievementProgress(broken, 'streakDays'), 1);
const yesterdayOnly = { ...save, activeDates: [dates[1]] };
assert.equal(computeAchievementProgress(yesterdayOnly, 'streakDays'), 1);
console.log('正式 RewardService.ts 連續登入測試通過（連續、斷日及昨日登入）。');
