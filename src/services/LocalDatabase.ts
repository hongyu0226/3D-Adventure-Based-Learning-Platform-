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
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); reject(tx.error || new Error('儲存 IndexedDB 失敗')); };
        tx.onabort = () => { db.close(); reject(tx.error || new Error('IndexedDB 儲存交易已中止')); };
      });
    } catch (idbError) {
      // IndexedDB 不可用時改用 localStorage；若備援也失敗，保留明確錯誤供 UI 提示。
      try {
        localStorage.setItem(`learniverse_fallback_${save.profile.id}`, JSON.stringify(save));
      } catch (fallbackError) {
        throw new Error(`玩家資料儲存失敗（IndexedDB：${String(idbError)}；localStorage：${String(fallbackError)}）`);
      }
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
        tx.oncomplete = () => db.close();
        tx.onerror = () => db.close();
        tx.onabort = () => db.close();
      });
      if (record?.payload) {
        return this.normalizeLoadedSave(record.payload, profileId);
      }
    } catch {
      // 改由備援讀取
    }
    try {
      const fallbackRaw = localStorage.getItem(`learniverse_fallback_${profileId}`);
      if (!fallbackRaw) return null;
      return this.normalizeLoadedSave(JSON.parse(fallbackRaw) as PlayerSaveData, profileId);
    } catch {
      return null;
    }
  }

  // 刪除本機玩家檔案
  async deletePlayerData(profileId: string): Promise<void> {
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

    return {
      profile,
      settings,
      progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
      answerRecords: Array.isArray(raw.answerRecords) ? raw.answerRecords : [],
      wrongAnswers: raw.wrongAnswers && typeof raw.wrongAnswers === 'object' ? raw.wrongAnswers : {},
      inventoryIds: Array.isArray(raw.inventoryIds) ? raw.inventoryIds : [],
      islandLayout,
      claimedAchievements: Array.isArray(raw.claimedAchievements) ? raw.claimedAchievements : [],
      rewardTransactions: Array.isArray(raw.rewardTransactions) ? raw.rewardTransactions : [],
      dailyTaskState,
      activeDates: Array.isArray(raw.activeDates) ? [...new Set(raw.activeDates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-400) : [],
    };
  }
}

export const LocalDatabase = new LocalDatabaseService();
