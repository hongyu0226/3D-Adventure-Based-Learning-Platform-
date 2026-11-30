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

// 題型定義（支援單選、多選、是非、填空、配對、排序、聽音選字、拼字）
export type QuestionType =
  | 'singleChoice'
  | 'multipleChoice'
  | 'trueFalse'
  | 'fillBlank'
  | 'matching'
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
    correctOptionIds?: string[];
    acceptableText?: string[];
    orderedIds?: string[];
    pairs?: Array<{ left: string; right: string }>;
  };
  hint: string;
  explanation: QuestionExplanation;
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
  category: 'exploration' | 'learning' | 'mastery' | 'persistence';
  target: number;
  metric: 'questionsAnswered' | 'unitsCompleted' | 'wrongFixed' | 'streakDays' | 'islandItems' | 'bossCleared';
  rewardCoins: number;
  rewardXp: number;
  rewardItemId?: string;
  icon: string;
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
  wrongAnswers: Record<string, WrongAnswerEntry>;
  inventoryIds: string[];
  islandLayout: IslandLayout;
  claimedAchievements: string[];
  rewardTransactions: RewardTransaction[];
  dailyTaskState: DailyTaskState;
}

// Zod 結構驗證器（供 JsonValidator 與 BackupService 使用）
export const QuestionSchema = z.object({
  id: z.string().min(3),
  subjectId: z.enum(['chinese', 'english', 'math', 'social', 'science']),
  unitId: z.string().min(2),
  knowledgePointId: z.string().min(2),
  knowledgePointName: z.string().min(1),
  difficulty: z.enum(['basic', 'intermediate', 'challenge']),
  type: z.enum([
    'singleChoice',
    'multipleChoice',
    'trueFalse',
    'fillBlank',
    'matching',
    'ordering',
    'listening',
    'spelling',
  ]),
  question: z.string().min(1),
  readingPassage: z.string().optional(),
  audioText: z.string().optional(),
  media: z.string().nullable(),
  options: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
    })
  ),
  answer: z.object({
    correctOptionId: z.string().optional(),
    correctOptionIds: z.array(z.string()).optional(),
    acceptableText: z.array(z.string()).optional(),
    orderedIds: z.array(z.string()).optional(),
    pairs: z.array(z.object({ left: z.string(), right: z.string() })).optional(),
  }),
  hint: z.string().min(1),
  explanation: z.object({
    summary: z.string().min(1),
    steps: z.array(z.string()).min(1),
    whyCorrect: z.string().min(1),
    wrongOptionsReason: z.record(z.string(), z.string()),
    visualDiagram: z
      .object({
        kind: z.any(),
        params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
        caption: z.string(),
      })
      .optional(),
    similarQuestion: z.object({
      prompt: z.string().min(1),
      options: z.array(z.object({ id: z.string(), text: z.string() })).min(2),
      correctOptionId: z.string().min(1),
      feedback: z.string().min(1),
    }),
  }),
  source: z.object({
    textbook: z.string().min(1),
    grade: z.literal(6),
    unit: z.string().min(1),
    version: z.string().min(1),
    reviewStatus: z.enum(['Draft', 'Pending', 'Verified', 'Published', 'Rejected']),
    verifiedBy: z.string().min(1),
  }),
});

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
    speechRate: z.number(),
    englishHintLanguage: z.enum(['bilingual', 'english']),
    unlockAllPreview: z.boolean(),
  }),
  progress: z.record(z.string(), z.any()),
  answerRecords: z.array(z.any()),
  wrongAnswers: z.record(z.string(), z.any()),
  inventoryIds: z.array(z.string()),
  islandLayout: z.object({
    houseRoofColor: z.string(),
    houseWallColor: z.string(),
    groundTheme: z.enum(['meadow', 'starlight', 'beach']),
    placedItems: z.array(z.any()),
    updatedAt: z.string(),
  }),
  claimedAchievements: z.array(z.string()),
  rewardTransactions: z.array(z.any()),
  dailyTaskState: z.object({
    dateKey: z.string(),
    tasks: z.array(z.any()),
  }),
});
