import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('public/data/subjects/english');
const questionDir = path.join(root, 'questions');
const files = fs.readdirSync(questionDir).filter((name) => name.endsWith('.json'));
const questions = files.flatMap((name) => JSON.parse(fs.readFileSync(path.join(questionDir, name), 'utf8')));
const boss = JSON.parse(fs.readFileSync(path.join(root, 'boss.json'), 'utf8'));
questions.push(...boss);
const listening = questions.filter((question) => question.type === 'listening');
const withAudioText = questions.filter((question) => typeof question.audioText === 'string' && question.audioText.trim());

assert.equal(listening.length, 4, `Expected 4 English listening questions, found ${listening.length}`);
assert.equal(withAudioText.length, 120, `Expected 120 English questions with audioText, found ${withAudioText.length}`);
assert.ok(questions.filter((question) => question.type === 'listening').every((question) => withAudioText.includes(question)),
  'Every listening-type question must have audioText');

for (const question of withAudioText) {
  assert.match(question.source?.verifiedBy ?? '', /瀏覽器語音合成（TTS）|瀏覽器語音合成/, `${question.id}: disclose TTS source for every playable English item`);
  assert.equal(question.media, null, `${question.id}: no linked original audio asset is present`);
}
const adventurePanel = fs.readFileSync(path.resolve('src/components/modes/TreasureEscapeModeView.tsx'), 'utf8');
assert.match(adventurePanel, /question\.audioText &&/, 'English adventure panel must expose playback for every item with audioText');
assert.match(adventurePanel, /播放／重播英語語音/, 'English adventure panel must offer replay');
assert.match(adventurePanel, /非教材原版音檔/, 'English adventure panel must disclose that TTS is not original textbook audio');
for (const question of listening) {
  assert.equal(typeof question.audioText, 'string', `${question.id}: missing audioText`);
  assert.ok(question.audioText.trim().length > 0, `${question.id}: audioText is empty`);
  assert.equal(question.source?.reviewStatus, 'Pending', `${question.id}: do not mark source as textbook-verified`);
  assert.match(question.source?.verifiedBy ?? '', /瀏覽器語音合成（TTS）|瀏覽器語音合成/, `${question.id}: disclose browser TTS source`);
  assert.equal(question.media, null, `${question.id}: do not imply an original media file exists`);
  const correctId = question.answer?.correctOptionId;
  const correctOption = question.options?.find((option) => option.id === correctId);
  assert.ok(correctOption, `${question.id}: correct answer option is missing`);

  if (question.id !== 'ENGL-BOSS-Q005') {
    assert.equal(question.audioText.trim().toLowerCase(), correctOption.text.trim().toLowerCase(),
      `${question.id}: spoken word must exactly match the correct answer`);
  }
}

const farmFood = questions.find((question) => question.id === 'ENGL-U04-Q018');
assert.match(farmFood.audioText, /whole-grain bread/i);
assert.match(farmFood.audioText, /eggs from a cage-free farm/i);
const eggQuantity = questions.find((question) => question.id === 'ENGL-U05-Q016');
assert.equal(eggQuantity.audioText, 'How many eggs do you need? I need four eggs.');
assert.match(eggQuantity.explanation.wrongOptionsReason.B, /複數/);
assert.match(eggQuantity.explanation.wrongOptionsReason.C, /I need/);
assert.match(eggQuantity.explanation.wrongOptionsReason.D, /many/);
const breakfastDialogue = questions.find((question) => question.id === 'ENGL-U06-Q020');
assert.match(breakfastDialogue.explanation.wrongOptionsReason.B, /Where do you like/);
assert.match(breakfastDialogue.explanation.wrongOptionsReason.C, /I am breakfast/);
assert.match(breakfastDialogue.explanation.wrongOptionsReason.D, /How old is cereal/);

const bossListening = listening.find((question) => question.id === 'ENGL-BOSS-Q005');
assert.ok(bossListening, 'Missing ENGL-BOSS-Q005');
assert.match(bossListening.question, /Listen to the speaker/i, 'Boss prompt must accurately describe the single-speaker audio');
assert.doesNotMatch(bossListening.question, /dialogue/i, 'Single-speaker audio must not be described as a dialogue');
assert.match(bossListening.audioText, /two boxes of eggs/i, 'Audio must state the required quantity');
assert.match(bossListening.audioText, /sixty dollars/i, 'Audio must state the total price');
assert.equal(bossListening.answer.correctOptionId, 'A', 'Boss answer must match two boxes and sixty dollars');
assert.match(bossListening.options.find((option) => option.id === 'A').text, /Two boxes; NT\$60 in total/i);

console.log(`English audio checks passed: ${listening.length} listening questions and ${withAudioText.length} English questions with audioText; TTS source is disclosed; answer/audio alignment checks passed.`);
