import { z } from 'zod';

// 五大科目識別碼
export type SubjectId = 'chinese' | 'english' | 'math' | 'social' | 'science';

// 五大專屬遊戲模式識別碼
export type GameModeId =
  | 'DetectiveMode'
  | 'TreasureEscapeMode'
  | 'ParkourMode'
  | 'StrategyArenaMode'
  | 'ScienceEscapeMode';

// 題目難度分級
export type DifficultyLevel = 'basic' | 'intermediate' | 'challenge';

// 目前已完整實作的題型（單選、是非、填空、排序、聽音選字、拼字）
export type QuestionType =
  | 'singleChoice'
  | 'trueFalse'
  | 'fillBlank'
  | 'ordering'
  | 'listening'
  | 'spelling';

// 題目審核狀態（依 SRS 第 4.7 節規範）
export type QuestionReviewStatus = 'Draft' | 'Pending' | 'Verified' | 'Published' | 'Rejected';

// 應用程式主要視圖狀態（對應 SRS 第 6 章 UI Sitemap 23 個畫面流程）
export type AppScreen =
  | 'loading'
  | 'profileSetup'
  | 'characterCreation'
  | 'lobby'
  | 'subjectWorld'
  | 'chapterMap'
  | 'quizMode'
  | 'islandCustomization';

// 次要功能彈窗狀態
export type OverlayModal =
  | null
  | 'tutorial'
  | 'subjectHub'
  | 'levelIntro'
  | 'wrongAnswerBook'
  | 'learningCenter'
  | 'dailyTasks'
  | 'achievements'
  | 'backpack'
  | 'islandShop'
  | 'profile'
  | 'settings'
  | 'videoLesson';

// 題目選項結構
export interface QuestionOption {
  id: string;
  text: string;
}

// 相似確認題結構（用於答錯兩次進入完整教學後的理解確認）
export interface SimilarCheckQuestion {
  prompt: string;
  options: QuestionOption[];
  correctOptionId: string;
  feedback: string;
}

// 題目圖示與動畫資料（依科目提供圖表、實驗圖或數學幾何示意）
export interface VisualDiagramSpec {
  kind:
    | 'math-sum-diff'
    | 'math-circle'
    | 'math-sector'
    | 'math-scale'
    | 'math-interval'
    | 'math-combo'
    | 'science-animal'
    | 'science-compass'
    | 'science-electromagnet'
    | 'english-phonics'
    | 'english-dialogue'
    | 'chinese-story'
    | 'social-civic';
  params?: Record<string, string | number>;
  caption: string;
}

// 完整教學結構（依 SRS 4.5 節規範含 6 項要素）
export interface QuestionExplanation {
  summary: string;
  steps: string[];
  whyCorrect: string;
  wrongOptionsReason: Record<string, string>;
  visualDiagram?: VisualDiagramSpec;
  similarQuestion: SimilarCheckQuestion;
}

// 每題專屬的解題動畫教學資料：包含學科場景、內容節點、公式／音韻焦點與選項核對
export interface LearningAnimationNode {
  label: string;
  text: string;
  tone?: 'blue' | 'gold' | 'purple' | 'green';
}

export interface LearningAnimationStage {
  title: string;
  narration: string;
  nodes: LearningAnimationNode[];
}

export interface LearningAnimationOptionReview {
  id: string;
  text: string;
  correct: boolean;
  reason: string;
}

const LessonGraphicSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('sectors'), angles: z.array(z.number().positive().lt(360)).min(1), radius: z.string(), perimeter: z.boolean() }),
  z.object({ kind: z.literal('circles'), measures: z.array(z.object({ label: z.enum(['半徑', '直徑']), value: z.number().positive(), unit: z.string() })).min(1) }),
  z.object({ kind: z.literal('bars'), rows: z.array(z.object({ label: z.string(), value: z.number().positive(), display: z.string() })).min(1) }),
  z.object({ kind: z.literal('route'), shape: z.enum(['line', 'circle', 'square']), distances: z.array(z.number().nonnegative()).min(2), unit: z.string(), startMarked: z.boolean(), endMarked: z.boolean() }),
  z.object({ kind: z.literal('sequence'), terms: z.array(z.string()).min(2) }),
  z.object({ kind: z.literal('choices'), groups: z.array(z.object({ label: z.string(), count: z.number().int().positive() })).min(2) }),
  z.object({ kind: z.literal('coordinates'), x: z.number().nonnegative(), y: z.number().nonnegative(), factor: z.number().positive() }),
  z.object({ kind: z.literal('rectangles'), width: z.number().positive(), height: z.number().positive(), unit: z.string(), factor: z.number().positive() }),
  z.object({ kind: z.literal('pairs'), count: z.number().int().min(2), label: z.string() }),
  z.object({ kind: z.literal('map'), scales: z.array(z.object({ label: z.string(), denominator: z.number().positive() })).min(1) }),
]);
export type LessonGraphic = z.infer<typeof LessonGraphicSchema>;

export interface QuestionLearningAnimation {
  graphic?: LessonGraphic;
  focusTerms?: string[];
  phonicsExamples?: Array<{ word: string; pattern: string; sound: string }>;
  scene: string;
  title: string;
  concept: string;
  stages: LearningAnimationStage[];
  answerText: string;
  formula?: string;
  mathValues?: string[];
  phonicsPattern?: string;
  phonicsPatterns?: string[];
  phonicsWord?: string;
  phonicsSound?: string;
  phonicsSounds?: string[];
  audioText?: string;
  optionReview: LearningAnimationOptionReview[];
}

// 單一題目資料模型（與 public/data/subjects/*/questions/*.json 對應）
export interface QuestionItem {
  id: string;
  subjectId: SubjectId;
  unitId: string;
  knowledgePointId: string;
  knowledgePointName: string;
  difficulty: DifficultyLevel;
  type: QuestionType;
  question: string;
  readingPassage?: string;
  audioText?: string;
  media: string | null;
  options: QuestionOption[];
  answer: {
    correctOptionId?: string;
    acceptableText?: string[];
    orderedIds?: string[];
  };
  hint: string;
  explanation: QuestionExplanation;
  learningAnimation?: QuestionLearningAnimation;
  source: {
    textbook: string;
    grade: number;
    unit: string;
    version: string;
    reviewStatus: QuestionReviewStatus;
    verifiedBy: string;
  };
}

// 單元設定資料模型
export interface UnitInfo {
  id: string;
  subjectId: SubjectId;
  order: number;
  title: string;
  subtitle: string;
  textbookLesson: string;
  knowledgePoints: Array<{ id: string; name: string }>;
  storyIntro: string;
  questionFile: string;
  estimatedMinutes: number;
}

// 科目基本資料模型
export interface SubjectInfo {
  id: SubjectId;
  name: string;
  textbook: string;
  worldName: string;
  worldSubtitle: string;
  gameModeId: GameModeId;
  gameModeName: string;
  gameModeDescription: string;
  mascotName: string;
  mascotQuote: string;
  themeColor: string;
  accentColor: string;
  glowColor: string;
  iconKey: string;
  pedestalOrder: number;
}

// 角色外觀設定（支援身體顏色、服裝、髮型、帽子、臉部／手持配件、背包／披風、鞋子與 7 種生動表情）
export interface CharacterAppearance {
  bodyColor: string;
  outfitId?: string;
  hairId?: string;
  hatId: string;
  accessoryId: string;
  backpackId: string;
  shoesId: string;
  expressionId: 'happy' | 'joy' | 'surprised' | 'determined' | 'cry' | 'sleepy' | 'sparkle' | 'curious' | 'cool';
}

// 玩家本機個人檔案
export interface PlayerProfile {
  id: string;
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  stars: number;
  totalStarsEarned?: number; // 歷來取得的星星總數，消費不會減少
  coins: number;
  avatarColor: string;
  appearance: CharacterAppearance;
  createdAt: string;
  lastActiveAt: string;
  totalStudySeconds: number;
  completedTutorial: boolean;
}

// 單元過關進度
export interface UnitProgressRecord {
  unitId: string;
  subjectId: SubjectId;
  unlocked: boolean;
  completedDifficulties: DifficultyLevel[];
  bestStars: number; // 0-3 顆星
  bestAccuracy: number; // 0-100
  attempts: number;
  chestClaimed: boolean;
  bossCleared?: boolean;
  lastPlayedAt?: string;
}

// 單次答題紀錄（依 SRS 13.10 區分學習成效與遊戲表現）
export interface AnswerRecord {
  id: string;
  questionId: string;
  subjectId: SubjectId;
  unitId: string;
  knowledgePointId: string;
  difficulty: DifficultyLevel;
  firstAttemptAnswer: string;
  secondAttemptAnswer?: string;
  isCorrectFirstTry: boolean;
  isCorrectFinal: boolean;
  usedHint: boolean;
  viewedExplanation: boolean;
  passedSimilarCheck: boolean;
  answeredAt: string;
}

export type AnswerTotals = Partial<Record<SubjectId, { answered: number; correct: number; unaided: number }>>;

// 錯題本紀錄（依 SRS 4.6 節規範）
export interface WrongAnswerEntry {
  id: string;
  questionId: string;
  subjectId: SubjectId;
  unitId: string;
  knowledgePointId: string;
  knowledgePointName: string;
  firstAttemptAnswer: string;
  secondAttemptAnswer?: string;
  usedHint: boolean;
  viewedExplanation: boolean;
  understood: boolean;
  reviewStatus: 'pending' | 'reviewed' | 'mastered';
  practiceCount: number;
  lastWrongAt: string;
  lastReviewedAt?: string;
}

// 獎勵與外觀物品定義
export interface RewardCatalogItem {
  id: string;
  name: string;
  category: 'outfit' | 'hair' | 'hat' | 'accessory' | 'backpack' | 'shoes' | 'furniture' | 'trophy' | 'houseStyle';
  description: string;
  priceCoins: number;
  priceStars?: number;
  unlockConditionText: string;
  color: string;
  icon: string;
  starterUnlocked?: boolean;
}

// 個人島嶼擺設物件
export interface IslandPlacedItem {
  instanceId: string;
  itemId: string;
  x: number;
  z: number;
  rotationY: number;
}

// 個人島嶼配置
export interface IslandLayout {
  houseRoofColor: string;
  houseWallColor: string;
  groundTheme: 'meadow' | 'starlight' | 'beach';
  placedItems: IslandPlacedItem[];
  updatedAt: string;
}

// 獎勵發放交易紀錄（避免重複發放並保持紀錄可追溯）
export interface RewardTransaction {
  id: string;
  sourceKey: string;
  sourceLabel: string;
  type: 'xp' | 'coins' | 'stars' | 'item';
  amount: number;
  itemId?: string;
  createdAt: string;
}

// 成就定義與本機進度
export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'exploration' | 'learning' | 'mastery' | 'persistence' | 'secret';
  target: number;
  metric: 'questionsAnswered' | 'correctAnswers' | 'noHintCorrectAnswers' | 'subjectCorrectAnswers' | 'unitsCompleted' | 'wrongFixed' | 'streakDays' | 'islandItems' | 'bossCleared' | 'subjectsBossCleared' | 'fiveSubjectAnswered';
  subjectId?: SubjectId;
  rewardCoins: number;
  rewardXp: number;
  rewardItemId?: string;
  rewardTitleId?: string;
  isHidden?: boolean;
  icon: string;
}

export type TitleRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type TitleFrameStyle = 'medallion' | 'shield' | 'hex' | 'diamond' | 'rounded' | 'wings' | 'crown';
export interface TitleVisualStyle {
  /** 每款頭銜自己的徽章主色。 */
  accentColor: string;
  /** 每款頭銜自己的光效顏色。 */
  glowColor: string;
  /** 頭銜外框副色（用於雙色金屬漸層與裝飾寶石）。 */
  secondaryColor?: string;
  /** 頭銜專屬外框輪廓與裝飾結構。 */
  frameStyle: TitleFrameStyle;
}
export interface TitleDefinition {
  id: string;
  name: string;
  description: string;
  rarity: TitleRarity;
  emblem: string;
  /** 無論稀有度，每款頭銜都有專屬外框、徽章與光效。 */
  visual: TitleVisualStyle;
}

export interface WeeklyTaskTemplate {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  metric: 'answers' | 'sessions' | 'units' | 'subjects' | 'bosses';
}
export interface WeeklyTaskState {
  weekKey: string;
  subjectIds: SubjectId[];
  unitIds: string[];
  tasks: Array<{ templateId: string; progress: number; claimed: boolean }>;
}

// 每日任務項目
export interface DailyTaskTemplate {
  id: string;
  title: string;
  description: string;
  category: 'mainUnit' | 'wrongReview' | 'shortReview' | 'comprehensive';
  target: number;
  rewardCoins: number;
  rewardXp: number;
  rewardStars: number;
}

// 每日任務當日執行狀態
export interface DailyTaskState {
  dateKey: string;
  tasks: Array<{
    templateId: string;
    progress: number;
    claimed: boolean;
  }>;
}

// 本機使用者設定
export interface GameSettings {
  examDate: string; // 預設 2027-01-15
  graphicsQuality: 'high' | 'balanced' | 'low';
  sfxEnabled: boolean;
  bgmEnabled: boolean;
  bgmVolume?: number; // 0 ~ 0.35，舊版存檔缺少時使用預設值
  speechRate: number; // 0.75 ~ 1.15
  englishHintLanguage: 'bilingual' | 'english';
  unlockAllPreview: boolean;
}

// 完整匯出備份資料包格式
export interface LearniverseBackupBundle {
  schemaVersion: string;
  exportedAt: string;
  profile: PlayerProfile;
  settings: GameSettings;
  progress: Record<string, UnitProgressRecord>;
  answerRecords: AnswerRecord[];
  answerTotals?: AnswerTotals;
  wrongAnswers: Record<string, WrongAnswerEntry>;
  inventoryIds: string[];
  islandLayout: IslandLayout;
  claimedAchievements: string[];
  rewardTransactions: RewardTransaction[];
  dailyTaskState: DailyTaskState;
  weeklyTaskState?: WeeklyTaskState;
  unlockedTitleIds?: string[];
  equippedTitleId?: string | null;
  activeDates?: string[];
}

// Zod 結構驗證器（供 JsonValidator 與 BackupService 使用）
const SubjectIdSchema = z.enum(['chinese', 'english', 'math', 'social', 'science']);
const QuestionOptionSchema = z.object({ id: z.string().min(1), text: z.string().min(1) });
const VisualDiagramKindSchema = z.enum([
  'math-sum-diff', 'math-circle', 'math-sector', 'math-scale', 'math-interval', 'math-combo',
  'science-animal', 'science-compass', 'science-electromagnet', 'english-phonics',
  'english-dialogue', 'chinese-story', 'social-civic',
]);
const LearningAnimationSchema = z.object({
  graphic: LessonGraphicSchema.optional(),
  focusTerms: z.array(z.string().min(1)).optional(),
  phonicsExamples: z.array(z.object({ word: z.string(), pattern: z.string(), sound: z.string() })).optional(),
  scene: z.string().min(3),
  title: z.string().min(1),
  concept: z.string().min(1),
  stages: z.array(z.object({
    title: z.string().min(1),
    narration: z.string().min(1),
    nodes: z.array(z.object({
      label: z.string().min(1),
      text: z.string().min(1),
      tone: z.enum(['blue', 'gold', 'purple', 'green']).optional(),
    })).min(1),
  })).length(3),
  answerText: z.string(),
  formula: z.string().optional(),
  mathValues: z.array(z.string()).optional(),
  phonicsPattern: z.string().optional(),
  phonicsPatterns: z.array(z.string()).optional(),
  phonicsWord: z.string().optional(),
  phonicsSound: z.string().optional(),
  phonicsSounds: z.array(z.string()).optional(),
  audioText: z.string().optional(),
  optionReview: z.array(z.object({
    id: z.string(), text: z.string().min(1), correct: z.boolean(), reason: z.string(),
  })).default([]),
});

export const QuestionSchema = z.object({
  id: z.string().min(3),
  subjectId: SubjectIdSchema,
  unitId: z.string().min(2),
  knowledgePointId: z.string().min(2),
  knowledgePointName: z.string().min(1),
  difficulty: z.enum(['basic', 'intermediate', 'challenge']),
  type: z.enum(['singleChoice', 'trueFalse', 'fillBlank', 'ordering', 'listening', 'spelling']),
  question: z.string().min(1),
  readingPassage: z.string().optional(),
  audioText: z.string().optional(),
  media: z.string().nullable(),
  options: z.array(QuestionOptionSchema),
  answer: z.object({
    correctOptionId: z.string().optional(),
    acceptableText: z.array(z.string().min(1)).optional(),
    orderedIds: z.array(z.string().min(1)).optional(),
  }),
  hint: z.string().min(1),
  explanation: z.object({
    summary: z.string().min(1),
    steps: z.array(z.string()).min(1),
    whyCorrect: z.string().min(1),
    wrongOptionsReason: z.record(z.string(), z.string()),
    visualDiagram: z.object({
      kind: VisualDiagramKindSchema,
      params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
      caption: z.string().min(1),
    }).optional(),
    similarQuestion: z.object({
      prompt: z.string().min(1),
      options: z.array(QuestionOptionSchema).min(2),
      correctOptionId: z.string().min(1),
      feedback: z.string().min(1),
    }).superRefine((similar, ctx) => {
      if (!similar.options.some((option) => option.id === similar.correctOptionId)) {
        ctx.addIssue({ code: 'custom', path: ['correctOptionId'], message: '相似題正確答案必須存在於 options' });
      }
    }),
  }),
  learningAnimation: LearningAnimationSchema.optional(),
  source: z.object({
    textbook: z.string().min(1),
    grade: z.literal(6),
    unit: z.string().min(1),
    version: z.string().min(1),
    reviewStatus: z.enum(['Draft', 'Pending', 'Verified', 'Published', 'Rejected']),
    verifiedBy: z.string().min(1),
  }),
}).superRefine((question, ctx) => {
  const optionIds = question.options.map((option) => option.id);
  if (new Set(optionIds).size !== optionIds.length) {
    ctx.addIssue({ code: 'custom', path: ['options'], message: '選項 ID 不可重複' });
  }
  if (['singleChoice', 'trueFalse', 'listening'].includes(question.type)) {
    if (question.options.length < 2) ctx.addIssue({ code: 'custom', path: ['options'], message: '選擇題至少需要兩個選項' });
    if (!question.answer.correctOptionId || !optionIds.includes(question.answer.correctOptionId)) {
      ctx.addIssue({ code: 'custom', path: ['answer', 'correctOptionId'], message: '正確選項 ID 必須存在於 options' });
    }
  }
  if (['fillBlank', 'spelling'].includes(question.type) && !(question.answer.acceptableText?.length)) {
    ctx.addIssue({ code: 'custom', path: ['answer', 'acceptableText'], message: '填空／拼字題至少需要一個可接受答案' });
  }
  if (question.type === 'ordering') {
    const ordered = question.answer.orderedIds || [];
    if (question.options.length < 2 || ordered.length !== question.options.length ||
        new Set(ordered).size !== ordered.length || ordered.some((id) => !optionIds.includes(id))) {
      ctx.addIssue({ code: 'custom', path: ['answer', 'orderedIds'], message: '排序答案必須與選項 ID 一一對應' });
    }
  }
});

const UnitProgressSchema = z.object({
  unitId: z.string(), subjectId: SubjectIdSchema, unlocked: z.boolean(),
  completedDifficulties: z.array(z.enum(['basic', 'intermediate', 'challenge'])),
  bestStars: z.number().int().min(0).max(3), bestAccuracy: z.number().min(0).max(100),
  attempts: z.number().int().min(0), chestClaimed: z.boolean(), bossCleared: z.boolean().optional(),
  lastPlayedAt: z.string().optional(),
});
const AnswerRecordSchema = z.object({
  id: z.string(), questionId: z.string(), subjectId: SubjectIdSchema, unitId: z.string(),
  knowledgePointId: z.string(), difficulty: z.enum(['basic', 'intermediate', 'challenge']),
  firstAttemptAnswer: z.string(), secondAttemptAnswer: z.string().optional(),
  isCorrectFirstTry: z.boolean(), isCorrectFinal: z.boolean(), usedHint: z.boolean(),
  viewedExplanation: z.boolean(), passedSimilarCheck: z.boolean(), answeredAt: z.string(),
});
const WrongAnswerSchema = z.object({
  id: z.string(), questionId: z.string(), subjectId: SubjectIdSchema, unitId: z.string(),
  knowledgePointId: z.string(), knowledgePointName: z.string(), firstAttemptAnswer: z.string(),
  secondAttemptAnswer: z.string().optional(), usedHint: z.boolean(), viewedExplanation: z.boolean(),
  understood: z.boolean(), reviewStatus: z.enum(['pending', 'reviewed', 'mastered']),
  practiceCount: z.number().int().min(0), lastWrongAt: z.string(), lastReviewedAt: z.string().optional(),
});
const PlacedItemSchema = z.object({ instanceId: z.string(), itemId: z.string(), x: z.number(), z: z.number(), rotationY: z.number() });
const RewardTransactionSchema = z.object({
  id: z.string(), sourceKey: z.string(), sourceLabel: z.string(),
  type: z.enum(['xp', 'coins', 'stars', 'item']), amount: z.number(),
  itemId: z.string().optional(), createdAt: z.string(),
});
const DailyTaskProgressSchema = z.object({ templateId: z.string(), progress: z.number().min(0), claimed: z.boolean() });

export const BackupBundleSchema = z.object({
  schemaVersion: z.string().min(1),
  exportedAt: z.string().min(1),
  profile: z.object({
    id: z.string(),
    name: z.string().min(1),
    level: z.number().int().min(1),
    xp: z.number().min(0),
    xpToNext: z.number().min(1),
    stars: z.number().min(0),
    totalStarsEarned: z.number().min(0).optional(),
    coins: z.number().min(0),
    avatarColor: z.string(),
    appearance: z.object({
      bodyColor: z.string(),
      outfitId: z.string().optional(),
      hairId: z.string().optional(),
      hatId: z.string(),
      accessoryId: z.string(),
      backpackId: z.string(),
      shoesId: z.string(),
      expressionId: z.enum(['happy', 'joy', 'surprised', 'determined', 'cry', 'sleepy', 'sparkle', 'curious', 'cool']),
    }),
    createdAt: z.string(),
    lastActiveAt: z.string(),
    totalStudySeconds: z.number().min(0),
    completedTutorial: z.boolean(),
  }),
  settings: z.object({
    examDate: z.string(),
    graphicsQuality: z.enum(['high', 'balanced', 'low']),
    sfxEnabled: z.boolean(),
    bgmEnabled: z.boolean(),
    bgmVolume: z.number().min(0).max(0.35).optional(),
    speechRate: z.number(),
    englishHintLanguage: z.enum(['bilingual', 'english']),
    unlockAllPreview: z.boolean(),
  }),
  progress: z.record(z.string(), UnitProgressSchema),
  answerRecords: z.array(AnswerRecordSchema),
  answerTotals: z.partialRecord(SubjectIdSchema, z.object({
    answered: z.number().int().nonnegative(),
    correct: z.number().int().nonnegative(),
    unaided: z.number().int().nonnegative(),
  }).refine(t => t.unaided <= t.correct && t.correct <= t.answered)).optional(),
  wrongAnswers: z.record(z.string(), WrongAnswerSchema),
  inventoryIds: z.array(z.string()),
  islandLayout: z.object({
    houseRoofColor: z.string(),
    houseWallColor: z.string(),
    groundTheme: z.enum(['meadow', 'starlight', 'beach']),
    placedItems: z.array(PlacedItemSchema),
    updatedAt: z.string(),
  }),
  claimedAchievements: z.array(z.string()),
  rewardTransactions: z.array(RewardTransactionSchema),
  dailyTaskState: z.object({
    dateKey: z.string(),
    tasks: z.array(DailyTaskProgressSchema),
  }),
  weeklyTaskState: z.object({ weekKey: z.string(), subjectIds: z.array(SubjectIdSchema).optional(), unitIds: z.array(z.string()).optional(), tasks: z.array(DailyTaskProgressSchema) }).optional(),
  unlockedTitleIds: z.array(z.string()).optional(),
  equippedTitleId: z.string().nullable().optional(),
  activeDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
});
