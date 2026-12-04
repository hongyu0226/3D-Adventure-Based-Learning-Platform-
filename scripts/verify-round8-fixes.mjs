import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('public/data/subjects');
function find(subject, file, id) {
  const items = JSON.parse(fs.readFileSync(path.join(root, subject, file), 'utf8'));
  const question = items.find((item) => item.id === id);
  assert.ok(question, `Missing ${id}`);
  assert.equal(question.source?.reviewStatus, 'Pending', `${id}: preserve Pending source status`);
  return question;
}
function checkWrongReasons(question) {
  const correct = question.answer.correctOptionId;
  const wrongIds = question.options.map((option) => option.id).filter((id) => id !== correct);
  for (const id of wrongIds) assert.ok(question.explanation.wrongOptionsReason?.[id]?.trim(), `${question.id}: missing explanation for ${id}`);
}

const socialRights = find('social', 'questions/unit-04.json', 'SOCI-U04-Q014');
assert.doesNotMatch(socialRights.question, /113/);
assert.equal(socialRights.answer.correctOptionId, 'A');
assert.match(socialRights.question, /權益受到影響/);
checkWrongReasons(socialRights);

const socialRules = find('social', 'questions/unit-04.json', 'SOCI-U04-Q016');
assert.doesNotMatch(socialRules.question, /法規位階|憲法/);
assert.match(socialRules.question, /值日規範/);
assert.equal(socialRules.answer.correctOptionId, 'A');
checkWrongReasons(socialRules);

const fish = find('science', 'questions/unit-02.json', 'SCIE-U02-Q015');
assert.match(fish.options.find((option) => option.id === fish.answer.correctOptionId).text, /魚類用鰓從水中取得溶解氧/);
assert.doesNotMatch(fish.explanation.summary, /鰓絲/);
checkWrongReasons(fish);

const wire = find('science', 'questions/unit-06.json', 'SCIE-U06-Q006');
assert.doesNotMatch(wire.question, /20\s*公分/);
assert.match(wire.question, /逐漸增加導線與指北針的距離/);
assert.equal(wire.answer.correctOptionId, 'A');
checkWrongReasons(wire);

console.log('Round 8 content fixes passed: 2 social questions and 2 science questions remain in the specified curriculum framing with aligned explanations.');
