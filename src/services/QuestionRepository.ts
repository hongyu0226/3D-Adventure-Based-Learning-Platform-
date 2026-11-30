import { DifficultyLevel, QuestionItem, SubjectId } from '../types/learniverse';
import { ContentLoader } from './ContentLoader';

// 統一題庫查詢與抽題模組（各遊戲模式不得寫死檔案路徑或題目）
class QuestionRepositoryService {
  // 依科目、單元與難度取得題目（支援 single difficulty 或 full 全部 15 題）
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
    if (mode === 'full') {
      return all;
    }
    return all.filter((q) => q.difficulty === mode);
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

    for (const sub of subjects) {
      const units = await ContentLoader.loadUnits(sub);
      for (const u of units) {
        const questions = await ContentLoader.loadQuestionsByPath(u.questionFile);
        pool.push(...questions);
      }
    }

    // 將弱點題目優先排序，其餘隨機洗牌抽取
    const weakPool = pool.filter((q) => weakKnowledgePointIds.includes(q.knowledgePointId));
    const otherPool = pool.filter((q) => !weakKnowledgePointIds.includes(q.knowledgePointId));

    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const selected = [...shuffle(weakPool).slice(0, Math.ceil(count / 2)), ...shuffle(otherPool)];
    return selected.slice(0, count);
  }
}

export const QuestionRepository = new QuestionRepositoryService();
