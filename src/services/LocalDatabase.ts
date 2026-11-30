import {
  AnswerRecord,
  DailyTaskState,
  GameSettings,
  IslandLayout,
  PlayerProfile,
  RewardTransaction,
  UnitProgressRecord,
  WrongAnswerEntry,
} from '../types/learniverse';

// 本機玩家完整資料結構（搭配 localStorage 與 IndexedDB 分層儲存）
export interface PlayerSaveData {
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

const PROFILES_INDEX_KEY = 'learniverse_profiles_index_v1';
const ACTIVE_PROFILE_KEY = 'learniverse_active_profile_id_v1';
const SETTINGS_PREFIX = 'learniverse_settings_v1_';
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
    bgmEnabled: false,
    speechRate: 0.95,
    englishHintLanguage: 'bilingual',
    unlockAllPreview: false,
  };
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
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('開啟本機資料庫失敗'));
  });
}

class LocalDatabaseService {
  // 讀取 localStorage 中紀錄的本機檔案清單摘要
  listLocalProfiles(): Array<Pick<PlayerProfile, 'id' | 'name' | 'level' | 'stars' | 'coins' | 'appearance' | 'lastActiveAt'>> {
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
      });
      localStorage.setItem(PROFILES_INDEX_KEY, JSON.stringify(list));
      localStorage.setItem(`${SETTINGS_PREFIX}${save.profile.id}`, JSON.stringify(save.settings));
    } catch {
      // 忽略配額例外
    }
  }

  // 將大量作答紀錄、錯題、背包與島嶼擺設寫入 IndexedDB（同時備援至 localStorage）
  async savePlayerData(save: PlayerSaveData): Promise<void> {
    this.syncProfileSummaryToLocalStorage(save);
    try {
      const db = await openIdb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        store.put({ profileId: save.profile.id, payload: save });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('儲存 IndexedDB 失敗'));
      });
    } catch {
      // 若瀏覽器環境禁用 IndexedDB，則退回使用 localStorage 備援
      localStorage.setItem(`learniverse_fallback_${save.profile.id}`, JSON.stringify(save));
    }
  }

  // 載入指定玩家完整紀錄
  async loadPlayerData(profileId: string): Promise<PlayerSaveData | null> {
    try {
      const db = await openIdb();
      const record = await new Promise<{ profileId: string; payload: PlayerSaveData } | undefined>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get(profileId);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('讀取 IndexedDB 失敗'));
      });
      if (record?.payload) {
        return this.normalizeLoadedSave(record.payload);
      }
    } catch {
      // 改由備援讀取
    }
    try {
      const fallbackRaw = localStorage.getItem(`learniverse_fallback_${profileId}`);
      if (!fallbackRaw) return null;
      return this.normalizeLoadedSave(JSON.parse(fallbackRaw) as PlayerSaveData);
    } catch {
      return null;
    }
  }

  // 刪除本機玩家檔案
  async deletePlayerData(profileId: string): Promise<void> {
    const remaining = this.listLocalProfiles().filter((p) => p.id !== profileId);
    localStorage.setItem(PROFILES_INDEX_KEY, JSON.stringify(remaining));
    localStorage.removeItem(`${SETTINGS_PREFIX}${profileId}`);
    localStorage.removeItem(`learniverse_fallback_${profileId}`);
    if (this.getActiveProfileId() === profileId) {
      this.setActiveProfileId(null);
    }
    try {
      const db = await openIdb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(profileId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // 忽略錯誤
    }
  }

  // 若跨日則自動重設今日每日任務進度
  private normalizeLoadedSave(save: PlayerSaveData): PlayerSaveData {
    const today = getTodayKey();
    if (!save.dailyTaskState || save.dailyTaskState.dateKey !== today) {
      save.dailyTaskState = createDefaultDailyTasks(today);
    }
    if (!save.settings) {
      save.settings = createDefaultSettings();
    }
    if (!save.islandLayout) {
      save.islandLayout = createDefaultIslandLayout();
    }
    if (!save.profile.appearance.outfitId) {
      save.profile.appearance.outfitId = 'outfit_none';
    }
    if (!save.profile.appearance.hairId) {
      save.profile.appearance.hairId = 'hair_none';
    }
    return save;
  }
}

export const LocalDatabase = new LocalDatabaseService();
