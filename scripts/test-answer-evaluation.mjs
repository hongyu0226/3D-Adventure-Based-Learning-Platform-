// 直接載入正式 AnswerEvaluation.ts，避免測試重新複製一份評分邏輯。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../src/services/AnswerEvaluation.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`;
const { evaluateQuestionAnswer, formatCorrectAnswerText } = await import(moduleUrl);

const base = { options: [{ id: 'A', text: 'one' }, { id: 'B', text: 'two' }], answer: { correctOptionId: 'B' } };
assert.equal(evaluateQuestionAnswer({ ...base, type: 'singleChoice' }, 'B').isCorrect, true);
assert.equal(evaluateQuestionAnswer({ ...base, type: 'trueFalse' }, 'A').isCorrect, false);
assert.equal(evaluateQuestionAnswer({ ...base, type: 'listening' }, 'B').normalizedText, 'B. two');
assert.equal(evaluateQuestionAnswer({ ...base, type: 'fillBlank', answer: { acceptableText: ['Hello'] } }, ' hello ').isCorrect, true);
assert.equal(evaluateQuestionAnswer({ ...base, type: 'spelling', answer: { acceptableText: ['World'] } }, 'WORLD').isCorrect, true);
const ordering = { ...base, type: 'ordering', answer: { orderedIds: ['A', 'B'] } };
assert.equal(evaluateQuestionAnswer(ordering, ['A', 'B']).isCorrect, true);
assert.equal(evaluateQuestionAnswer(ordering, ['B', 'A']).isCorrect, false);
assert.equal(formatCorrectAnswerText(ordering), 'one → two');
console.log('正式 AnswerEvaluation.ts 測試通過（6 種題型與答案格式化）。');
