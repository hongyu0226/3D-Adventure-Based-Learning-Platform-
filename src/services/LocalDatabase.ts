import {
  AnswerRecord,
  AnswerTotals,
  DailyTaskState,
  GameSettings,
  IslandLayout,
  PlayerProfile,
  RewardTransaction,
  UnitProgressRecord,
  WrongAnswerEntry,
  WeeklyTaskState,
} from '../types/learniverse';

import { countAnswer } from './RewardService';

// 本機玩家完整資料結構（搭配 localStorage 與 IndexedDB 分層儲存）
export interface PlayerSaveData {
  profile: PlayerProfile;
  settings: GameSettings;
  progress: Record<string, UnitProgressRecord>;
  answerRecords: AnswerRecord[];
  answerTotals: AnswerTotals;
  wrongAnswers: Record<string, WrongAnswerEntry>;
  inventoryIds: string[];
  islandLayout: IslandLayout;
  claimedAchievements: string[];
  rewardTransactions: RewardTransaction[];
  dailyTaskState: DailyTaskState;
  weeklyTaskState: WeeklyTaskState;
  unlockedTitleIds: string[];
  equippedTitleId: string | null;
  activeDates: string[];
}

const PROFILES_INDEX_KEY = 'learniverse_profiles_index_v1';
const ACTIVE_PROFILE_KEY = 'learniverse_active_profile_id_v1';
const SETTINGS_PREFIX = 'learniverse_settings_v1_';
const BGM_DEFAULT_MIGRATED_KEY = 'learniverse_bgm_default_migrated_v1';
const IDB_NAME = 'LearniverseLocalDB';
const IDB_STORE = 'playerSaves';
const IDB_VERSION = 1;

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultSettings(): GameSettings {
  return {
    examDate: '2027-01-15',
    graphicsQuality: 'high',
    sfxEnabled: true,
    bgmEnabled: true,
    bgmVolume: 0.22,
    speechRate: 0.95,
    englishHintLanguage: 'bilingual',
    unlockAllPreview: false,
  };
}

export function getWeekKey(date = new Date()): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - day);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const d = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultWeeklyTasks(weekKey = getWeekKey()): WeeklyTaskState {
  return { weekKey, subjectIds: [], unitIds: [], tasks: [
    { templateId: 'weekly_answers_40', progress: 0, claimed: false },
    { templateId: 'weekly_sessions_5', progress: 0, claimed: false },
    { templateId: 'weekly_units_3', progress: 0, claimed: false },
    { templateId: 'weekly_subjects_3', progress: 0, claimed: false },
    { templateId: 'weekly_boss_1', progress: 0, claimed: false },
  ] };
}

export function createDefaultDailyTasks(dateKey = getTodayKey()): DailyTaskState {
  return {
    dateKey,
    tasks: [
      { templateId: 'daily_main_unit', progress: 0, claimed: false },
      { templateId: 'daily_wrong_review', progress: 0, claimed: false },
      { templateId: 'daily_short_review', progress: 0, claimed: false },
      { templateId: 'daily_comprehensive', progress: 0, claimed: false },
    ],
  };
}

export function createDefaultIslandLayout(): IslandLayout {
  return {
    houseRoofColor: '#5C8DF6',
    houseWallColor: '#FFF7E8',
    groundTheme: 'meadow',
    placedItems: [
      { instanceId: 'starter-lamp-1', itemId: 'furn_lantern', x: -3.2, z: 2.8, rotationY: 0 },
      { instanceId: 'starter-flower-1', itemId: 'furn_flower_bush', x: 3.1, z: 2.5, rotationY: 0.4 },
    ],
    updatedAt: new Date().toISOString(),
  };
}

// 開啟 IndexedDB 資料庫連線
function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('瀏覽器不支援 IndexedDB'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'profileId' });
      }
    };
    req.onsuccess = () => {
      req.result.onversionchange = () => req.result.close();
      resolve(req.result);
    }
    req.onerror = () => reject(req.error || new Error('開啟本機資料庫失敗'));
  });
}

interface SaveSnapshot {
  revision?: number;
  payload: PlayerSaveData;
}

function snapshotTime(snapshot: SaveSnapshot | null): number {
  if (!snapshot) return 0;
  return snapshot.revision ?? (Date.parse(snapshot.payload.profile.lastActiveAt) || 0);
}

class LocalDatabaseService {
  // 讀取 localStorage 中紀錄的本機檔案清單摘要
  listLocalProfiles(): Array<Pick<PlayerProfile, 'id' | 'name' | 'level' | 'stars' | 'coins' | 'appearance' | 'lastActiveAt'> & { equippedTitleId?: string | null }> {
    try {
      const raw = localStorage.getItem(PROFILES_INDEX_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  getActiveProfileId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_PROFILE_KEY);
    } catch {
      return null;
    }
  }

  setActiveProfileId(profileId: string | null): void {
    try {
      if (profileId) {
        localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
      } else {
        localStorage.removeItem(ACTIVE_PROFILE_KEY);
      }
    } catch {
      // 忽略瀏覽器隱私模式儲存限制
    }
  }

  // 更新檔案清單索引與輕量設定於 localStorage
  private syncProfileSummaryToLocalStorage(save: PlayerSaveData): void {
    try {
      const list = this.listLocalProfiles().filter((p) => p.id !== save.profile.id);
      list.unshift({
        id: save.profile.id,
        name: save.profile.name,
        level: save.profile.level,
        stars: save.profile.stars,
        coins: save.profile.coins,
        appearance: save.profile.appearance,
        lastActiveAt: save.profile.lastActiveAt,
        equippedTitleId: save.equippedTitleId || null,
      });
      localStorage.setItem(PROFILES_INDEX_KEY, JSON.stringify(list));
      localStorage.setItem(`${SETTINGS_PREFIX}${save.profile.id}`, JSON.stringify(save.settings));
    } catch {
      // 忽略配額例外
    }
  }

  private queue: Promise<unknown> = Promise.resolve();
  private lastRevision = 0;

  private inOrder<T>(profileId: string, operation: () => Promise<T>): Promise<T> {
    const result = this.queue.then(async () => {
      if (typeof navigator !== 'undefined' && navigator.locks) {
        return await navigator.locks.request(`learniverse-save-${profileId}`, operation);
      }
      return operation();
    });
    this.queue = result.catch(() => undefined);
    return result;
  }

  private readFallback(profileId: string): SaveSnapshot | null {
    try {
      const raw = localStorage.getItem(`learniverse_fallback_${profileId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.payload?.profile?.id === profileId) return parsed;
      // 舊版備援直接存放玩家資料。
      if (parsed?.profile?.id === profileId) return { payload: parsed };
    } catch { /* 仍可使用 IndexedDB */ }
    return null;
  }

  private clearFallback(profileId: string) {
    try { localStorage.removeItem(`learniverse_fallback_${profileId}`); } catch { /* 主庫已提交 */ }
  }

  private async writePrimary(snapshot: SaveSnapshot): Promise<void> {
    const db = await openIdb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('玩家存檔交易失敗'));
        tx.objectStore(IDB_STORE).put({ profileId: snapshot.payload.profile.id, ...snapshot });
      });
    } finally { db.close(); }
  }

  savePlayerData(save: PlayerSaveData): Promise<void> {
    return this.inOrder(save.profile.id, async () => {
      const fallback = this.readFallback(save.profile.id);
      const revision = Math.max(Date.now(), this.lastRevision + 1, snapshotTime(fallback) + 1);
      this.lastRevision = revision;
      const snapshot = { revision, payload: save };
      try {
        await this.writePrimary(snapshot);
        this.clearFallback(save.profile.id);
      } catch {
        try {
          localStorage.setItem(`learniverse_fallback_${save.profile.id}`, JSON.stringify(snapshot));
        } catch {
          // 忽略無痕模式或本機儲存配額不足例外，避免中斷作答流程
        }
      }
      this.syncProfileSummaryToLocalStorage(save);
    });
  }

  loadPlayerData(profileId: string): Promise<PlayerSaveData | null> {
    return this.inOrder(profileId, async () => {
      const fallback = this.readFallback(profileId);
      let primary: SaveSnapshot | null = null;
      let primaryReadable = false;
      try {
        const db = await openIdb();
        try {
          primary = await new Promise<SaveSnapshot | null>((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(profileId);
            tx.oncomplete = () => resolve(req.result ?? null);
            tx.onabort = tx.onerror = () => reject(tx.error || new Error('讀取玩家存檔失敗'));
          });
          primaryReadable = true;
        } finally { db.close(); }
      } catch { /* 主庫暫時無法讀取時保留備援 */ }
      const useFallback = fallback && (!primary || snapshotTime(fallback) >= snapshotTime(primary));
      const selected = useFallback ? fallback : primary;
      if (!selected) return null;
      this.lastRevision = Math.max(this.lastRevision, snapshotTime(selected));
      if (useFallback && primaryReadable) {
        try {
          await this.writePrimary(selected);
          this.clearFallback(profileId);
        } catch { /* 下次載入會再次嘗試同步 */ }
      } else if (fallback && primaryReadable) {
        this.clearFallback(profileId);
      }
      return this.normalizeLoadedSave(selected.payload, profileId);
    });
  }

  // 刪除本機玩家檔案
  deletePlayerData(profileId: string): Promise<void> {
    return this.inOrder(profileId, () => this.deleteStoredProfile(profileId));
  }

  private async deleteStoredProfile(profileId: string): Promise<void> {
    const errors: string[] = [];
    try {
      const remaining = this.listLocalProfiles().filter((p) => p.id !== profileId);
      localStorage.setItem(PROFILES_INDEX_KEY, JSON.stringify(remaining));
    } catch (error) { errors.push(`檔案索引：${String(error)}`); }
    for (const key of [`${SETTINGS_PREFIX}${profileId}`, `learniverse_fallback_${profileId}`]) {
      try { localStorage.removeItem(key); } catch (error) { errors.push(`${key}：${String(error)}`); }
    }
    if (this.getActiveProfileId() === profileId) this.setActiveProfileId(null);
    try {
      const db = await openIdb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(profileId);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); reject(tx.error || new Error('刪除 IndexedDB 資料失敗')); };
        tx.onabort = () => { db.close(); reject(tx.error || new Error('刪除 IndexedDB 交易中止')); };
      });
    } catch (error) { errors.push(`IndexedDB：${String(error)}`); }
    if (errors.length) throw new Error(`部分玩家資料未能完整刪除：${errors.join('；')}`);
  }

  // 舊版存檔遷移：補齊新增欄位、修復缺失的巢狀物件，避免讀取舊資料時直接崩潰。
  normalizeLoadedSave(input: PlayerSaveData, fallbackProfileId?: string): PlayerSaveData {
    const today = getTodayKey();
    const raw = (input && typeof input === 'object' ? input : {}) as Partial<PlayerSaveData>;
    const rawProfile = (raw.profile && typeof raw.profile === 'object' ? raw.profile : {}) as Partial<PlayerProfile>;
    const rawAppearance = (rawProfile.appearance && typeof rawProfile.appearance === 'object'
      ? rawProfile.appearance
      : {}) as Partial<PlayerProfile['appearance']>;
    const defaultAppearance: PlayerProfile['appearance'] = {
      bodyColor: rawProfile.avatarColor || '#F5C84C',
      outfitId: 'outfit_none',
      hairId: 'hair_none',
      hatId: 'hat_none',
      accessoryId: 'accessory_none',
      backpackId: 'backpack_none',
      shoesId: 'shoes_none',
      expressionId: 'happy',
    };
    const now = new Date().toISOString();
    const profile: PlayerProfile = {
      id: rawProfile.id || fallbackProfileId || `legacy_${Date.now()}`,
      name: rawProfile.name || '小星星',
      level: Math.max(1, Number(rawProfile.level) || 1),
      xp: Math.max(0, Number(rawProfile.xp) || 0),
      xpToNext: Math.max(1, Number(rawProfile.xpToNext) || 100),
      stars: Math.max(0, Number(rawProfile.stars) || 0),
      totalStarsEarned: Math.max(0, Number(rawProfile.totalStarsEarned) || Number(rawProfile.stars) || 0),
      coins: Math.max(0, Number(rawProfile.coins) || 0),
      avatarColor: rawProfile.avatarColor || rawAppearance.bodyColor || defaultAppearance.bodyColor,
      appearance: { ...defaultAppearance, ...rawAppearance },
      createdAt: rawProfile.createdAt || now,
      lastActiveAt: rawProfile.lastActiveAt || now,
      totalStudySeconds: Math.max(0, Number(rawProfile.totalStudySeconds) || 0),
      completedTutorial: Boolean(rawProfile.completedTutorial),
    };

    // 每次重新載入網頁時，畫質預設回到高畫質；使用者可在本次遊玩期間切換模式。
    const settings = { ...createDefaultSettings(), ...(raw.settings || {}), graphicsQuality: 'high' as const };
    // 依玩家檔案獨立進行背景音樂與音量一次性升版遷移，確保老玩家一進遊戲就能清楚聽到背景音樂
    try {
      const v2Key = `${BGM_DEFAULT_MIGRATED_KEY}_v2_${profile.id}`;
      if (typeof localStorage !== 'undefined' && !localStorage.getItem(v2Key)) {
        settings.bgmEnabled = true;
        if (!raw.settings?.bgmVolume || raw.settings.bgmVolume <= 0.14) {
          settings.bgmVolume = 0.22;
        }
        localStorage.setItem(v2Key, '1');
      }
    } catch {
      // 忽略無痕模式或受限環境
    }
    const rawIsland = (raw.islandLayout && typeof raw.islandLayout === 'object' ? raw.islandLayout : {}) as Partial<IslandLayout>;
    const islandLayout: IslandLayout = {
      ...createDefaultIslandLayout(),
      ...rawIsland,
      placedItems: Array.isArray(rawIsland.placedItems) ? rawIsland.placedItems : createDefaultIslandLayout().placedItems,
      updatedAt: rawIsland.updatedAt || now,
    };
    const dailyTaskState = raw.dailyTaskState?.dateKey === today && Array.isArray(raw.dailyTaskState.tasks)
      ? raw.dailyTaskState
      : createDefaultDailyTasks(today);
    const currentWeekKey = getWeekKey();
    const weeklyTaskState: WeeklyTaskState = raw.weeklyTaskState?.weekKey === currentWeekKey && Array.isArray(raw.weeklyTaskState.tasks)
      ? { ...raw.weeklyTaskState, subjectIds: Array.isArray(raw.weeklyTaskState.subjectIds) ? raw.weeklyTaskState.subjectIds : [], unitIds: Array.isArray(raw.weeklyTaskState.unitIds) ? raw.weeklyTaskState.unitIds : [] }
      : createDefaultWeeklyTasks(currentWeekKey);

    return {
      profile,
      settings,
      progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
      answerRecords: Array.isArray(raw.answerRecords) ? raw.answerRecords : [],
      answerTotals: raw.answerTotals ?? (Array.isArray(raw.answerRecords) ? raw.answerRecords : [])
        .filter(record => record && ['math', 'chinese', 'english', 'science', 'social'].includes(record.subjectId))
        .reduce(countAnswer, {}),
      wrongAnswers: raw.wrongAnswers && typeof raw.wrongAnswers === 'object' ? raw.wrongAnswers : {},
      inventoryIds: Array.isArray(raw.inventoryIds) ? raw.inventoryIds : [],
      islandLayout,
      claimedAchievements: Array.isArray(raw.claimedAchievements) ? raw.claimedAchievements : [],
      rewardTransactions: Array.isArray(raw.rewardTransactions) ? raw.rewardTransactions : [],
      dailyTaskState,
      weeklyTaskState,
      unlockedTitleIds: Array.isArray(raw.unlockedTitleIds) && raw.unlockedTitleIds.length ? raw.unlockedTitleIds : ['title_newcomer'],
      equippedTitleId: typeof raw.equippedTitleId === 'string' ? raw.equippedTitleId : 'title_newcomer',
      activeDates: Array.isArray(raw.activeDates) ? [...new Set(raw.activeDates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-400) : [],
    };
  }
}

export const LocalDatabase = new LocalDatabaseService();
