import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AchievementDef,
  AnswerRecord,
  AppScreen,
  CharacterAppearance,
  DailyTaskTemplate,
  DifficultyLevel,
  GameSettings,
  IslandLayout,
  OverlayModal,
  PlayerProfile,
  QuestionItem,
  RewardCatalogItem,
  SubjectId,
  SubjectInfo,
  UnitInfo,
  UnitProgressRecord,
  WrongAnswerEntry,
  WeeklyTaskTemplate,
  TitleDefinition,
} from '../types/learniverse';
import { ContentLoader, GameModeMeta, LevelConfigData } from '../services/ContentLoader';
import {
  createDefaultDailyTasks,
  createDefaultIslandLayout,
  createDefaultSettings,
  getTodayKey,
  getWeekKey,
  createDefaultWeeklyTasks,
  LocalDatabase,
  PlayerSaveData,
} from '../services/LocalDatabase';
import { countAnswer, computeAchievementProgress, grantRewards, xpRequiredForLevel } from '../services/RewardService';
import {
  analyzeKnowledgePoints,
  calculateExamCountdown,
  KnowledgePointStat,
  SubjectAnalyticsSummary,
  summarizeSubjects,
} from '../services/AnalyticsService';
import { SoundService } from '../services/SoundService';
import { QuestionRepository } from '../services/QuestionRepository';
import { resolveEggyStageConfig } from '../data/eggyStageMatrix';
import { STARTER_TITLE_ID, TITLE_CATALOG } from '../data/titleCatalog';

// 進行中關卡工作階段設定
export interface ActiveQuizSession {
  subjectId: SubjectId;
  unit: UnitInfo | null;
  difficulty: DifficultyLevel | 'full' | 'boss' | 'mock';
  questions: QuestionItem[];
  title: string;
  isBoss?: boolean;
  isMockExam?: boolean;
}

// 3D 世界跨元件輸入信號（使用 MutableRef 避免每幀觸發 React 重繪）
export interface WorldInputState {
  moveX: number; // -1 (左) ~ +1 (右)
  moveY: number; // -1 (後) ~ +1 (前)
  jumpRequested: boolean;
  dashRequested: boolean; // 蛋仔翻滾加速衝刺
  shieldRequested: boolean; // 蛋仔泡泡防護盾
  interactRequested: boolean;
}

interface GameContextValue {
  // 靜態教材與遊戲定義資料
  subjects: SubjectInfo[];
  gameModes: GameModeMeta[];
  allUnits: Record<SubjectId, UnitInfo[]>;
  rewardsCatalog: RewardCatalogItem[];
  achievements: AchievementDef[];
  dailyTaskTemplates: DailyTaskTemplate[];
  weeklyTaskTemplates: WeeklyTaskTemplate[];
  titles: TitleDefinition[];
  levelConfig: LevelConfigData | null;
  loadError: string | null;

  // 本機玩家存檔與即時分析
  save: PlayerSaveData | null;
  localProfiles: ReturnType<typeof LocalDatabase.listLocalProfiles>;
  kpStats: KnowledgePointStat[];
  subjectSummaries: Record<SubjectId, SubjectAnalyticsSummary> | null;
  examCountdown: { daysLeft: number; currentStage: LevelConfigData['examStages'][number] } | null;

  // 導航與 UI 狀態
  screen: AppScreen;
  setScreen: (s: AppScreen) => void;
  modal: OverlayModal;
  setModal: (m: OverlayModal) => void;
  selectedSubjectId: SubjectId;
  setSelectedSubjectId: (id: SubjectId) => void;
  selectedUnit: UnitInfo | null;
  setSelectedUnit: (u: UnitInfo | null) => void;
  activeQuiz: ActiveQuizSession | null;
  videoLessonQuestion: QuestionItem | null;
  setVideoLessonQuestion: (q: QuestionItem | null) => void;
  pendingWrongReviewId: string | null;
  setPendingWrongReviewId: (id: string | null) => void;

  // 3D 大廳與場景互動提示
  nearbyTarget: { kind: 'subject' | 'island' | 'tasks' | 'npc' | 'gate'; id: string; label: string } | null;
  setNearbyTarget: (t: { kind: 'subject' | 'island' | 'tasks' | 'npc' | 'gate'; id: string; label: string } | null) => void;
  worldInputRef: React.MutableRefObject<WorldInputState>;

  // 玩家操作動作
  createNewProfile: (name: string, appearance: CharacterAppearance) => Promise<void>;
  selectExistingProfile: (profileId: string) => Promise<void>;
  importRestoredSave: (restored: PlayerSaveData) => Promise<void>;
  deleteLocalProfile: (profileId: string) => Promise<void>;
  switchProfileScreen: () => void;
  markTutorialCompleted: () => void;
  updateAppearance: (appearance: CharacterAppearance) => void;
  updateProfileName: (name: string) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  buyOrUnlockItem: (itemId: string, priceCoins: number, priceStars?: number) => boolean;
  unlockAndEquipBundle: (items: { id: string; priceCoins: number; priceStars?: number }[], appearance: CharacterAppearance) => boolean;
  updateIslandLayout: (layout: IslandLayout) => void;

  // 學習與答題紀錄寫入動作
  enterSubjectWorld: (subjectId: SubjectId) => void;
  openChapterMap: (subjectId: SubjectId) => void;
  startUnitQuiz: (subjectId: SubjectId, unit: UnitInfo, mode: DifficultyLevel | 'full') => Promise<void>;
  startBossQuiz: (subjectId: SubjectId) => Promise<void>;
  startMockExam: (subjectFilter: SubjectId | 'all') => Promise<void>;
  exitQuizToChapterOrLobby: () => void;
  markQuestionMastered: (questionId: string) => void;
  recordQuestionOutcome: (payload: {
    question: QuestionItem;
    firstAttempt: string;
    secondAttempt?: string;
    isCorrectFirstTry: boolean;
    isCorrectFinal: boolean;
    usedHint: boolean;
    viewedExplanation: boolean;
    passedSimilarCheck: boolean;
  }) => void;
  completeQuizSession: (payload: {
    accuracyPercent: number;
    firstTryCorrectCount: number;
    totalQuestions: number;
    studySeconds: number;
    missionCompleted?: boolean;
  }) => { earnedXp: number; earnedCoins: number; earnedStars: number; leveledUp: boolean };
  markWrongAnswerReviewed: (questionId: string, understoodNow: boolean) => void;
  claimUnitChest: (unitId: string) => boolean;
  claimDailyTaskReward: (templateId: string) => boolean;
  claimWeeklyTaskReward: (templateId: string) => boolean;
  equipTitle: (titleId: string) => boolean;
  claimAchievementReward: (achievementId: string) => boolean;
  retryLoadContent: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subjects, setSubjects] = useState<SubjectInfo[]>([]);
  const [gameModes, setGameModes] = useState<GameModeMeta[]>([]);
  const [allUnits, setAllUnits] = useState<Record<SubjectId, UnitInfo[]>>({
    chinese: [],
    english: [],
    math: [],
    social: [],
    science: [],
  });
  const [rewardsCatalog, setRewardsCatalog] = useState<RewardCatalogItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementDef[]>([]);
  const achievementsRef = useRef<AchievementDef[]>([]);
  const [dailyTaskTemplates, setDailyTaskTemplates] = useState<DailyTaskTemplate[]>([]);
  const [weeklyTaskTemplates, setWeeklyTaskTemplates] = useState<WeeklyTaskTemplate[]>([]);
  const [titles] = useState<TitleDefinition[]>(TITLE_CATALOG);
  const [levelConfig, setLevelConfig] = useState<LevelConfigData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [save, setSave] = useState<PlayerSaveData | null>(null);
  const saveRef = useRef<PlayerSaveData | null>(null);
  const quizSettlementClaimedRef = useRef(false);
  useEffect(() => { saveRef.current = save; }, [save]);
  useEffect(() => { achievementsRef.current = achievements; }, [achievements]);
  const [localProfiles, setLocalProfiles] = useState(() => LocalDatabase.listLocalProfiles());
  const [screen, setScreen] = useState<AppScreen>('loading');
  const [modal, setModal] = useState<OverlayModal>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId>('math');
  const [selectedUnit, setSelectedUnit] = useState<UnitInfo | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizSession | null>(null);
  const [videoLessonQuestion, setVideoLessonQuestion] = useState<QuestionItem | null>(null);
  const [pendingWrongReviewId, setPendingWrongReviewId] = useState<string | null>(null);
  const [nearbyTarget, setNearbyTarget] = useState<GameContextValue['nearbyTarget']>(null);

  const worldInputRef = useRef<WorldInputState>({
    moveX: 0,
    moveY: 0,
    jumpRequested: false,
    dashRequested: false,
    shieldRequested: false,
    interactRequested: false,
  });

  // 將最新存檔同步寫入瀏覽器 IndexedDB 與 localStorage
  const commitSave = useCallback((updater: (prev: PlayerSaveData) => PlayerSaveData) => {
    const current = saveRef.current;
    if (!current) return;
    const updated = updater(current);
    const activeDates = updated.activeDates || [];
    const alreadyUnlocked = new Set(updated.unlockedTitleIds || [STARTER_TITLE_ID]);
    const achievementProgressSave = updated;
    // 成就達標即自動永久收藏對應頭銜；金幣／XP 獎勵仍由玩家在成就館領取。
    achievementsRef.current.forEach((achievement) => {
      if (achievement.rewardTitleId && computeAchievementProgress(achievementProgressSave, achievement.metric, achievement.subjectId) >= achievement.target) {
        alreadyUnlocked.add(achievement.rewardTitleId);
      }
    });
    const next: PlayerSaveData = {
      ...updated,
      unlockedTitleIds: [...alreadyUnlocked],
      activeDates,
      profile: { ...updated.profile, lastActiveAt: new Date().toISOString() },
    };
    // 先同步 ref，避免同一個事件迴圈內連續操作讀到舊存檔；React updater 保持純函式。
    saveRef.current = next;
    setSave(next);
    SoundService.setConfig(next.settings.sfxEnabled, next.settings.speechRate, next.settings.bgmEnabled, next.settings.bgmVolume ?? 0.22);
    void LocalDatabase.savePlayerData(next).then(() => {
      setLocalProfiles(LocalDatabase.listLocalProfiles());
    }).catch((error) => {
      console.error('玩家存檔寫入失敗：', error);
    });
  }, []);

  // 舊玩家載入後也會依既有紀錄補發已達標的永久頭銜，不需重新完成成就。
  useEffect(() => {
    if (!save || !achievements.length) return;
    const unlocked = new Set(save.unlockedTitleIds || [STARTER_TITLE_ID]);
    achievements.forEach((achievement) => {
      if (achievement.rewardTitleId && computeAchievementProgress(save, achievement.metric, achievement.subjectId) >= achievement.target) {
        unlocked.add(achievement.rewardTitleId);
      }
    });
    if (unlocked.size !== save.unlockedTitleIds.length) {
      commitSave((prev) => ({ ...prev, unlockedTitleIds: [...unlocked] }));
    }
  }, [save, achievements, commitSave]);

  // 玩家若讓遊戲跨夜保持開啟，回到分頁時也立即刷新每日與每週任務，不必重新整理網頁。
  useEffect(() => {
    const refreshDailyTasksForToday = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const current = saveRef.current;
      if (!current) return;
      const today = getTodayKey();
      const weekKey = getWeekKey();
      const dailyTaskState = current.dailyTaskState.dateKey === today ? current.dailyTaskState : createDefaultDailyTasks(today);
      const weeklyTaskState = current.weeklyTaskState?.weekKey === weekKey ? current.weeklyTaskState : createDefaultWeeklyTasks(weekKey);
      if (dailyTaskState === current.dailyTaskState && weeklyTaskState === current.weeklyTaskState) return;
      commitSave((prev) => ({ ...prev, dailyTaskState, weeklyTaskState }));
    };
    window.addEventListener('focus', refreshDailyTasksForToday);
    document.addEventListener('visibilitychange', refreshDailyTasksForToday);
    return () => {
      window.removeEventListener('focus', refreshDailyTasksForToday);
      document.removeEventListener('visibilitychange', refreshDailyTasksForToday);
    };
  }, [commitSave]);

  // 每次開啟島嶼家具商店或角色背包時自動重載最新商品清單，避免瀏覽器或熱更新殘留舊快取
  useEffect(() => {
    if (modal !== 'islandShop' && modal !== 'backpack') return;
    let active = true;
    ContentLoader.loadRewardsCatalog(true)
      .then((freshRewards) => {
        if (active) setRewardsCatalog(freshRewards);
      })
      .catch(() => {
        /* 保持既有商品清單 */
      });
    return () => {
      active = false;
    };
  }, [modal]);

  // 載入靜態教材與恢復上次使用的本機檔案
  const bootstrap = useCallback(async () => {
    setLoadError(null);
    setScreen('loading');
    try {
      const [subs, modes, unitsMap, rewards, achs, daily, weekly, lvlCfg] = await Promise.all([
        ContentLoader.loadSubjects(),
        ContentLoader.loadGameModes(),
        ContentLoader.loadAllUnits(),
        ContentLoader.loadRewardsCatalog(),
        ContentLoader.loadAchievements(),
        ContentLoader.loadDailyTasks(),
        ContentLoader.loadWeeklyTasks(),
        ContentLoader.loadLevelConfigs(),
      ]);
      setSubjects(subs);
      setGameModes(modes);
      setAllUnits(unitsMap);
      setRewardsCatalog(rewards);
      setAchievements(achs);
      setDailyTaskTemplates(daily);
      setWeeklyTaskTemplates(weekly);
      setLevelConfig(lvlCfg);

      const profiles = LocalDatabase.listLocalProfiles();
      setLocalProfiles(profiles);
      const activeId = LocalDatabase.getActiveProfileId();

      if (activeId) {
        const loaded = await LocalDatabase.loadPlayerData(activeId);
        if (loaded) {
          // 補齊新版本新增的初始免費造型與裝飾品，確保舊存檔也能立即使用
          const starterIds = rewards.filter((r) => r.starterUnlocked).map((r) => r.id);
          const mergedIds = Array.from(new Set([...loaded.inventoryIds, ...starterIds]));
          const hydratedSave = {
            ...loaded,
            inventoryIds: mergedIds,
            activeDates: loaded.activeDates || [],
          };
          void LocalDatabase.savePlayerData(hydratedSave).catch((error) => console.error('玩家存檔同步失敗：', error));
          // 舊版檔案摘要在同步後補入目前裝備頭銜，讓「選擇冒險者檔案」立即顯示正確狀態。
          setLocalProfiles(LocalDatabase.listLocalProfiles());
          SoundService.setConfig(hydratedSave.settings.sfxEnabled, hydratedSave.settings.speechRate, hydratedSave.settings.bgmEnabled, hydratedSave.settings.bgmVolume ?? 0.22);
          saveRef.current = hydratedSave;
          setSave(hydratedSave);
          // 略作優雅過場進入 3D 大廳
          setTimeout(() => setScreen('lobby'), 450);
          return;
        }
      }
      setTimeout(() => setScreen('profileSetup'), 450);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '載入教材資料時發生未預期錯誤。');
    }
  }, []);

  useEffect(() => {
    // 進入網頁時先依預設啟動音效與背景音樂設定，首次點擊或按鍵即刻喚醒播放
    SoundService.setConfig(true, 0.95, true, 0.22);
    bootstrap();
  }, [bootstrap]);

  // 建立新本機學生檔案與初始進度（五科第一關預設解鎖）
  const createNewProfile = useCallback(
    async (name: string, appearance: CharacterAppearance) => {
      const id = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const profile: PlayerProfile = {
        id,
        name: name.trim() || '小星星',
        level: 1,
        xp: 0,
        xpToNext: xpRequiredForLevel(1),
        stars: 0,
        totalStarsEarned: 0,
        coins: 200, // 贈送冒險啟程零用金
        avatarColor: appearance.bodyColor,
        appearance,
        createdAt: now,
        lastActiveAt: now,
        totalStudySeconds: 0,
        completedTutorial: false,
      };

      const initialProgress: Record<string, UnitProgressRecord> = {};
      (['chinese', 'english', 'math', 'social', 'science'] as SubjectId[]).forEach((subId) => {
        const units = allUnits[subId] || [];
        units.forEach((u, idx) => {
          initialProgress[u.id] = {
            unitId: u.id,
            subjectId: subId,
            unlocked: idx === 0, // 五科各第一單元立即可玩
            completedDifficulties: [],
            bestStars: 0,
            bestAccuracy: 0,
            attempts: 0,
            chestClaimed: false,
          };
        });
      });

      const starterItems = rewardsCatalog.filter((r) => r.starterUnlocked).map((r) => r.id);
      const newSave: PlayerSaveData = {
        profile,
        settings: createDefaultSettings(),
        progress: initialProgress,
        answerRecords: [],
        answerTotals: {},
        wrongAnswers: {},
        inventoryIds: starterItems,
        islandLayout: createDefaultIslandLayout(),
        claimedAchievements: [],
        rewardTransactions: [],
        dailyTaskState: createDefaultDailyTasks(getTodayKey()),
        weeklyTaskState: createDefaultWeeklyTasks(getWeekKey()),
        unlockedTitleIds: [STARTER_TITLE_ID],
        equippedTitleId: STARTER_TITLE_ID,
        activeDates: [],
      };

      await LocalDatabase.savePlayerData(newSave);
      LocalDatabase.setActiveProfileId(id);
      SoundService.setConfig(
        newSave.settings.sfxEnabled,
        newSave.settings.speechRate,
        newSave.settings.bgmEnabled,
        newSave.settings.bgmVolume ?? 0.22
      );
      setLocalProfiles(LocalDatabase.listLocalProfiles());
      saveRef.current = newSave;
      setSave(newSave);
      setScreen('lobby');
      setModal('tutorial');
    },
    [allUnits, rewardsCatalog]
  );

  const selectExistingProfile = useCallback(async (profileId: string) => {
    const loaded = await LocalDatabase.loadPlayerData(profileId);
    if (!loaded) return;
    // 補齊新版本新增的初始免費造型與裝飾品
    const starterIds = rewardsCatalog.filter((r) => r.starterUnlocked).map((r) => r.id);
    const mergedIds = Array.from(new Set([...loaded.inventoryIds, ...starterIds]));
    const hydrated = {
      ...loaded,
      inventoryIds: mergedIds,
      activeDates: loaded.activeDates || [],
    };
    void LocalDatabase.savePlayerData(hydrated).catch((error) => console.error('玩家存檔同步失敗：', error));
    LocalDatabase.setActiveProfileId(profileId);
    SoundService.setConfig(hydrated.settings.sfxEnabled, hydrated.settings.speechRate, hydrated.settings.bgmEnabled, hydrated.settings.bgmVolume ?? 0.22);
    saveRef.current = hydrated;
    setSave(hydrated);
    setScreen('lobby');
    setModal(null);
  }, [rewardsCatalog]);

  const importRestoredSave = useCallback(async (restored: PlayerSaveData) => {
    const normalized = LocalDatabase.normalizeLoadedSave(restored);
    await LocalDatabase.savePlayerData(normalized);
    LocalDatabase.setActiveProfileId(normalized.profile.id);
    SoundService.setConfig(normalized.settings.sfxEnabled, normalized.settings.speechRate, normalized.settings.bgmEnabled, normalized.settings.bgmVolume ?? 0.22);
    setLocalProfiles(LocalDatabase.listLocalProfiles());
    saveRef.current = normalized;
    setSave(normalized);
    setScreen('lobby');
    // 不主動關閉彈窗：設定頁需要留在畫面上顯示匯入成功訊息。
  }, []);

  const deleteLocalProfile = useCallback(async (profileId: string) => {
    await LocalDatabase.deletePlayerData(profileId);
    setLocalProfiles(LocalDatabase.listLocalProfiles());
    if (save?.profile.id === profileId) {
      saveRef.current = null;
      setSave(null);
      setScreen('profileSetup');
    }
  }, [save?.profile.id]);

  const switchProfileScreen = useCallback(() => {
    setModal(null);
    setScreen('profileSetup');
  }, []);

  const markTutorialCompleted = useCallback(() => {
    commitSave((prev) => ({
      ...prev,
      profile: { ...prev.profile, completedTutorial: true },
    }));
    setModal(null);
  }, [commitSave]);

  const updateAppearance = useCallback(
    (appearance: CharacterAppearance) => {
      commitSave((prev) => ({
        ...prev,
        profile: { ...prev.profile, appearance, avatarColor: appearance.bodyColor },
      }));
    },
    [commitSave]
  );

  const updateProfileName = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      commitSave((prev) => ({
        ...prev,
        profile: { ...prev.profile, name: trimmed },
      }));
    },
    [commitSave]
  );

  const updateSettings = useCallback(
    (partial: Partial<GameSettings>) => {
      commitSave((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [commitSave]
  );

  const buyOrUnlockItem = useCallback(
    (itemId: string, priceCoins: number, priceStars = 0) => {
      if (!save) return false;
      if (save.inventoryIds.includes(itemId)) return true;
      if (save.profile.coins < priceCoins || save.profile.stars < priceStars) return false;
      SoundService.playCoin();
      commitSave((prev) => {
        if (prev.inventoryIds.includes(itemId) || prev.profile.coins < priceCoins || prev.profile.stars < priceStars) return prev;
        return {
          ...prev,
          profile: { ...prev.profile, coins: prev.profile.coins - priceCoins, stars: prev.profile.stars - priceStars },
          inventoryIds: [...prev.inventoryIds, itemId],
          rewardTransactions: [
            ...(priceCoins > 0 ? [{ id: `tx_buy_coin_${Date.now()}`, sourceKey: `shop_${itemId}`, sourceLabel: '購買裝飾外觀（金幣）', type: 'coins' as const, amount: -priceCoins, itemId, createdAt: new Date().toISOString() }] : []),
            ...(priceStars > 0 ? [{ id: `tx_buy_star_${Date.now()}`, sourceKey: `shop_${itemId}`, sourceLabel: '購買裝飾外觀（星星）', type: 'stars' as const, amount: -priceStars, itemId, createdAt: new Date().toISOString() }] : []),
            ...prev.rewardTransactions,
          ].slice(0, 200),
        };
      });
      return true;
    },
    [save, commitSave]
  );

  // 整套造型以尚未擁有部件的金幣與星星總價原子扣款
  const unlockAndEquipBundle = useCallback(
    (items: { id: string; priceCoins: number; priceStars?: number }[], appearance: CharacterAppearance) => {
      if (!save) return false;
      const missing = items.filter((it) => !save.inventoryIds.includes(it.id));
      const totalCoins = missing.reduce((sum, it) => sum + it.priceCoins, 0);
      const totalStars = missing.reduce((sum, it) => sum + (it.priceStars || 0), 0);
      if (save.profile.coins < totalCoins || save.profile.stars < totalStars) return false;
      SoundService.playFanfare();
      commitSave((prev) => {
        const prevMissing = items.filter((it) => !prev.inventoryIds.includes(it.id));
        const coins = prevMissing.reduce((sum, it) => sum + it.priceCoins, 0);
        const stars = prevMissing.reduce((sum, it) => sum + (it.priceStars || 0), 0);
        if (prev.profile.coins < coins || prev.profile.stars < stars) return prev;
        const newIds = Array.from(new Set([...prev.inventoryIds, ...prevMissing.map((m) => m.id)]));
        const now = new Date().toISOString();
        const txs = [
          ...(coins > 0 ? [{ id: `tx_bundle_coin_${Date.now()}`, sourceKey: `shop_bundle_${appearance.outfitId || 'set'}`, sourceLabel: '購買整套造型（金幣）', type: 'coins' as const, amount: -coins, itemId: prevMissing[0]?.id, createdAt: now }] : []),
          ...(stars > 0 ? [{ id: `tx_bundle_star_${Date.now()}`, sourceKey: `shop_bundle_${appearance.outfitId || 'set'}`, sourceLabel: '購買整套造型（星星）', type: 'stars' as const, amount: -stars, itemId: prevMissing[0]?.id, createdAt: now }] : []),
          ...prev.rewardTransactions,
        ].slice(0, 200);
        return {
          ...prev,
          profile: { ...prev.profile, coins: prev.profile.coins - coins, stars: prev.profile.stars - stars, appearance, avatarColor: appearance.bodyColor },
          inventoryIds: newIds,
          rewardTransactions: txs,
        };
      });
      return true;
    },
    [save, commitSave]
  );

  const updateIslandLayout = useCallback(
    (layout: IslandLayout) => {
      commitSave((prev) => ({
        ...prev,
        islandLayout: { ...layout, updatedAt: new Date().toISOString() },
      }));
    },
    [commitSave]
  );

  // 切換主畫面時自動清除任何殘留的「按 E 或點擊進入」靠近提示狀態
  useEffect(() => {
    setNearbyTarget(null);
  }, [screen]);

  const enterSubjectWorld = useCallback((subjectId: SubjectId) => {
    SoundService.playPortalTransition(subjectId);
    setNearbyTarget(null);
    setSelectedSubjectId(subjectId);
    setModal(null);
    setScreen('subjectWorld');
  }, []);

  const openChapterMap = useCallback((subjectId: SubjectId) => {
    SoundService.playPortalTransition('map');
    setNearbyTarget(null);
    setSelectedSubjectId(subjectId);
    setModal(null);
    setScreen('chapterMap');
  }, []);

  const startUnitQuiz = useCallback(
    async (subjectId: SubjectId, unit: UnitInfo, mode: DifficultyLevel | 'full') => {
      const selected = await QuestionRepository.getUnitQuestions(subjectId, unit.id, mode);
      const stageCfg = resolveEggyStageConfig(subjectId, unit.order, mode, false);
      SoundService.playStageIntroCue(subjectId, unit.order, stageCfg.layoutStyle, false);
      setNearbyTarget(null);
      setSelectedSubjectId(subjectId);
      setSelectedUnit(unit);
      quizSettlementClaimedRef.current = false;
      setActiveQuiz({
        subjectId,
        unit,
        difficulty: mode,
        questions: selected,
        title: `${unit.title}（${mode === 'basic' ? '基礎 ★' : mode === 'intermediate' ? '進階 ★★' : mode === 'challenge' ? '挑戰 ★★★' : '全單元 20 題'}）`,
      });
      setModal(null);
      setScreen('quizMode');
    },
    []
  );

  const startBossQuiz = useCallback(async (subjectId: SubjectId) => {
    const bossQs = await QuestionRepository.getBossQuestions(subjectId);
    const sub = subjects.find((s) => s.id === subjectId);
    SoundService.playStageIntroCue(subjectId, 6, 'circular_turntable', true);
    setNearbyTarget(null);
    setSelectedSubjectId(subjectId);
    setSelectedUnit(null);
    quizSettlementClaimedRef.current = false;
    setActiveQuiz({
      subjectId,
      unit: null,
      difficulty: 'boss',
      questions: bossQs,
      isBoss: true,
      title: `${sub?.name || ''}魔王關卡・綜合挑戰`,
    });
    setModal(null);
    setScreen('quizMode');
  }, [subjects]);

  const kpStats = useMemo(() => {
    if (!save) return [];
    return analyzeKnowledgePoints(save, allUnits);
  }, [save, allUnits]);

  const subjectSummaries = useMemo(() => {
    if (!save) return null;
    return summarizeSubjects(save, allUnits, kpStats);
  }, [save, allUnits, kpStats]);

  const examCountdown = useMemo(() => {
    if (!save || !levelConfig) return null;
    return calculateExamCountdown(save.settings.examDate, levelConfig.examStages);
  }, [save, levelConfig]);

  const startMockExam = useCallback(
    async (subjectFilter: SubjectId | 'all') => {
      const weakIds = kpStats.filter((k) => k.isWeak).map((k) => k.knowledgePointId);
      const picked = await QuestionRepository.buildMockExamQuestions(subjectFilter, weakIds, 10);
      const targetSub = subjectFilter === 'all' ? 'math' : subjectFilter;
      SoundService.playStageIntroCue(targetSub, 1, 'circular_turntable', false);
      setNearbyTarget(null);
      setSelectedSubjectId(targetSub);
      setSelectedUnit(null);
      quizSettlementClaimedRef.current = false;
      setActiveQuiz({
        subjectId: targetSub,
        unit: null,
        difficulty: 'mock',
        questions: picked,
        isMockExam: true,
        title: subjectFilter === 'all' ? '跨五科期末衝刺模擬考 (10 題)' : `考前弱點特訓模擬考 (10 題)`,
      });
      setModal(null);
      setScreen('quizMode');
    },
    [allUnits, kpStats]
  );

  const exitQuizToChapterOrLobby = useCallback(() => {
    const isMock = activeQuiz?.isMockExam;
    setNearbyTarget(null);
    setActiveQuiz(null);
    setScreen(isMock ? 'lobby' : 'chapterMap');
  }, [activeQuiz]);

  // 記錄單題作答與錯題本狀態（SRS 4.6）
  const recordQuestionOutcome = useCallback(
    (payload: {
      question: QuestionItem;
      firstAttempt: string;
      secondAttempt?: string;
      isCorrectFirstTry: boolean;
      isCorrectFinal: boolean;
      usedHint: boolean;
      viewedExplanation: boolean;
      passedSimilarCheck: boolean;
    }) => {
      const now = new Date().toISOString();
      const rec: AnswerRecord = {
        id: `ans_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        questionId: payload.question.id,
        subjectId: payload.question.subjectId,
        unitId: payload.question.unitId,
        knowledgePointId: payload.question.knowledgePointId,
        difficulty: payload.question.difficulty,
        firstAttemptAnswer: payload.firstAttempt,
        secondAttemptAnswer: payload.secondAttempt,
        isCorrectFirstTry: payload.isCorrectFirstTry,
        isCorrectFinal: payload.isCorrectFinal,
        usedHint: payload.usedHint,
        viewedExplanation: payload.viewedExplanation,
        passedSimilarCheck: payload.passedSimilarCheck,
        answeredAt: now,
      };

      commitSave((prev) => {
        const nextWrong = { ...prev.wrongAnswers };
        // 首次答錯即登錄至錯題本，以保留完整學習軌跡
        if (!payload.isCorrectFirstTry) {
          const existing = nextWrong[payload.question.id];
          nextWrong[payload.question.id] = {
            id: existing?.id || `wa_${payload.question.id}`,
            questionId: payload.question.id,
            subjectId: payload.question.subjectId,
            unitId: payload.question.unitId,
            knowledgePointId: payload.question.knowledgePointId,
            knowledgePointName: payload.question.knowledgePointName,
            firstAttemptAnswer: payload.firstAttempt,
            secondAttemptAnswer: payload.secondAttempt,
            usedHint: payload.usedHint,
            viewedExplanation: payload.viewedExplanation,
            understood: payload.isCorrectFinal || payload.passedSimilarCheck,
            reviewStatus: payload.isCorrectFinal || payload.passedSimilarCheck ? 'reviewed' : 'pending',
            practiceCount: (existing?.practiceCount || 0) + 1,
            lastWrongAt: now,
            lastReviewedAt: payload.viewedExplanation ? now : existing?.lastReviewedAt,
          };
        }

        // 更新今日「每日知識快充 5 題」進度
        const today = getTodayKey();
        const dtState =
          prev.dailyTaskState.dateKey === today ? prev.dailyTaskState : createDefaultDailyTasks(today);
        const nextTasks = dtState.tasks.map((t) =>
          t.templateId === 'daily_short_review' ? { ...t, progress: t.progress + 1 } : t
        );
        const weekKey = getWeekKey();
        const weekState = prev.weeklyTaskState?.weekKey === weekKey ? prev.weeklyTaskState : createDefaultWeeklyTasks(weekKey);
        const subjectIds = Array.from(new Set([...weekState.subjectIds, payload.question.subjectId]));
        const weeklyTasks = weekState.tasks.map((t) => {
          if (t.templateId === 'weekly_answers_40') return { ...t, progress: t.progress + 1 };
          if (t.templateId === 'weekly_subjects_3') return { ...t, progress: subjectIds.length };
          return t;
        });

        return {
          ...prev,
          answerTotals: countAnswer(prev.answerTotals, rec),
          answerRecords: [rec, ...prev.answerRecords].slice(0, 600),
          activeDates: [...new Set([...(prev.activeDates || []), today])].sort().slice(-400),
          wrongAnswers: nextWrong,
          dailyTaskState: { ...dtState, tasks: nextTasks },
          weeklyTaskState: { ...weekState, subjectIds, tasks: weeklyTasks },
        };
      });
    },
    [commitSave]
  );

  // 相似確認題答對後，將原題的錯題紀錄更新為已掌握。
  const markQuestionMastered = useCallback((questionId: string) => {
    const now = new Date().toISOString();
    commitSave((prev) => {
      const existing = prev.wrongAnswers[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        wrongAnswers: {
          ...prev.wrongAnswers,
          [questionId]: { ...existing, understood: true, reviewStatus: 'mastered', lastReviewedAt: now },
        },
        answerRecords: prev.answerRecords.map((record, index) =>
          index === 0 && record.questionId === questionId
            ? { ...record, passedSimilarCheck: true }
            : record
        ),
      };
    });
  }, [commitSave]);

  // 關卡結算：計算星星、更新解鎖進度、發放獎勵並檢查成就/科目獎盃解鎖
  const completeQuizSession = useCallback(
    (payload: {
      accuracyPercent: number;
      firstTryCorrectCount: number;
      totalQuestions: number;
      studySeconds: number;
      missionCompleted?: boolean;
    }) => {
      // 結算入口集中防重：即使 UI 因連點或其他呼叫端重複呼叫，也只會發放一次獎勵。
      if (quizSettlementClaimedRef.current) {
        return { earnedXp: 0, earnedCoins: 0, earnedStars: 0, leveledUp: false };
      }
      if (!save || !activeQuiz || !levelConfig) {
        return { earnedXp: 0, earnedCoins: 0, earnedStars: 0, leveledUp: false };
      }
      quizSettlementClaimedRef.current = true;
      const modeKey = activeQuiz.difficulty;
      const cfg = levelConfig.difficultyRewards[modeKey] || levelConfig.difficultyRewards.basic;
      const passed = payload.accuracyPercent >= levelConfig.passAccuracyThreshold && payload.missionCompleted !== false;
      const earnedStars =
        payload.accuracyPercent >= levelConfig.starThresholds.threeStars
          ? 3
          : payload.accuracyPercent >= levelConfig.starThresholds.twoStars
          ? 2
          : payload.accuracyPercent >= levelConfig.starThresholds.oneStar
          ? 1
          : 0;

      const earnedXp = Math.max(15, payload.firstTryCorrectCount * cfg.xpPerCorrect + (passed ? 25 : 10));
      let displayedEarnedStars = earnedStars;
      const earnedCoins = Math.max(20, payload.firstTryCorrectCount * cfg.coinsPerCorrect + (passed ? cfg.clearBonusCoins : 15));
      let didLevelUp = false;

      commitSave((prev) => {
        let working = { ...prev };
        working.profile = {
          ...working.profile,
          totalStudySeconds: working.profile.totalStudySeconds + payload.studySeconds,
        };

        const nextProgress = { ...working.progress };
        const subUnits = allUnits[activeQuiz.subjectId] || [];

        if (activeQuiz.unit) {
          const unitId = activeQuiz.unit.id;
          const prevRec: UnitProgressRecord = nextProgress[unitId] || {
            unitId,
            subjectId: activeQuiz.subjectId,
            unlocked: true,
            completedDifficulties: [],
            bestStars: 0,
            bestAccuracy: 0,
            attempts: 0,
            chestClaimed: false,
          };

          const completedSet = new Set(prevRec.completedDifficulties);
          if (passed) {
            if (activeQuiz.difficulty === 'full') {
              completedSet.add('basic');
              completedSet.add('intermediate');
              completedSet.add('challenge');
            } else if (
              activeQuiz.difficulty === 'basic' ||
              activeQuiz.difficulty === 'intermediate' ||
              activeQuiz.difficulty === 'challenge'
            ) {
              completedSet.add(activeQuiz.difficulty);
            }
          }

          const newStars = Math.max(prevRec.bestStars, earnedStars);
          const starDelta = Math.max(0, newStars - prevRec.bestStars);
          displayedEarnedStars = starDelta;

          nextProgress[unitId] = {
            ...prevRec,
            unlocked: true,
            completedDifficulties: Array.from(completedSet),
            bestStars: newStars,
            bestAccuracy: Math.max(prevRec.bestAccuracy, payload.accuracyPercent),
            attempts: prevRec.attempts + 1,
            lastPlayedAt: new Date().toISOString(),
          };

          // 下一單元需先通過本關，且本科目前面關卡累積至少每關 2 顆星。
          if (passed) {
            const idx = subUnits.findIndex((u) => u.id === unitId);
            if (idx >= 0 && idx + 1 < subUnits.length) {
              const earnedPriorStars = subUnits.slice(0, idx + 1).reduce((sum, u) => sum + (nextProgress[u.id]?.bestStars || 0), 0);
              const requiredStars = (idx + 1) * 2;
              if (earnedPriorStars >= requiredStars) {
                const nextU = subUnits[idx + 1];
                const existingNext = nextProgress[nextU.id] || {
                  unitId: nextU.id,
                  subjectId: activeQuiz.subjectId,
                  unlocked: false,
                  completedDifficulties: [],
                  bestStars: 0,
                  bestAccuracy: 0,
                  attempts: 0,
                  chestClaimed: false,
                };
                nextProgress[nextU.id] = { ...existingNext, unlocked: true };
              }
            }
          }

          working.progress = nextProgress;

          // 發放星星差額（防止刷同一關無限疊加星星）
          const res = grantRewards(working, {
            sourceKey: `quiz_${unitId}_${Date.now()}`,
            sourceLabel: `完成單元：${activeQuiz.unit.title}`,
            xp: earnedXp,
            coins: earnedCoins,
            stars: starDelta,
            itemId: passed ? `trophy_${activeQuiz.subjectId}` : undefined,
            allowRepeat: true,
          });
          working = res.save;
          didLevelUp = res.leveledUp;
        } else {
          // 魔王關或跨單元模擬考
          if (activeQuiz.isBoss && passed && subUnits.length > 0) {
            const firstId = subUnits[0].id;
            if (nextProgress[firstId]) {
              nextProgress[firstId] = { ...nextProgress[firstId], bossCleared: true };
            }
          }
          working.progress = nextProgress;
          const res = grantRewards(working, {
            sourceKey: `special_${activeQuiz.subjectId}_${Date.now()}`,
            sourceLabel: activeQuiz.title,
            xp: earnedXp,
            coins: earnedCoins,
            stars: activeQuiz.isBoss && passed ? 3 : passed ? 1 : 0,
            itemId: activeQuiz.isBoss && passed ? `trophy_${activeQuiz.subjectId}` : undefined,
            allowRepeat: true,
          });
          working = res.save;
          didLevelUp = res.leveledUp;
        }

        // 推進每日任務進度
        const today = getTodayKey();
        const dtState =
          working.dailyTaskState.dateKey === today ? working.dailyTaskState : createDefaultDailyTasks(today);
        const nextTasks = dtState.tasks.map((t) => {
          if (t.templateId === 'daily_main_unit' && activeQuiz.unit) {
            return { ...t, progress: t.progress + 1 };
          }
          if (
            t.templateId === 'daily_comprehensive' &&
            (activeQuiz.isMockExam || activeQuiz.isBoss || activeQuiz.difficulty === 'challenge')
          ) {
            return { ...t, progress: t.progress + 1 };
          }
          return t;
        });

        working.dailyTaskState = { ...dtState, tasks: nextTasks };
        const weekKey = getWeekKey();
        const weekState = working.weeklyTaskState?.weekKey === weekKey ? working.weeklyTaskState : createDefaultWeeklyTasks(weekKey);
        const weekSubjects = Array.from(new Set([...weekState.subjectIds, activeQuiz.subjectId]));
        const weekUnits = activeQuiz.unit && passed ? Array.from(new Set([...(weekState.unitIds || []), activeQuiz.unit.id])) : (weekState.unitIds || []);
        const weeklyTasks = weekState.tasks.map((task) => {
          if (task.templateId === 'weekly_sessions_5') return { ...task, progress: task.progress + 1 };
          if (task.templateId === 'weekly_units_3') return { ...task, progress: weekUnits.length };
          if (task.templateId === 'weekly_subjects_3') return { ...task, progress: weekSubjects.length };
          if (task.templateId === 'weekly_boss_1' && activeQuiz.isBoss && passed) return { ...task, progress: task.progress + 1 };
          return task;
        });
        working.weeklyTaskState = { ...weekState, subjectIds: weekSubjects, unitIds: weekUnits, tasks: weeklyTasks };
        return working;
      });

      return { earnedXp, earnedCoins, earnedStars: displayedEarnedStars, leveledUp: didLevelUp };
    },
    [save, activeQuiz, levelConfig, allUnits, commitSave]
  );

  // 錯題本標記複習並計入每日錯題任務
  const markWrongAnswerReviewed = useCallback(
    (questionId: string, understoodNow: boolean) => {
      const now = new Date().toISOString();
      commitSave((prev) => {
        const entry = prev.wrongAnswers[questionId];
        if (!entry) return prev;
        const updated: WrongAnswerEntry = {
          ...entry,
          understood: understoodNow,
          reviewStatus: understoodNow ? 'mastered' : 'reviewed',
          practiceCount: entry.practiceCount + 1,
          lastReviewedAt: now,
        };
        const today = getTodayKey();
        const dtState =
          prev.dailyTaskState.dateKey === today ? prev.dailyTaskState : createDefaultDailyTasks(today);
        const nextTasks = dtState.tasks.map((t) =>
          t.templateId === 'daily_wrong_review' ? { ...t, progress: t.progress + 1 } : t
        );
        return {
          ...prev,
          wrongAnswers: { ...prev.wrongAnswers, [questionId]: updated },
          dailyTaskState: { ...dtState, tasks: nextTasks },
        };
      });
    },
    [commitSave]
  );

  const claimUnitChest = useCallback(
    (unitId: string) => {
      if (!save || !levelConfig) return false;
      const rec = save.progress[unitId];
      if (!rec || rec.chestClaimed || rec.completedDifficulties.length === 0) return false;
      SoundService.playFanfare();
      commitSave((prev) => {
        const cur = prev.progress[unitId];
        if (!cur || cur.chestClaimed) return prev;
        const withChest = {
          ...prev,
          progress: {
            ...prev.progress,
            [unitId]: { ...cur, chestClaimed: true },
          },
        };
        return grantRewards(withChest, {
          sourceKey: `chest_${unitId}`,
          sourceLabel: `領取單元通關寶箱`,
          coins: levelConfig.chestRewards.unitChestCoins,
          stars: levelConfig.chestRewards.unitChestStars,
          xp: 40,
        }).save;
      });
      return true;
    },
    [save, levelConfig, commitSave]
  );

  const claimDailyTaskReward = useCallback(
    (templateId: string) => {
      if (!save) return false;
      const tpl = dailyTaskTemplates.find((d) => d.id === templateId);
      const taskState = save.dailyTaskState.tasks.find((t) => t.templateId === templateId);
      if (!tpl || !taskState || taskState.claimed) return false;
      const noWrongFallback =
        templateId === 'daily_wrong_review' && Object.keys(save.wrongAnswers).length === 0;
      if (taskState.progress < tpl.target && !noWrongFallback) return false;

      SoundService.playFanfare();
      commitSave((prev) => {
        const key = `daily_${prev.dailyTaskState.dateKey}_${templateId}`;
        const nextTasks = prev.dailyTaskState.tasks.map((t) =>
          t.templateId === templateId ? { ...t, claimed: true } : t
        );
        const updated = {
          ...prev,
          dailyTaskState: { ...prev.dailyTaskState, tasks: nextTasks },
        };
        return grantRewards(updated, {
          sourceKey: key,
          sourceLabel: `每日任務：${tpl.title}`,
          xp: tpl.rewardXp,
          coins: tpl.rewardCoins,
          stars: tpl.rewardStars,
        }).save;
      });
      return true;
    },
    [save, dailyTaskTemplates, commitSave]
  );

  const claimWeeklyTaskReward = useCallback(
    (templateId: string) => {
      if (!save) return false;
      const tpl = weeklyTaskTemplates.find((task) => task.id === templateId);
      const state = save.weeklyTaskState.tasks.find((task) => task.templateId === templateId);
      if (!tpl || !state || state.claimed || state.progress < tpl.target) return false;
      SoundService.playFanfare();
      commitSave((prev) => {
        const taskState = prev.weeklyTaskState.weekKey === getWeekKey() ? prev.weeklyTaskState : createDefaultWeeklyTasks(getWeekKey());
        return grantRewards({
          ...prev,
          weeklyTaskState: { ...taskState, tasks: taskState.tasks.map((task) => task.templateId === templateId ? { ...task, claimed: true } : task) },
        }, {
          sourceKey: `weekly_${taskState.weekKey}_${templateId}`,
          sourceLabel: `每週挑戰：${tpl.title}`,
          xp: tpl.rewardXp,
          coins: tpl.rewardCoins,
        }).save;
      });
      return true;
    },
    [save, weeklyTaskTemplates, commitSave]
  );

  const equipTitle = useCallback((titleId: string) => {
    if (!save || !save.unlockedTitleIds.includes(titleId) || !titles.some((title) => title.id === titleId)) return false;
    commitSave((prev) => ({ ...prev, equippedTitleId: titleId }));
    SoundService.playClick();
    return true;
  }, [save, titles, commitSave]);

  const claimAchievementReward = useCallback(
    (achievementId: string) => {
      if (!save) return false;
      if (save.claimedAchievements.includes(achievementId)) return false;
      const ach = achievements.find((a) => a.id === achievementId);
      if (!ach) return false;
      SoundService.playFanfare();
      commitSave((prev) => {
        if (prev.claimedAchievements.includes(achievementId)) return prev;
        const updated = {
          ...prev,
          claimedAchievements: [...prev.claimedAchievements, achievementId],
          unlockedTitleIds: ach.rewardTitleId
            ? Array.from(new Set([...prev.unlockedTitleIds, ach.rewardTitleId]))
            : prev.unlockedTitleIds,
        };
        return grantRewards(updated, {
          sourceKey: `ach_${achievementId}`,
          sourceLabel: `達成成就：${ach.title}`,
          xp: ach.rewardXp,
          coins: ach.rewardCoins,
          itemId: ach.rewardItemId,
        }).save;
      });
      return true;
    },
    [save, achievements, commitSave]
  );

  const value: GameContextValue = {
    subjects,
    gameModes,
    allUnits,
    rewardsCatalog,
    achievements,
    dailyTaskTemplates,
    weeklyTaskTemplates,
    titles,
    levelConfig,
    loadError,
    save,
    localProfiles,
    kpStats,
    subjectSummaries,
    examCountdown,
    screen,
    setScreen,
    modal,
    setModal,
    selectedSubjectId,
    setSelectedSubjectId,
    selectedUnit,
    setSelectedUnit,
    activeQuiz,
    videoLessonQuestion,
    setVideoLessonQuestion,
    pendingWrongReviewId,
    setPendingWrongReviewId,
    nearbyTarget,
    setNearbyTarget,
    worldInputRef,
    createNewProfile,
    selectExistingProfile,
    importRestoredSave,
    deleteLocalProfile,
    switchProfileScreen,
    markTutorialCompleted,
    updateAppearance,
    updateProfileName,
    updateSettings,
    buyOrUnlockItem,
    unlockAndEquipBundle,
    updateIslandLayout,
    enterSubjectWorld,
    openChapterMap,
    startUnitQuiz,
    startBossQuiz,
    startMockExam,
    exitQuizToChapterOrLobby,
    recordQuestionOutcome,
    markQuestionMastered,
    completeQuizSession,
    markWrongAnswerReviewed,
    claimUnitChest,
    claimDailyTaskReward,
    claimWeeklyTaskReward,
    equipTitle,
    claimAchievementReward,
    retryLoadContent: bootstrap,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame 必須在 GameProvider 內部使用');
  return ctx;
}
