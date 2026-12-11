import { LearniverseBackupBundle } from '../types/learniverse';
import { validateBackupBundle } from './JsonValidator';
import { LocalDatabase, PlayerSaveData } from './LocalDatabase';

const BACKUP_SCHEMA_VERSION = 'learniverse-backup-1.2';
export const MAX_BACKUP_FILE_SIZE_BYTES = 10 * 1024 * 1024;

/**
 * 將本機所有學習檔案與遊戲進度匯出為可供下載的 JSON 備份檔案
 */
export function exportBackupJson(save: PlayerSaveData): string {
  const bundle: LearniverseBackupBundle = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    profile: save.profile,
    settings: save.settings,
    progress: save.progress,
    answerRecords: save.answerRecords,
    answerTotals: save.answerTotals,
    wrongAnswers: save.wrongAnswers,
    inventoryIds: save.inventoryIds,
    islandLayout: save.islandLayout,
    claimedAchievements: save.claimedAchievements,
    rewardTransactions: save.rewardTransactions,
    dailyTaskState: save.dailyTaskState,
    weeklyTaskState: save.weeklyTaskState,
    unlockedTitleIds: save.unlockedTitleIds,
    equippedTitleId: save.equippedTitleId,
    activeDates: save.activeDates || [],
  };
  return JSON.stringify(bundle, null, 2);
}

/**
 * 下載 JSON 備份檔至使用者電腦／裝置
 */
export function triggerBackupDownload(save: PlayerSaveData): void {
  const jsonText = exportBackupJson(save);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const datePart = new Date().toISOString().slice(0, 10);
  a.href = url;
  const safeProfileName = save.profile.name.replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 32) || 'Player';
  a.download = `LEARNIVERSE備份_${safeProfileName}_${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // 延後回收 Blob URL，避免瀏覽器尚未開始下載就失去資源。
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}


/** 先檢查檔案大小再讀取文字，供所有備份匯入入口共用。 */
export async function parseAndValidateBackupFile(file: File) {
  if (file.size > MAX_BACKUP_FILE_SIZE_BYTES) {
    return { ok: false as const, errorMessage: '備份檔超過 10 MB 上限，請選擇較小的檔案。' };
  }
  try {
    return parseAndValidateBackup(await file.text());
  } catch {
    return { ok: false as const, errorMessage: '無法讀取所選檔案，請確認檔案完整後再試一次。' };
  }
}

/**
 * 解析並驗證匯入的 JSON 備份檔，通過後回傳完整 PlayerSaveData
 */
export function parseAndValidateBackup(rawJsonText: string): {
  ok: boolean;
  data?: PlayerSaveData;
  errorMessage?: string;
} {
  if (new Blob([rawJsonText]).size > MAX_BACKUP_FILE_SIZE_BYTES) {
    return { ok: false, errorMessage: '備份檔超過 10 MB 上限，為避免瀏覽器記憶體負擔，請改用較小的備份檔。' };
  }

  let parsedJson: unknown;
  try {
    // 解析時直接剔除原型鏈污染危險鍵（__proto__ / constructor / prototype）
    parsedJson = JSON.parse(rawJsonText, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    });
  } catch {
    return { ok: false, errorMessage: '檔案內容不是合法的 JSON 格式，請確認您選擇的檔案正確無誤。' };
  }

  if (!parsedJson || typeof parsedJson !== 'object' || !('profile' in parsedJson)) {
    return { ok: false, errorMessage: '備份檔缺少玩家資料，無法還原。' };
  }

  // 先以共用遷移器補齊舊版備份新增的欄位，再進行完整結構驗證。
  const source = parsedJson as Record<string, unknown>;
  // 在呼叫 Zod 前先限制可變長度集合，減少超大備份造成的 CPU／記憶體消耗。
  const arrayLimits: Array<[string, number]> = [
    ['answerRecords', 20000], ['inventoryIds', 2000], ['claimedAchievements', 2000],
    ['rewardTransactions', 20000], ['activeDates', 5000],
  ];
  for (const [key, limit] of arrayLimits) {
    const value = source[key];
    if (Array.isArray(value) && value.length > limit) {
      return { ok: false, errorMessage: `備份檔的「${key}」資料量超過安全上限，已拒絕匯入。` };
    }
  }
  const recordLimits: Array<[string, number]> = [['progress', 500], ['wrongAnswers', 10000]];
  for (const [key, limit] of recordLimits) {
    const value = source[key];
    if (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > limit) {
      return { ok: false, errorMessage: `備份檔的「${key}」資料量超過安全上限，已拒絕匯入。` };
    }
  }
  const islandLayout = source.islandLayout as Record<string, unknown> | null;
  if (islandLayout && typeof islandLayout === 'object' && Array.isArray(islandLayout.placedItems) && islandLayout.placedItems.length > 1000) {
    return { ok: false, errorMessage: '備份檔的島嶼擺設數量超過安全上限，已拒絕匯入。' };
  }
  const dailyTaskState = source.dailyTaskState as Record<string, unknown> | null;
  if (dailyTaskState && typeof dailyTaskState === 'object' && Array.isArray(dailyTaskState.tasks) && dailyTaskState.tasks.length > 100) {
    return { ok: false, errorMessage: '備份檔的每日任務數量超過安全上限，已拒絕匯入。' };
  }
  const rawProfile = source.profile as Record<string, unknown> | null;
  if (!rawProfile || typeof rawProfile !== 'object' || (!rawProfile.id && !rawProfile.name)) {
    return { ok: false, errorMessage: '備份檔的玩家識別資料不完整，無法還原。' };
  }
  const normalized = LocalDatabase.normalizeLoadedSave(source as unknown as PlayerSaveData);
  const candidate = {
    ...normalized,
    schemaVersion: typeof source.schemaVersion === 'string' ? source.schemaVersion : 'legacy-backup',
    exportedAt: typeof source.exportedAt === 'string' ? source.exportedAt : new Date().toISOString(),
  };
  const check = validateBackupBundle(candidate);
  if (!check.ok || !check.data) {
    return { ok: false, errorMessage: check.errorMessage };
  }

  const b = check.data;
  return {
    ok: true,
    data: {
      profile: b.profile,
      settings: b.settings,
      progress: b.progress as PlayerSaveData['progress'],
      answerTotals: b.answerTotals ?? normalized.answerTotals,
      answerRecords: b.answerRecords as PlayerSaveData['answerRecords'],
      wrongAnswers: b.wrongAnswers as PlayerSaveData['wrongAnswers'],
      inventoryIds: b.inventoryIds,
      islandLayout: b.islandLayout as PlayerSaveData['islandLayout'],
      claimedAchievements: b.claimedAchievements,
      rewardTransactions: b.rewardTransactions as PlayerSaveData['rewardTransactions'],
      dailyTaskState: b.dailyTaskState as PlayerSaveData['dailyTaskState'],
      weeklyTaskState: b.weeklyTaskState as PlayerSaveData['weeklyTaskState'] || normalized.weeklyTaskState,
      unlockedTitleIds: b.unlockedTitleIds || normalized.unlockedTitleIds,
      equippedTitleId: b.equippedTitleId ?? normalized.equippedTitleId,
      activeDates: b.activeDates || [],
    },
  };
}
