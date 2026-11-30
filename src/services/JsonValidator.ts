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

/**
 * 驗證科目清單 JSON 格式
 */
export function validateSubjectsPayload(raw: unknown): ValidationResult<SubjectInfo[]> {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, errorMessage: '科目設定檔（subjects.json）格式不正確或內容為空。' };
  }
  for (const item of raw) {
    if (!item || typeof item.id !== 'string' || typeof item.name !== 'string') {
      return { ok: false, errorMessage: '科目設定檔缺少必要識別欄位（id 或 name）。' };
    }
  }
  return { ok: true, data: raw as SubjectInfo[] };
}

/**
 * 驗證單元清單 JSON 格式
 */
export function validateUnitsPayload(raw: unknown, subjectId: string): ValidationResult<UnitInfo[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, errorMessage: `科目「${subjectId}」的單元設定檔格式不正確。` };
  }
  for (const u of raw) {
    if (!u || typeof u.id !== 'string' || typeof u.questionFile !== 'string') {
      return { ok: false, errorMessage: `科目「${subjectId}」的單元設定缺少必要欄位。` };
    }
  }
  return { ok: true, data: raw as UnitInfo[] };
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
