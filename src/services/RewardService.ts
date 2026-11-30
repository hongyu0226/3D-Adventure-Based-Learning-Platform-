// 獎勵發放、經驗值升級與成就進度計算服務
import {
  AchievementDef as AchType,
  RewardTransaction as TxType,
} from '../types/learniverse';
import { PlayerSaveData } from './LocalDatabase';

// 計算升級所需經驗值
export function xpRequiredForLevel(level: number): number {
  return 100 + (level - 1) * 45;
}

/**
 * 檢查特定獎勵來源 Key 是否已經領取過（防止重複領獎）
 */
export function hasClaimedRewardSource(save: PlayerSaveData, sourceKey: string): boolean {
  return save.rewardTransactions.some((tx) => tx.sourceKey === sourceKey);
}

/**
 * 發放獎勵並更新玩家經驗值、金幣、星星與交易紀錄
 */
export function grantRewards(
  save: PlayerSaveData,
  opts: {
    sourceKey: string;
    sourceLabel: string;
    xp?: number;
    coins?: number;
    stars?: number;
    itemId?: string;
    allowRepeat?: boolean;
  }
): { save: PlayerSaveData; granted: boolean; leveledUp: boolean } {
  if (!opts.allowRepeat && hasClaimedRewardSource(save, opts.sourceKey)) {
    return { save, granted: false, leveledUp: false };
  }

  const now = new Date().toISOString();
  const nextProfile = { ...save.profile };
  const newTx: TxType[] = [];

  if (opts.xp && opts.xp > 0) {
    nextProfile.xp += opts.xp;
    newTx.push({
      id: `tx_${Date.now()}_xp_${Math.random().toString(36).slice(2, 6)}`,
      sourceKey: opts.sourceKey,
      sourceLabel: opts.sourceLabel,
      type: 'xp',
      amount: opts.xp,
      createdAt: now,
    });
  }

  let leveledUp = false;
  while (nextProfile.xp >= nextProfile.xpToNext) {
    nextProfile.xp -= nextProfile.xpToNext;
    nextProfile.level += 1;
    nextProfile.xpToNext = xpRequiredForLevel(nextProfile.level);
    leveledUp = true;
  }

  if (opts.coins && opts.coins > 0) {
    nextProfile.coins += opts.coins;
    newTx.push({
      id: `tx_${Date.now()}_coin_${Math.random().toString(36).slice(2, 6)}`,
      sourceKey: opts.sourceKey,
      sourceLabel: opts.sourceLabel,
      type: 'coins',
      amount: opts.coins,
      createdAt: now,
    });
  }

  if (opts.stars && opts.stars > 0) {
    nextProfile.stars += opts.stars;
    newTx.push({
      id: `tx_${Date.now()}_star_${Math.random().toString(36).slice(2, 6)}`,
      sourceKey: opts.sourceKey,
      sourceLabel: opts.sourceLabel,
      type: 'stars',
      amount: opts.stars,
      createdAt: now,
    });
  }

  const nextInventory = [...save.inventoryIds];
  if (opts.itemId && !nextInventory.includes(opts.itemId)) {
    nextInventory.push(opts.itemId);
    newTx.push({
      id: `tx_${Date.now()}_item_${Math.random().toString(36).slice(2, 6)}`,
      sourceKey: opts.sourceKey,
      sourceLabel: opts.sourceLabel,
      type: 'item',
      amount: 1,
      itemId: opts.itemId,
      createdAt: now,
    });
  }

  return {
    save: {
      ...save,
      profile: nextProfile,
      inventoryIds: nextInventory,
      rewardTransactions: [...newTx, ...save.rewardTransactions].slice(0, 200),
    },
    granted: true,
    leveledUp,
  };
}

/**
 * 計算各項成就目前進度值
 */
export function computeAchievementProgress(save: PlayerSaveData, metric: AchType['metric']): number {
  switch (metric) {
    case 'questionsAnswered':
      return save.answerRecords.length;
    case 'unitsCompleted':
      return Object.values(save.progress).filter((p) => p.completedDifficulties.length > 0).length;
    case 'wrongFixed':
      return Object.values(save.wrongAnswers).filter((w) => w.reviewStatus === 'mastered' || w.understood).length;
    case 'islandItems':
      return save.islandLayout.placedItems.length;
    case 'bossCleared':
      return Object.values(save.progress).filter((p) => p.bossCleared).length;
    case 'streakDays':
      return save.dailyTaskState.tasks.some((t) => t.progress > 0) ? 1 : 0;
    default:
      return 0;
  }
}
