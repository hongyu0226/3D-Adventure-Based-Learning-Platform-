// 獎勵發放、經驗值升級與成就進度計算服務
import {
  AchievementDef as AchType,
  RewardTransaction as TxType,
  SubjectId,
  AnswerTotals,
  AnswerRecord,
} from '../types/learniverse';
import { PlayerSaveData } from './LocalDatabase';

export function countAnswer(totals: AnswerTotals, record: AnswerRecord): AnswerTotals {
  const previous = totals[record.subjectId];
  return { ...totals, [record.subjectId]: {
    answered: (previous?.answered ?? 0) + 1,
    correct: (previous?.correct ?? 0) + Number(record.isCorrectFinal),
    unaided: (previous?.unaided ?? 0) + Number(record.isCorrectFinal && !record.usedHint),
  } };
}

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
    nextProfile.totalStarsEarned = (nextProfile.totalStarsEarned ?? save.profile.stars) + opts.stars;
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
export function computeAchievementProgress(save: PlayerSaveData, metric: AchType['metric'], subjectId?: SubjectId): number {
  const totals = save.answerTotals ?? {};
  const subjects = Object.values(totals);
  switch (metric) {
    case 'questionsAnswered': return subjects.reduce((n, s) => n + s.answered, 0);
    case 'correctAnswers': return subjects.reduce((n, s) => n + s.correct, 0);
    case 'noHintCorrectAnswers': return subjects.reduce((n, s) => n + s.unaided, 0);
    case 'subjectCorrectAnswers': return subjectId ? totals[subjectId]?.correct ?? 0 : 0;
    case 'unitsCompleted': return Object.values(save.progress).filter((p) => p.completedDifficulties.length > 0).length;
    case 'wrongFixed': return Object.values(save.wrongAnswers).filter((w) => w.reviewStatus === 'mastered' || w.understood).length;
    case 'islandItems': return save.islandLayout.placedItems.length;
    case 'bossCleared': return new Set(Object.values(save.progress).filter((p) => p.bossCleared).map((p) => p.subjectId)).size;
    case 'subjectsBossCleared': return new Set(Object.values(save.progress).filter((p) => p.bossCleared).map((p) => p.subjectId)).size;
    case 'fiveSubjectAnswered': return subjects.filter(s => s.answered >= 20).length;
    case 'streakDays': {
      const activeDates = new Set(save.activeDates || []);
      const today = new Date();
      const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (!activeDates.has(todayKey)) cursor.setDate(cursor.getDate() - 1);
      let streak = 0;
      while (streak < 400) {
        const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
        if (!activeDates.has(key)) break;
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
      return streak;
    }
    default: return 0;
  }
}
