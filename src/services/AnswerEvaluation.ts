import { QuestionItem } from '../types/learniverse';

/**
 * 統一答案判定模組（依題型進行標準比對，不受大小寫或前後空白影響）
 */
export function evaluateQuestionAnswer(
  question: QuestionItem,
  submitted: string | string[]
): { isCorrect: boolean; normalizedText: string } {
  if (question.type === 'ordering') {
    const arr = Array.isArray(submitted) ? submitted : submitted.split(',').filter(Boolean);
    const expected = question.answer.orderedIds || [];
    const isCorrect =
      arr.length === expected.length && arr.every((val, idx) => val === expected[idx]);
    return { isCorrect, normalizedText: arr.join(' → ') };
  }

  if (question.type === 'multipleChoice') {
    const arr = Array.isArray(submitted) ? [...submitted].sort() : [submitted];
    const expected = [...(question.answer.correctOptionIds || [])].sort();
    const isCorrect =
      arr.length === expected.length && arr.every((val, idx) => val === expected[idx]);
    return { isCorrect, normalizedText: arr.join(', ') };
  }

  if (question.type === 'fillBlank' || question.type === 'spelling') {
    const raw = (Array.isArray(submitted) ? submitted[0] || '' : submitted).trim().toLowerCase();
    const acceptable = (question.answer.acceptableText || []).map((t) => t.trim().toLowerCase());
    const isCorrect = acceptable.includes(raw);
    return { isCorrect, normalizedText: Array.isArray(submitted) ? submitted.join('') : submitted.trim() };
  }

  // 單選、是非、聽音選字
  const rawId = Array.isArray(submitted) ? submitted[0] || '' : submitted;
  const isCorrect = rawId === question.answer.correctOptionId;
  const matchedOpt = question.options.find((o) => o.id === rawId);
  return {
    isCorrect,
    normalizedText: matchedOpt ? `${matchedOpt.id}. ${matchedOpt.text}` : rawId,
  };
}

/**
 * 取得題目的正確答案人類可讀文字
 */
export function formatCorrectAnswerText(question: QuestionItem): string {
  if (question.type === 'ordering') {
    const map = new Map(question.options.map((o) => [o.id, o.text]));
    return (question.answer.orderedIds || []).map((id) => map.get(id) || id).join(' → ');
  }
  if (question.type === 'fillBlank' || question.type === 'spelling') {
    return (question.answer.acceptableText || [])[0] || '';
  }
  if (question.type === 'multipleChoice') {
    return (question.answer.correctOptionIds || [])
      .map((id) => question.options.find((o) => o.id === id)?.text || id)
      .join('、');
  }
  const opt = question.options.find((o) => o.id === question.answer.correctOptionId);
  return opt ? `${opt.id}. ${opt.text}` : question.answer.correctOptionId || '';
}
