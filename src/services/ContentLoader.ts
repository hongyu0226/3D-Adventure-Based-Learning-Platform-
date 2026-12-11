import {
  AchievementDef,
  DailyTaskTemplate,
  QuestionItem,
  RewardCatalogItem,
  SubjectId,
  SubjectInfo,
  UnitInfo,
  WeeklyTaskTemplate,
} from '../types/learniverse';
import { validateQuestionsPayload, validateSubjectsPayload, validateUnitsPayload } from './JsonValidator';

// 靜態 JSON 教材與遊戲設定統一載入模組（含記憶體快取）
export interface LevelConfigData {
  passAccuracyThreshold: number;
  starThresholds: { oneStar: number; twoStars: number; threeStars: number };
  difficultyRewards: Record<string, { xpPerCorrect: number; coinsPerCorrect: number; clearBonusCoins: number }>;
  chestRewards: { unitChestCoins: number; unitChestStars: number };
  examStages: Array<{ stage: number; minDays: number; name: string; tip: string }>;
}

export interface GameModeMeta {
  id: string;
  subjectId: SubjectId;
  name: string;
  tagline: string;
  mechanics: string[];
  accentColor: string;
}

class ContentLoaderService {
  private subjectsCache: SubjectInfo[] | null = null;
  private unitsCache = new Map<SubjectId, UnitInfo[]>();
  private questionsCache = new Map<string, QuestionItem[]>();
  private rewardsCache: RewardCatalogItem[] | null = null;
  private achievementsCache: AchievementDef[] | null = null;
  private dailyTasksCache: DailyTaskTemplate[] | null = null;
  private weeklyTasksCache: WeeklyTaskTemplate[] | null = null;
  private levelConfigCache: LevelConfigData | null = null;
  private gameModesCache: GameModeMeta[] | null = null;

  private async fetchJson<T>(relativePath: string): Promise<T> {
    const basePath = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const cleanRelativePath = relativePath.replace(/^\/+/, '').replace(/^\.\//, '');
    const cleanPath = `${basePath}${cleanRelativePath}`;
    const res = await fetch(cleanPath, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`無法載入教材資源檔（${cleanPath}，狀態碼 ${res.status}）。`);
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new Error(`教材資源檔「${cleanPath}」不是合法的 JSON 格式，請聯絡教材維護人員檢查。`);
    }
  }

  // 載入五大科目資料
  async loadSubjects(): Promise<SubjectInfo[]> {
    if (this.subjectsCache) return this.subjectsCache;
    const raw = await this.fetchJson<unknown>('data/subjects.json');
    const valid = validateSubjectsPayload(raw);
    if (!valid.ok || !valid.data) throw new Error(valid.errorMessage);
    this.subjectsCache = valid.data;
    return valid.data;
  }

  // 載入五種代表遊戲模式設定
  async loadGameModes(): Promise<GameModeMeta[]> {
    if (this.gameModesCache) return this.gameModesCache;
    const data = await this.fetchJson<GameModeMeta[]>('data/game-modes.json');
    this.gameModesCache = data;
    return data;
  }

  // 載入指定科目的單元列表
  async loadUnits(subjectId: SubjectId): Promise<UnitInfo[]> {
    const cached = this.unitsCache.get(subjectId);
    if (cached) return cached;
    const raw = await this.fetchJson<unknown>(`data/subjects/${subjectId}/units.json`);
    const valid = validateUnitsPayload(raw, subjectId);
    if (!valid.ok || !valid.data) throw new Error(valid.errorMessage);
    this.unitsCache.set(subjectId, valid.data);
    return valid.data;
  }

  // 一次載入所有科目的單元資訊（供學習中心與進度統計使用）
  async loadAllUnits(): Promise<Record<SubjectId, UnitInfo[]>> {
    const ids: SubjectId[] = ['chinese', 'english', 'math', 'social', 'science'];
    const entries = await Promise.all(ids.map(async (id) => [id, await this.loadUnits(id)] as const));
    return Object.fromEntries(entries) as Record<SubjectId, UnitInfo[]>;
  }

  // 載入特定題庫檔案（單元或魔王關）並做結構檢查
  async loadQuestionsByPath(relativeFile: string): Promise<QuestionItem[]> {
    // 題庫路徑只允許已知科目與題庫檔名格式，拒絕 ../、反斜線及外部 URL。
    const allowedPath = /^data\/subjects\/(chinese|english|math|social|science)\/(?:questions\/unit-\d{2}\.json|boss\.json)$/;
    if (!allowedPath.test(relativeFile)) {
      throw new Error('題庫路徑格式不合法，已拒絕載入非授權資源。');
    }
    const cached = this.questionsCache.get(relativeFile);
    if (cached) return cached;
    const raw = await this.fetchJson<unknown>(relativeFile);
    const valid = validateQuestionsPayload(raw, relativeFile);
    if (!valid.ok || !valid.data) throw new Error(valid.errorMessage);
    this.questionsCache.set(relativeFile, valid.data);
    return valid.data;
  }

  // 載入特定科目的魔王關綜合題組
  async loadBossQuestions(subjectId: SubjectId): Promise<QuestionItem[]> {
    return this.loadQuestionsByPath(`data/subjects/${subjectId}/boss.json`);
  }

  // 載入獎勵與外觀物品目錄（支援強制重載以避免熱更新後殘留舊快取）
  async loadRewardsCatalog(forceReload = false): Promise<RewardCatalogItem[]> {
    if (this.rewardsCache && !forceReload) return this.rewardsCache;
    const data = await this.fetchJson<RewardCatalogItem[]>('data/rewards.json');
    this.rewardsCache = data;
    return data;
  }

  // 載入成就定義
  async loadAchievements(): Promise<AchievementDef[]> {
    if (this.achievementsCache) return this.achievementsCache;
    const data = await this.fetchJson<AchievementDef[]>('data/achievements.json');
    this.achievementsCache = data;
    return data;
  }

  // 載入每日任務模板
  async loadDailyTasks(): Promise<DailyTaskTemplate[]> {
    if (this.dailyTasksCache) return this.dailyTasksCache;
    const data = await this.fetchJson<DailyTaskTemplate[]>('data/daily-tasks.json');
    this.dailyTasksCache = data;
    return data;
  }

  async loadWeeklyTasks(): Promise<WeeklyTaskTemplate[]> {
    if (this.weeklyTasksCache) return this.weeklyTasksCache;
    const data = await this.fetchJson<WeeklyTaskTemplate[]>('data/weekly-tasks.json');
    this.weeklyTasksCache = data;
    return data;
  }

  // 載入關卡獎勵與考前五階段設定
  async loadLevelConfigs(): Promise<LevelConfigData> {
    if (this.levelConfigCache) return this.levelConfigCache;
    const data = await this.fetchJson<LevelConfigData>('data/level-configs.json');
    this.levelConfigCache = data;
    return data;
  }
}

export const ContentLoader = new ContentLoaderService();
