import { loadStandaloneTs } from './load-standalone-ts.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('.');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const walkJson = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return walkJson(full);
  return entry.isFile() && entry.name.endsWith('.json') ? [full] : [];
});

const dataFiles = walkJson(path.join(root, 'public/data/subjects')).filter((f) => /questions[\/](unit-\d+)\.json$/.test(f.split(path.sep).join('/')) || /subjects[\/][^\/]+[\/]boss\.json$/.test(f.split(path.sep).join('/')));
let questionCount = 0;
let wrongReasonCount = 0;
const errors = [];
for (const file of dataFiles) {
  const questions = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const question of questions) {
    questionCount += 1;
    const options = question.options ?? [];
    const correctId = question.answer?.correctOptionId;
    if (!['singleChoice', 'trueFalse', 'listening'].includes(question.type)) continue;
    const wrong = options.filter((option) => option.id !== correctId);
    const reasons = question.explanation?.wrongOptionsReason ?? {};
    for (const option of wrong) {
      const reason = reasons[option.id];
      if (!reason || !reason.trim()) errors.push(`${question.id}: missing explanation for ${option.id}`);
      else wrongReasonCount += 1;
    }
    const perQuestion = wrong.map((option) => reasons[option.id]).filter(Boolean);
    if (new Set(perQuestion).size !== perQuestion.length) errors.push(`${question.id}: repeated wrong-option explanation`);
    for (const review of question.learningAnimation?.optionReview ?? []) {
      if (reasons[review.id] && review.reason !== reasons[review.id]) errors.push(`${question.id}: animation reason differs for ${review.id}`);
    }
  }
}

const repo = read('src/services/QuestionRepository.ts');
const game = read('src/state/GameContext.tsx');
assert.match(repo, /getBossQuestions\(subjectId: SubjectId\)/, 'boss quiz should use repository entry flow');
assert.match(repo, /return this\.shuffleForEntry\(all, `\$\{subjectId\}:boss`\)/, 'boss questions should be shuffled and first-question protected');
assert.match(repo, /return this\.shuffleForEntry\(pool, `\$\{subjectId\}:\$\{unitId\}:\$\{mode\}`\)/, 'unit questions should use shuffle and first-question protection');
assert.match(repo, /return this\.shuffleForEntry\(selected, `mock:/, 'mock exam should use shuffle and first-question protection');
assert.match(game, /QuestionRepository\.getBossQuestions\(subjectId\)/, 'boss quiz must call the protected repository method');
assert.doesNotMatch(game, /shuffleQuestions\(await ContentLoader\.loadBossQuestions/, 'boss quiz must not bypass repository');

const detective = read('src/components/modes/DetectiveModeView.tsx');
assert.match(detective, /question\.readingPassage/);
assert.match(detective, /question\.hint/);
assert.match(detective, /question\.knowledgePointName/);
assert.match(detective, /question\.id/);
assert.doesNotMatch(detective, /clueProfiles|clueProfile/, 'detective clues should no longer use a few fixed keyword templates');
const quiz = read('src/components/screens/QuizExperienceScreen.tsx');
assert.match(quiz, /key=\{currentQ\.id\} question=\{currentQ\}/, 'detective panel should reset per question');
assert.match(quiz, /要暫時離開冒險嗎/);
assert.match(quiz, /離開不會判定通關/);
assert.match(quiz, /exitQuizToChapterOrLobby\(\)/);
const { canSettleQuiz } = await loadStandaloneTs('../src/data/eggyStageMatrix.ts');
assert.equal(canSettleQuiz(false, false, false, 0, 6), true);
assert.equal(canSettleQuiz(true, false, false, 6, 6), false);
assert.equal(canSettleQuiz(true, false, true, 0, 6), true);
assert.equal(canSettleQuiz(true, true, true, 5, 6), false);
assert.equal(canSettleQuiz(true, true, false, 6, 6), true);
assert.match(quiz, /completeQuizSession\(\{/, 'settlement/reward path should remain separate');
assert.match(quiz, /flex flex-col overflow-hidden bg-gradient-to-b/, 'quiz layout should use a responsive column container');
assert.match(quiz, /flex flex-col sm:flex-row sm:items-center sm:justify-between/, 'top controls should reflow on narrow screens');
assert.match(quiz, /flex-1 min-h-0 overflow-y-auto/, 'question content should flex below the measured top bar');
assert.doesNotMatch(quiz, /h-\[calc\(100%-64px\)\]/, 'fixed header subtraction should be removed');

const stage = read('src/components/three/EggyPartyStage3D.tsx');
assert.match(stage, /cameraGoalRef = useRef/);
assert.match(stage, /cameraLookTargetRef = useRef/);
assert.match(stage, /1 - Math\.exp\(-\(isHex \? 11 : 9\) \* dt\)/, 'camera follow should be frame-rate independent');
assert.doesNotMatch(stage, /camera\.position\.lerp\(cameraGoal, 0\.16\)/, 'old frame-rate-dependent camera follow should be removed');

if (errors.length) {
  console.error(errors.slice(0, 80).join('\n'));
  console.error(`Total data errors: ${errors.length}`);
  process.exit(1);
}
console.log(`✅ User-request regression checks passed: ${questionCount} questions, ${wrongReasonCount} option-specific explanations, repository randomization, detective clue data, mission/exit separation, camera follow and responsive quiz layout.`);
