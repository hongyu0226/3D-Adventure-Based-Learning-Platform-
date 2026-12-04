import { DifficultyLevel, QuestionItem, SubjectId } from '../types/learniverse';
import { ContentLoader } from './ContentLoader';

/** 每次開啟關卡都重新洗牌，避免題目固定從章節第一題開始。 */
export const shuffleQuestions = <T,>(items: T[]): T[] => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// 統一題庫查詢與抽題模組（各遊戲模式不得寫死檔案路徑或題目）
class QuestionRepositoryService {
  // 記錄同一單元／難度上次的首題，避免重進時又從同一題開始。
  private lastFirstQuestionByKey = new Map<string, string>();

  private shuffleForEntry(items: QuestionItem[], key: string): QuestionItem[] {
    const shuffled = shuffleQuestions(items);
    if (shuffled.length > 1) {
      const previousFirstId = this.lastFirstQuestionByKey.get(key);
      if (previousFirstId && shuffled[0].id === previousFirstId) {
        const swapIndex = 1 + Math.floor(Math.random() * (shuffled.length - 1));
        [shuffled[0], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[0]];
      }
      this.lastFirstQuestionByKey.set(key, shuffled[0].id);
    }
    return shuffled;
  }
  // 魔王關也共用入口洗牌與首題防重邏輯，避免每次從固定題目開始。
  async getBossQuestions(subjectId: SubjectId): Promise<QuestionItem[]> {
    const all = await ContentLoader.loadBossQuestions(subjectId);
    return this.shuffleForEntry(all, `${subjectId}:boss`);
  }

  // 依科目、單元與難度取得題目（支援 single difficulty 或 full 全部 20 題）
  async getUnitQuestions(
    subjectId: SubjectId,
    unitId: string,
    mode: DifficultyLevel | 'full'
  ): Promise<QuestionItem[]> {
    const units = await ContentLoader.loadUnits(subjectId);
    const unit = units.find((u) => u.id === unitId);
    if (!unit) {
      throw new Error(`找不到指定的單元（${unitId}）。`);
    }
    const all = await ContentLoader.loadQuestionsByPath(unit.questionFile);
    const pool = mode === 'full' ? all : all.filter((q) => q.difficulty === mode);
    return this.shuffleForEntry(pool, `${subjectId}:${unitId}:${mode}`);
  }

  // 依題目 ID 跨單元尋找單題（供錯題本複習與重練）
  async findQuestionById(subjectId: SubjectId, unitId: string, questionId: string): Promise<QuestionItem | null> {
    const units = await ContentLoader.loadUnits(subjectId);
    const unit = units.find((u) => u.id === unitId);
    if (unit) {
      const list = await ContentLoader.loadQuestionsByPath(unit.questionFile);
      const found = list.find((q) => q.id === questionId);
      if (found) return found;
    }
    const boss = await ContentLoader.loadBossQuestions(subjectId);
    return boss.find((q) => q.id === questionId) || null;
  }

  // 取得跨單元模擬考題組（優先包含弱點知識點）
  async buildMockExamQuestions(
    subjectFilter: SubjectId | 'all',
    weakKnowledgePointIds: string[],
    count = 10
  ): Promise<QuestionItem[]> {
    const subjects: SubjectId[] =
      subjectFilter === 'all' ? ['chinese', 'english', 'math', 'social', 'science'] : [subjectFilter];
    const pool: QuestionItem[] = [];

    const subjectPools = await Promise.all(subjects.map(async (sub) => {
      const units = await ContentLoader.loadUnits(sub);
      return Promise.all(units.map((unit) => ContentLoader.loadQuestionsByPath(unit.questionFile)));
    }));
    for (const unitPools of subjectPools) for (const questions of unitPools) pool.push(...questions);

    // 保留約一半弱點題目的比例，再將整份題組洗牌；進出模擬考也避免首題連續重複。
    const weakPool = pool.filter((q) => weakKnowledgePointIds.includes(q.knowledgePointId));
    const otherPool = pool.filter((q) => !weakKnowledgePointIds.includes(q.knowledgePointId));
    const weakShuffled = shuffleQuestions(weakPool);
    const otherShuffled = shuffleQuestions(otherPool);
    const weakCount = Math.min(Math.ceil(count / 2), weakShuffled.length);
    const otherCount = Math.min(count - weakCount, otherShuffled.length);
    const selectedWeak = weakShuffled.slice(0, weakCount);
    const selectedOther = otherShuffled.slice(0, otherCount);
    const selectedIds = new Set([...selectedWeak, ...selectedOther].map((q) => q.id));
    const remainder = Math.max(0, count - selectedWeak.length - selectedOther.length);
    const selected = [
      ...selectedWeak,
      ...selectedOther,
      ...shuffleQuestions(pool.filter((q) => !selectedIds.has(q.id))).slice(0, remainder),
    ];
    return this.shuffleForEntry(selected, `mock:${subjectFilter}:${count}`);
  }
}

export const QuestionRepository = new QuestionRepositoryService();
