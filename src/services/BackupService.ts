import { LearniverseBackupBundle } from '../types/learniverse';
import { validateBackupBundle } from './JsonValidator';
import { LocalDatabase, PlayerSaveData } from './LocalDatabase';

const BACKUP_SCHEMA_VERSION = 'learniverse-backup-1.2';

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
    wrongAnswers: save.wrongAnswers,
    inventoryIds: save.inventoryIds,
    islandLayout: save.islandLayout,
    claimedAchievements: save.claimedAchievements,
    rewardTransactions: save.rewardTransactions,
    dailyTaskState: save.dailyTaskState,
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
  a.download = `LEARNIVERSE備份_${save.profile.name}_${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * 解析並驗證匯入的 JSON 備份檔，通過後回傳完整 PlayerSaveData
 */
export function parseAndValidateBackup(rawJsonText: string): {
  ok: boolean;
  data?: PlayerSaveData;
  errorMessage?: string;
} {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJsonText);
  } catch {
    return { ok: false, errorMessage: '檔案內容不是合法的 JSON 格式，請確認您選擇的檔案正確無誤。' };
  }

  if (!parsedJson || typeof parsedJson !== 'object' || !('profile' in parsedJson)) {
    return { ok: false, errorMessage: '備份檔缺少玩家資料，無法還原。' };
  }

  // 先以共用遷移器補齊舊版備份新增的欄位，再進行完整結構驗證。
  const source = parsedJson as Record<string, unknown>;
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
      answerRecords: b.answerRecords as PlayerSaveData['answerRecords'],
      wrongAnswers: b.wrongAnswers as PlayerSaveData['wrongAnswers'],
      inventoryIds: b.inventoryIds,
      islandLayout: b.islandLayout as PlayerSaveData['islandLayout'],
      claimedAchievements: b.claimedAchievements,
      rewardTransactions: b.rewardTransactions as PlayerSaveData['rewardTransactions'],
      dailyTaskState: b.dailyTaskState as PlayerSaveData['dailyTaskState'],
      activeDates: b.activeDates || [],
    },
  };
}
