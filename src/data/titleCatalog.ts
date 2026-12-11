import type { TitleDefinition, TitleVisualStyle } from '../types/learniverse';

export const STARTER_TITLE_ID = 'title_newcomer';

// 每款頭銜皆擁有專屬的雙色金屬漸層、光暈色與立體雕花外框造型（7 大外框架構）。
const visuals: Record<string, TitleVisualStyle> = {
  title_newcomer: { accentColor: '#4BA84E', secondaryColor: '#A3E635', glowColor: '#B9EE84', frameStyle: 'rounded' },
  title_first_voyage: { accentColor: '#1E88C9', secondaryColor: '#38BDF8', glowColor: '#91E4FF', frameStyle: 'medallion' },
  title_quiz_scout: { accentColor: '#159A8C', secondaryColor: '#34D399', glowColor: '#8FF5DA', frameStyle: 'hex' },
  title_quiz_veteran: { accentColor: '#3B63C4', secondaryColor: '#60A5FA', glowColor: '#A9C8FF', frameStyle: 'shield' },
  title_quiz_legend: { accentColor: '#7C3AED', secondaryColor: '#F59E0B', glowColor: '#E5B8FF', frameStyle: 'crown' },
  title_unit_pioneer: { accentColor: '#C98A2E', secondaryColor: '#FBBF24', glowColor: '#FFE19A', frameStyle: 'medallion' },
  title_unit_champion: { accentColor: '#D85A3A', secondaryColor: '#FB923C', glowColor: '#FFC09B', frameStyle: 'shield' },
  title_unit_legend: { accentColor: '#BE3A7E', secondaryColor: '#F472B6', glowColor: '#FFA7DA', frameStyle: 'crown' },
  title_wrong_conqueror: { accentColor: '#2B9687', secondaryColor: '#5EEAD4', glowColor: '#A1F3DD', frameStyle: 'shield' },
  title_wrong_master: { accentColor: '#4863B8', secondaryColor: '#818CF8', glowColor: '#BCCBFF', frameStyle: 'diamond' },
  title_boss_hunter: { accentColor: '#C4473A', secondaryColor: '#F87171', glowColor: '#FFB49A', frameStyle: 'shield' },
  title_boss_breaker: { accentColor: '#B84B24', secondaryColor: '#F59E0B', glowColor: '#FFAE67', frameStyle: 'wings' },
  title_five_bosses: { accentColor: '#A82638', secondaryColor: '#F97316', glowColor: '#FFB5A7', frameStyle: 'crown' },
  title_chinese_scholar: { accentColor: '#B83F3B', secondaryColor: '#F472B6', glowColor: '#FFB0A0', frameStyle: 'rounded' },
  title_english_star: { accentColor: '#2F6EC8', secondaryColor: '#FACC15', glowColor: '#A4D7FF', frameStyle: 'wings' },
  title_math_solver: { accentColor: '#734CC9', secondaryColor: '#38BDF8', glowColor: '#D5B7FF', frameStyle: 'hex' },
  title_social_explorer: { accentColor: '#29946B', secondaryColor: '#38BDF8', glowColor: '#A5F0C7', frameStyle: 'medallion' },
  title_science_researcher: { accentColor: '#138EAD', secondaryColor: '#2DD4BF', glowColor: '#9AEEFF', frameStyle: 'hex' },
  title_streak_keeper: { accentColor: '#C4811E', secondaryColor: '#FDE047', glowColor: '#FFF0A1', frameStyle: 'wings' },
  title_no_hint_legend: { accentColor: '#8B46C4', secondaryColor: '#E879F9', glowColor: '#F2B8FF', frameStyle: 'diamond' },
  title_fivefold_scholar: { accentColor: '#1E6F9F', secondaryColor: '#FBBF24', glowColor: '#B7F2FF', frameStyle: 'crown' },
  // 新增 7 款進階與特色頭銜
  title_island_architect: { accentColor: '#1E9B78', secondaryColor: '#FB7185', glowColor: '#9AF5D8', frameStyle: 'medallion' },
  title_streak_spark: { accentColor: '#DC6B19', secondaryColor: '#FBBF24', glowColor: '#FFD699', frameStyle: 'rounded' },
  title_streak_legend: { accentColor: '#B57414', secondaryColor: '#38BDF8', glowColor: '#FFE89A', frameStyle: 'wings' },
  title_no_hint_scout: { accentColor: '#CA8A04', secondaryColor: '#38BDF8', glowColor: '#FEF08A', frameStyle: 'hex' },
  title_quiz_ace: { accentColor: '#C82D3C', secondaryColor: '#FBBF24', glowColor: '#FFA8B2', frameStyle: 'diamond' },
  title_wrong_phoenix: { accentColor: '#D94E1F', secondaryColor: '#FACC15', glowColor: '#FFC98B', frameStyle: 'wings' },
  title_grand_sovereign: { accentColor: '#5B21B6', secondaryColor: '#38BDF8', glowColor: '#C4B5FD', frameStyle: 'crown' },
};

const baseTitles = [
  { id: 'title_newcomer', name: '初出茅廬', description: '踏出第一步的冒險者。', rarity: 'common', emblem: '🌱' },
  { id: 'title_first_voyage', name: '冒險啟航者', description: '完成最初的五道題目，正式展開知識冒險。', rarity: 'common', emblem: '🧭' },
  { id: 'title_quiz_scout', name: '答題探索者', description: '累積完成 30 題。', rarity: 'common', emblem: '🔎' },
  { id: 'title_quiz_veteran', name: '知識熟練家', description: '累積答對 100 題。', rarity: 'rare', emblem: '📘' },
  { id: 'title_quiz_ace', name: '百發百中', description: '累積答對 250 題的精準解題好手。', rarity: 'epic', emblem: '🎯' },
  { id: 'title_quiz_legend', name: '知識傳說', description: '累積答對 500 題。', rarity: 'legendary', emblem: '🏆' },
  { id: 'title_grand_sovereign', name: '知識星海皇者', description: '累積答對 1000 題，傲視星海的傳奇學霸。', rarity: 'legendary', emblem: '🌌' },
  { id: 'title_unit_pioneer', name: '單元開拓者', description: '通過 3 個單元。', rarity: 'common', emblem: '🗺️' },
  { id: 'title_unit_champion', name: '單元征服者', description: '通過 10 個單元。', rarity: 'rare', emblem: '🚩' },
  { id: 'title_unit_legend', name: '全境制霸', description: '通過 25 個單元。', rarity: 'epic', emblem: '👑' },
  { id: 'title_wrong_conqueror', name: '錯題剋星', description: '掌握 3 道曾答錯的題目。', rarity: 'rare', emblem: '🛡️' },
  { id: 'title_wrong_master', name: '不屈學者', description: '掌握 20 道曾答錯的題目。', rarity: 'epic', emblem: '💎' },
  { id: 'title_wrong_phoenix', name: '浴火鳳凰', description: '成功克服並掌握 50 道錯題，越挫越勇！', rarity: 'legendary', emblem: '🔥' },
  { id: 'title_boss_hunter', name: '魔王挑戰者', description: '擊敗一位科目魔王。', rarity: 'rare', emblem: '⚔️' },
  { id: 'title_boss_breaker', name: '魔王征服者', description: '擊敗三位科目魔王。', rarity: 'epic', emblem: '🐉' },
  { id: 'title_five_bosses', name: '五科魔王獵人', description: '擊敗全部五科魔王。', rarity: 'legendary', emblem: '🔥' },
  { id: 'title_chinese_scholar', name: '國語小學者', description: '國語累積答對 50 題。', rarity: 'rare', emblem: '📜' },
  { id: 'title_english_star', name: '英文閃耀星', description: '英文累積答對 50 題。', rarity: 'rare', emblem: '⭐' },
  { id: 'title_math_solver', name: '數學解謎師', description: '數學累積答對 50 題。', rarity: 'rare', emblem: '➗' },
  { id: 'title_social_explorer', name: '社會探索家', description: '社會累積答對 50 題。', rarity: 'rare', emblem: '🌏' },
  { id: 'title_science_researcher', name: '自然研究員', description: '自然累積答對 50 題。', rarity: 'rare', emblem: '🔬' },
  { id: 'title_island_architect', name: '夢幻島建築師', description: '在個人夢幻島嶼上擺設至少 4 件裝飾。', rarity: 'rare', emblem: '🏝️' },
  { id: 'title_streak_spark', name: '燃燒小火苗', description: '連續 3 天都有作答紀錄，養成學習好習慣。', rarity: 'common', emblem: '🔥' },
  { id: 'title_streak_keeper', name: '持之以恆', description: '連續七天都有作答紀錄。', rarity: 'epic', emblem: '🌟' },
  { id: 'title_streak_legend', name: '時光長跑王', description: '連續 30 天堅持學習，毅力驚人！', rarity: 'legendary', emblem: '⏳' },
  { id: 'title_no_hint_scout', name: '獨立思考者', description: '不使用提示答對 25 題。', rarity: 'rare', emblem: '💡' },
  { id: 'title_no_hint_legend', name: '直覺大師', description: '不使用提示答對 100 題。', rarity: 'legendary', emblem: '✨' },
  { id: 'title_fivefold_scholar', name: '五科全能學者', description: '五科各累積完成 20 題。', rarity: 'legendary', emblem: '🎓' },
] as const;

export const TITLE_CATALOG: TitleDefinition[] = baseTitles.map((title) => ({
  ...title,
  rarity: title.rarity as TitleDefinition['rarity'],
  visual: visuals[title.id],
}));
