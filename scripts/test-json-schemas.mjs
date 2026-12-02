// 執行正式 Zod Schema 與 JsonValidator，逐份驗證實際教材 JSON。
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const typeTemp = new URL('../src/types/__schema_test_temp.mjs', import.meta.url);
const validatorTemp = new URL('../src/services/__schema_test_temp.mjs', import.meta.url);
try {
  const typeSource = fs.readFileSync(new URL('../src/types/learniverse.ts', import.meta.url), 'utf8');
  const typeJs = ts.transpileModule(typeSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
  fs.writeFileSync(typeTemp, typeJs);
  const validatorSource = fs.readFileSync(new URL('../src/services/JsonValidator.ts', import.meta.url), 'utf8');
  const validatorJs = ts.transpileModule(validatorSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText
    .replace("from '../types/learniverse'", "from '../types/__schema_test_temp.mjs'");
  fs.writeFileSync(validatorTemp, validatorJs);

  const { validateQuestionsPayload, validateSubjectsPayload, validateUnitsPayload } = await import(validatorTemp.href);
  const subjects = JSON.parse(fs.readFileSync(new URL('../public/data/subjects.json', import.meta.url), 'utf8'));
  const subjectResult = validateSubjectsPayload(subjects);
  if (!subjectResult.ok) throw new Error(subjectResult.errorMessage);
  let questionCount = 0;
  for (const subject of subjects) {
    const base = new URL(`../public/data/subjects/${subject.id}/`, import.meta.url);
    const units = JSON.parse(fs.readFileSync(new URL('units.json', base), 'utf8'));
    const unitResult = validateUnitsPayload(units, subject.id);
    if (!unitResult.ok) throw new Error(unitResult.errorMessage);
    for (const unit of units) {
      const questions = JSON.parse(fs.readFileSync(new URL(`../public/${unit.questionFile}`, import.meta.url), 'utf8'));
      const result = validateQuestionsPayload(questions, `${subject.id}/${unit.id}`);
      if (!result.ok) throw new Error(result.errorMessage);
      questionCount += result.data.length;
    }
    const boss = JSON.parse(fs.readFileSync(new URL(`../public/data/subjects/${subject.id}/boss.json`, import.meta.url), 'utf8'));
    const bossResult = validateQuestionsPayload(boss, `${subject.id}/boss`);
    if (!bossResult.ok) throw new Error(bossResult.errorMessage);
    questionCount += bossResult.data.length;
  }
  console.log(`正式 Zod Schema 驗證通過：${subjects.length} 科、29 單元、${questionCount} 題。`);
} finally {
  fs.rmSync(typeTemp, { force: true });
  fs.rmSync(validatorTemp, { force: true });
}
