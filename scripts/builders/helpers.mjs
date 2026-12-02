// 題目資料建構共用輔助函式（確保符合 SRS 4.1、4.5、4.7 規範）

/**
 * 圓周率常數（國小數學標準採用 3.14）
 */
export const PI = 3.14;

/**
 * 四捨五入至指定小數位數
 */
export function roundTo(num, decimals = 2) {
  const factor = Math.pow(10, decimals);
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

/**
 * 格式化數字（去除多餘小數點後的 0）
 */
export function fmt(num) {
  return Number.isInteger(num) ? String(num) : String(roundTo(num, 4));
}

/**
 * 產生包含正確答案與三個不重複合理誘答選項的選擇題選項陣列
 */
export function buildChoiceOptions(correctText, distractors, seed = 0) {
  const uniqueDistractors = [];
  for (const d of distractors) {
    if (d !== correctText && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
  }
  if (uniqueDistractors.length < 3) {
    throw new Error(`題目誘答不足：正確答案「${correctText}」只有 ${uniqueDistractors.length} 個不重複誘答，請補足三個有意義的錯誤選項。`);
  }
  const pool = [
    { text: correctText, isCorrect: true },
    { text: uniqueDistractors[0], isCorrect: false },
    { text: uniqueDistractors[1], isCorrect: false },
    { text: uniqueDistractors[2], isCorrect: false },
  ];
  // 以穩定雜湊旋轉順序，確保正確選項均勻分布在 A/B/C/D
  const shift = Math.abs(seed) % 4;
  const rotated = [...pool.slice(shift), ...pool.slice(0, shift)];
  const labels = ['A', 'B', 'C', 'D'];
  let correctOptionId = 'A';
  const options = rotated.map((item, idx) => {
    const id = labels[idx];
    if (item.isCorrect) correctOptionId = id;
    return { id, text: item.text };
  });
  return { options, correctOptionId };
}

/**
 * 補齊所有錯誤選項的說明字典
 */
export function buildWrongReasons(options, correctOptionId, reasonsByText, fallbackReason) {
  const map = {};
  for (const opt of options) {
    if (opt.id === correctOptionId) continue;
    map[opt.id] = reasonsByText[opt.text] || fallbackReason;
  }
  return map;
}

/**
 * 建立標準題目物件
 */
export function makeQuestion({
  id,
  subjectId,
  unitId,
  knowledgePointId,
  knowledgePointName,
  difficulty,
  type = 'singleChoice',
  question,
  readingPassage,
  audioText,
  media = null,
  options = [],
  answer,
  hint,
  explanation,
  textbook,
  unitName,
  reviewStatus = 'Pending',
  verifiedBy = '待教師／家長核對指定課本原頁',
}) {
  const q = {
    id,
    subjectId,
    unitId,
    knowledgePointId,
    knowledgePointName,
    difficulty,
    type,
    question,
    media,
    options,
    answer,
    hint,
    explanation,
    source: {
      textbook,
      grade: 6,
      unit: unitName,
      version: '1.2.0',
      reviewStatus,
      verifiedBy,
    },
  };
  if (readingPassage) q.readingPassage = readingPassage;
  if (audioText) q.audioText = audioText;
  return q;
}
