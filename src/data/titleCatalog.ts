import type { TitleDefinition, TitleVisualStyle } from '../types/learniverse';

export const STARTER_TITLE_ID = 'title_newcomer';

// 頭銜視覺不以稀有度決定：每款頭銜都有自己的徽章主色、光暈與框形。
const visuals: Record<string, TitleVisualStyle> = {
  title_newcomer: { accentColor: '#73B85A', glowColor: '#B9EE84', frameStyle: 'rounded' },
  title_first_voyage: { accentColor: '#2D9CCB', glowColor: '#91E4FF', frameStyle: 'medallion' },
  title_quiz_scout: { accentColor: '#26A99B', glowColor: '#8FF5DA', frameStyle: 'hex' },
  title_quiz_veteran: { accentColor: '#5479C8', glowColor: '#A9C8FF', frameStyle: 'shield' },
  title_quiz_legend: { accentColor: '#8755D8', glowColor: '#D2A7FF', frameStyle: 'diamond' },
  title_unit_pioneer: { accentColor: '#CE9440', glowColor: '#FFE19A', frameStyle: 'medallion' },
  title_unit_champion: { accentColor: '#DC704B', glowColor: '#FFC09B', frameStyle: 'shield' },
  title_unit_legend: { accentColor: '#BD4F85', glowColor: '#FFA7DA', frameStyle: 'diamond' },
  title_wrong_conqueror: { accentColor: '#4C9E91', glowColor: '#A1F3DD', frameStyle: 'hex' },
  title_wrong_master: { accentColor: '#5D74B7', glowColor: '#BCCBFF', frameStyle: 'rounded' },
  title_boss_hunter: { accentColor: '#C65B49', glowColor: '#FFB49A', frameStyle: 'shield' },
  title_boss_breaker: { accentColor: '#A94F36', glowColor: '#FFAE67', frameStyle: 'medallion' },
  title_five_bosses: { accentColor: '#A63A42', glowColor: '#FFB5A7', frameStyle: 'diamond' },
  title_chinese_scholar: { accentColor: '#B74C48', glowColor: '#FFB0A0', frameStyle: 'medallion' },
  title_english_star: { accentColor: '#477BC8', glowColor: '#A4D7FF', frameStyle: 'rounded' },
  title_math_solver: { accentColor: '#8665C8', glowColor: '#D5B7FF', frameStyle: 'hex' },
  title_social_explorer: { accentColor: '#3A9A72', glowColor: '#A5F0C7', frameStyle: 'shield' },
  title_science_researcher: { accentColor: '#279EBA', glowColor: '#9AEEFF', frameStyle: 'diamond' },
  title_streak_keeper: { accentColor: '#C58D32', glowColor: '#FFF0A1', frameStyle: 'hex' },
  title_no_hint_legend: { accentColor: '#9C5BC4', glowColor: '#F2B8FF', frameStyle: 'rounded' },
  title_fivefold_scholar: { accentColor: '#397E9D', glowColor: '#B7F2FF', frameStyle: 'medallion' },
};

const baseTitles = [
  { id: 'title_newcomer', name: '初出茅廬', description: '踏出第一步的冒險者。', rarity: 'common', emblem: '🌱' },
  { id: 'title_first_voyage', name: '冒險啟航者', description: '完成最初的五道題目，正式展開知識冒險。', rarity: 'common', emblem: '🧭' },
  { id: 'title_quiz_scout', name: '答題探索者', description: '累積完成 30 題。', rarity: 'common', emblem: '🔎' },
  { id: 'title_quiz_veteran', name: '知識熟練家', description: '累積答對 100 題。', rarity: 'rare', emblem: '📘' },
  { id: 'title_quiz_legend', name: '知識傳說', description: '累積答對 500 題。', rarity: 'legendary', emblem: '🏆' },
  { id: 'title_unit_pioneer', name: '單元開拓者', description: '通過 3 個單元。', rarity: 'common', emblem: '🗺️' },
  { id: 'title_unit_champion', name: '單元征服者', description: '通過 10 個單元。', rarity: 'rare', emblem: '🚩' },
  { id: 'title_unit_legend', name: '全境制霸', description: '通過 25 個單元。', rarity: 'epic', emblem: '👑' },
  { id: 'title_wrong_conqueror', name: '錯題剋星', description: '掌握 3 道曾答錯的題目。', rarity: 'rare', emblem: '🛡️' },
  { id: 'title_wrong_master', name: '不屈學者', description: '掌握 20 道曾答錯的題目。', rarity: 'epic', emblem: '💎' },
  { id: 'title_boss_hunter', name: '魔王挑戰者', description: '擊敗一位科目魔王。', rarity: 'rare', emblem: '⚔️' },
  { id: 'title_boss_breaker', name: '魔王征服者', description: '擊敗三位科目魔王。', rarity: 'epic', emblem: '🐉' },
  { id: 'title_five_bosses', name: '五科魔王獵人', description: '擊敗全部五科魔王。', rarity: 'legendary', emblem: '🔥' },
  { id: 'title_chinese_scholar', name: '國語小學者', description: '國語累積答對 50 題。', rarity: 'rare', emblem: '📜' },
  { id: 'title_english_star', name: '英文閃耀星', description: '英文累積答對 50 題。', rarity: 'rare', emblem: '⭐' },
  { id: 'title_math_solver', name: '數學解謎師', description: '數學累積答對 50 題。', rarity: 'rare', emblem: '➗' },
  { id: 'title_social_explorer', name: '社會探索家', description: '社會累積答對 50 題。', rarity: 'rare', emblem: '🌏' },
  { id: 'title_science_researcher', name: '自然研究員', description: '自然累積答對 50 題。', rarity: 'rare', emblem: '🔬' },
  { id: 'title_streak_keeper', name: '持之以恆', description: '連續七天都有作答紀錄。', rarity: 'epic', emblem: '🌟' },
  { id: 'title_no_hint_legend', name: '直覺大師', description: '不使用提示答對 100 題。', rarity: 'legendary', emblem: '✨' },
  { id: 'title_fivefold_scholar', name: '五科全能學者', description: '五科各累積完成 20 題。', rarity: 'legendary', emblem: '🎓' },
] as const;

export const TITLE_CATALOG: TitleDefinition[] = baseTitles.map((title) => ({
  ...title,
  rarity: title.rarity as TitleDefinition['rarity'],
  visual: visuals[title.id],
}));
