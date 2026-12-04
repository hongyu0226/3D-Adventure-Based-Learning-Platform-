import { z } from 'zod';
import { BackupBundleSchema, QuestionItem, QuestionSchema, SubjectInfo, UnitInfo } from '../types/learniverse';

// JSON 資料驗證結果介面
export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errorMessage?: string;
}

/**
 * 驗證單一題庫陣列是否符合 SRS 9.2 欄位規範，防止格式錯誤導致遊戲白屏
 */
export function validateQuestionsPayload(raw: unknown, fileLabel: string): ValidationResult<QuestionItem[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, errorMessage: `題庫檔案「${fileLabel}」格式必須是題目陣列。` };
  }
  const validated: QuestionItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const parsed = QuestionSchema.safeParse(raw[i]);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return {
        ok: false,
        errorMessage: `題庫檔案「${fileLabel}」第 ${i + 1} 題格式驗證失敗（欄位：${firstIssue?.path.join('.') || '未知'}）。`,
      };
    }
    validated.push(parsed.data as QuestionItem);
  }
  return { ok: true, data: validated };
}

const SubjectPayloadSchema = z.object({
  id: z.enum(['chinese', 'english', 'math', 'social', 'science']),
  name: z.string().min(1), textbook: z.string().min(1), worldName: z.string().min(1),
  worldSubtitle: z.string().min(1),
  gameModeId: z.enum(['DetectiveMode', 'TreasureEscapeMode', 'ParkourMode', 'StrategyArenaMode', 'ScienceEscapeMode']),
  gameModeName: z.string().min(1), gameModeDescription: z.string().min(1),
  mascotName: z.string().min(1), mascotQuote: z.string().min(1),
  themeColor: z.string().min(1), accentColor: z.string().min(1), glowColor: z.string().min(1),
  iconKey: z.string().min(1), pedestalOrder: z.number().int().min(0),
});
const UnitPayloadSchema = z.object({
  id: z.string().min(2), subjectId: z.enum(['chinese', 'english', 'math', 'social', 'science']),
  order: z.number().int().min(1), title: z.string().min(1), subtitle: z.string().min(1),
  textbookLesson: z.string().min(1),
  knowledgePoints: z.array(z.object({ id: z.string().min(1), name: z.string().min(1) })).min(1),
  storyIntro: z.string().min(1), questionFile: z.string().min(1), estimatedMinutes: z.number().positive(),
});

/** 驗證科目清單 JSON，包含完整欄位及唯一識別碼。 */
export function validateSubjectsPayload(raw: unknown): ValidationResult<SubjectInfo[]> {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, errorMessage: '科目設定檔（subjects.json）格式不正確或內容為空。' };
  }
  const validated: SubjectInfo[] = [];
  const ids = new Set<string>();
  for (const [index, item] of raw.entries()) {
    const parsed = SubjectPayloadSchema.safeParse(item);
    if (!parsed.success) return { ok: false, errorMessage: `科目設定檔第 ${index + 1} 筆驗證失敗（${parsed.error.issues[0]?.path.join('.') || '欄位不符'}）。` };
    if (ids.has(parsed.data.id)) return { ok: false, errorMessage: `科目設定檔出現重複 ID：${parsed.data.id}。` };
    ids.add(parsed.data.id);
    validated.push(parsed.data);
  }
  if (ids.size !== 5) return { ok: false, errorMessage: '科目設定檔必須完整包含五大科目，且每科只能出現一次。' };
  return { ok: true, data: validated };
}

/** 驗證單元清單 JSON，包含完整欄位、科目歸屬及唯一識別碼。 */
export function validateUnitsPayload(raw: unknown, subjectId: string): ValidationResult<UnitInfo[]> {
  if (!Array.isArray(raw)) return { ok: false, errorMessage: `科目「${subjectId}」的單元設定檔格式不正確。` };
  const validated: UnitInfo[] = [];
  const ids = new Set<string>();
  const orders = new Set<number>();
  for (const [index, item] of raw.entries()) {
    const parsed = UnitPayloadSchema.safeParse(item);
    if (!parsed.success) return { ok: false, errorMessage: `科目「${subjectId}」第 ${index + 1} 個單元驗證失敗（${parsed.error.issues[0]?.path.join('.') || '欄位不符'}）。` };
    if (parsed.data.subjectId !== subjectId) return { ok: false, errorMessage: `單元「${parsed.data.id}」的 subjectId 與所在科目不一致。` };
    const expectedQuestionPath = new RegExp(`^data/subjects/${subjectId}/questions/unit-\\d{2}\\.json$`);
    if (!expectedQuestionPath.test(parsed.data.questionFile)) return { ok: false, errorMessage: `單元「${parsed.data.id}」的題庫路徑格式不合法或不在指定科目目錄內。` };
    if (ids.has(parsed.data.id) || orders.has(parsed.data.order)) return { ok: false, errorMessage: `科目「${subjectId}」存在重複單元 ID 或排序序號。` };
    ids.add(parsed.data.id); orders.add(parsed.data.order); validated.push(parsed.data);
  }
  if (orders.size && Array.from({ length: orders.size }, (_, i) => i + 1).some((order) => !orders.has(order))) return { ok: false, errorMessage: `科目「${subjectId}」的單元排序必須從 1 連續編號。` };
  return { ok: true, data: validated };
}

/**
 * 驗證匯入的本機備份檔案結構與版本完整性
 */
export function validateBackupBundle(raw: unknown): ValidationResult<ReturnType<typeof BackupBundleSchema.parse>> {
  const parsed = BackupBundleSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      errorMessage: `備份檔案格式檢查未通過（${firstIssue?.path.join('.') || '結構不符'}：${firstIssue?.message || '請確認是否為 LEARNIVERSE 匯出的備份檔'}）。`,
    };
  }
  return { ok: true, data: parsed.data };
}
