import { SubjectId, UnitInfo } from '../types/learniverse';
import { LevelConfigData } from './ContentLoader';
import { PlayerSaveData } from './LocalDatabase';

export interface KnowledgePointStat {
  knowledgePointId: string;
  knowledgePointName: string;
  subjectId: SubjectId;
  totalAttempts: number;
  correctFirstTryCount: number;
  finalMasteredCount: number;
  accuracyPercent: number;
  isWeak: boolean;
}

export interface SubjectAnalyticsSummary {
  subjectId: SubjectId;
  totalQuestionsAnswered: number;
  firstTryAccuracy: number;
  completedUnitsCount: number;
  totalUnitsCount: number;
  earnedStars: number;
  maxStars: number;
  weakPointCount: number;
}

/**
 * 計算距離目標期末考的剩餘天數與對應五階段複習進度（依 SRS 第 7 章規範）
 */
export function calculateExamCountdown(
  examDateStr: string,
  stages: LevelConfigData['examStages']
): { daysLeft: number; currentStage: LevelConfigData['examStages'][number] } {
  const target = new Date(`${examDateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  const sorted = [...stages].sort((a, b) => b.minDays - a.minDays);
  const matched = sorted.find((s) => daysLeft >= s.minDays) || sorted[sorted.length - 1];
  return { daysLeft, currentStage: matched };
}

/**
 * 彙整各知識點作答統計並辨識弱點（首次正確率低於 75% 或尚有未掌握錯題）
 */
export function analyzeKnowledgePoints(
  save: PlayerSaveData,
  allUnits: Record<SubjectId, UnitInfo[]>
): KnowledgePointStat[] {
  const kpMap = new Map<
    string,
    {
      name: string;
      subjectId: SubjectId;
      total: number;
      firstCorrect: number;
      finalCorrect: number;
    }
  >();

  // 先建立所有知識點名稱對照
  for (const [sub, unitList] of Object.entries(allUnits) as Array<[SubjectId, UnitInfo[]]>) {
    for (const u of unitList) {
      for (const kp of u.knowledgePoints) {
        kpMap.set(kp.id, {
          name: kp.name,
          subjectId: sub,
          total: 0,
          firstCorrect: 0,
          finalCorrect: 0,
        });
      }
    }
  }

  for (const rec of save.answerRecords) {
    const existing = kpMap.get(rec.knowledgePointId) || {
      name: rec.knowledgePointId,
      subjectId: rec.subjectId,
      total: 0,
      firstCorrect: 0,
      finalCorrect: 0,
    };
    existing.total += 1;
    if (rec.isCorrectFirstTry) existing.firstCorrect += 1;
    if (rec.isCorrectFinal) existing.finalCorrect += 1;
    kpMap.set(rec.knowledgePointId, existing);
  }

  const pendingWrongKps = new Set(
    Object.values(save.wrongAnswers)
      .filter((w) => w.reviewStatus !== 'mastered')
      .map((w) => w.knowledgePointId)
  );

  const result: KnowledgePointStat[] = [];
  for (const [kpId, stat] of kpMap.entries()) {
    const acc = stat.total > 0 ? Math.round((stat.firstCorrect / stat.total) * 100) : 0;
    const isWeak = (stat.total > 0 && acc < 75) || pendingWrongKps.has(kpId);
    result.push({
      knowledgePointId: kpId,
      knowledgePointName: stat.name,
      subjectId: stat.subjectId,
      totalAttempts: stat.total,
      correctFirstTryCount: stat.firstCorrect,
      finalMasteredCount: stat.finalCorrect,
      accuracyPercent: acc,
      isWeak,
    });
  }
  return result;
}

/**
 * 彙整五大科目個別學習進度與正確率總表
 */
export function summarizeSubjects(
  save: PlayerSaveData,
  allUnits: Record<SubjectId, UnitInfo[]>,
  kpStats: KnowledgePointStat[]
): Record<SubjectId, SubjectAnalyticsSummary> {
  const subjects: SubjectId[] = ['chinese', 'english', 'math', 'social', 'science'];
  const summary = {} as Record<SubjectId, SubjectAnalyticsSummary>;

  for (const sub of subjects) {
    const units = allUnits[sub] || [];
    const subRecords = save.answerRecords.filter((r) => r.subjectId === sub);
    const firstOk = subRecords.filter((r) => r.isCorrectFirstTry).length;
    const completed = units.filter((u) => (save.progress[u.id]?.completedDifficulties.length || 0) > 0).length;
    const earnedStars = units.reduce((acc, u) => acc + (save.progress[u.id]?.bestStars || 0), 0);
    const weakPointCount = kpStats.filter((k) => k.subjectId === sub && k.isWeak).length;

    summary[sub] = {
      subjectId: sub,
      totalQuestionsAnswered: subRecords.length,
      firstTryAccuracy: subRecords.length > 0 ? Math.round((firstOk / subRecords.length) * 100) : 0,
      completedUnitsCount: completed,
      totalUnitsCount: units.length,
      earnedStars,
      maxStars: units.length * 3,
      weakPointCount,
    };
  }

  return summary;
}
