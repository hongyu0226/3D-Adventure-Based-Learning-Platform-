// 批次產生五大學科全部 29 個單元與 5 科魔王關卡 JSON 題庫檔
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMathAll } from './builders/math-questions.mjs';
import { buildChineseAll } from './builders/chinese-questions.mjs';
import { buildEnglishAll } from './builders/english-questions.mjs';
import { buildSocialAll } from './builders/social-questions.mjs';
import { buildScienceAll } from './builders/science-questions.mjs';
import { enrichQuestionWrongReasons } from './enrich-wrong-reasons.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const forceOverwrite = process.argv.includes('--force');

function writeSubjectData(subjectId, payload) {
  const baseDir = path.join(rootDir, 'public', 'data', 'subjects', subjectId);
  const qDir = path.join(baseDir, 'questions');
  fs.mkdirSync(qDir, { recursive: true });

  const targets = [...Object.keys(payload.units).map((unitKey) => path.join(qDir, `${unitKey}.json`)), path.join(baseDir, 'boss.json')];
  const existing = targets.filter((target) => fs.existsSync(target));
  if (existing.length && !forceOverwrite) {
    throw new Error(`為避免覆蓋人工編修題庫，已停止產生 ${subjectId}。若確認要覆寫，請加上 --force。`);
  }

  for (const [unitKey, questions] of Object.entries(payload.units)) {
    const outPath = path.join(qDir, `${unitKey}.json`);
    fs.writeFileSync(outPath, JSON.stringify(questions, null, 2), 'utf-8');
  }

  const bossPath = path.join(baseDir, 'boss.json');
  fs.writeFileSync(bossPath, JSON.stringify(payload.boss, null, 2), 'utf-8');
}

function main() {
  const builders = {
    chinese: buildChineseAll(),
    english: buildEnglishAll(),
    math: buildMathAll(),
    social: buildSocialAll(),
    science: buildScienceAll(),
  };

  if (!forceOverwrite) {
    const existingTargets = [];
    for (const [subjectId, payload] of Object.entries(builders)) {
      const baseDir = path.join(rootDir, 'public', 'data', 'subjects', subjectId);
      for (const unitKey of Object.keys(payload.units)) {
        const target = path.join(baseDir, 'questions', `${unitKey}.json`);
        if (fs.existsSync(target)) existingTargets.push(target);
      }
      const bossTarget = path.join(baseDir, 'boss.json');
      if (fs.existsSync(bossTarget)) existingTargets.push(bossTarget);
    }
    if (existingTargets.length) {
      throw new Error(`偵測到 ${existingTargets.length} 個既有題庫檔案。為避免覆蓋人工編修內容，預設停止寫入；確認後請使用 --force。`);
    }
  }

  let totalUnits = 0;
  let totalQuestions = 0;
  let totalBoss = 0;

  for (const [subjectId, payload] of Object.entries(builders)) {
    for (const questions of [...Object.values(payload.units), payload.boss]) {
      for (const question of questions) enrichQuestionWrongReasons(question, subjectId);
    }
    writeSubjectData(subjectId, payload);
    const unitKeys = Object.keys(payload.units);
    totalUnits += unitKeys.length;
    for (const key of unitKeys) {
      totalQuestions += payload.units[key].length;
    }
    totalBoss += payload.boss.length;
  }

  console.log(`已成功產出 ${totalUnits} 個學習單元共 ${totalQuestions} 題，以及 ${totalBoss} 題魔王關綜合題組！`);
}

main();
