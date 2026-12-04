# 專案架構導覽

## 執行流程

`src/main.tsx` 啟動 React，`src/App.tsx` 提供路由狀態與 `GameProvider`。主要 3D 場景、關卡畫面與次要彈窗使用 `React.lazy` 按畫面需求載入。共用狀態由 `state/GameContext.tsx` 協調，資料載入、題目抽取、答案判定、儲存與獎勵計算集中於 `services/`。

## 資料夾責任

| 資料夾 | 職責 |
|---|---|
| `src/components/screens/` | 主畫面、關卡、個人檔案及彈窗 UI |
| `src/components/three/` | Three.js／React Three Fiber 3D 場景與互動物件 |
| `src/components/three/mascot/` | 吉祥物帽子、髮型、服裝、配件及背包子層 |
| `src/components/lesson/` | 教學動畫的視覺場景與教學圖解 |
| `src/components/modes/` | 國語偵探、英文尋寶、社會策略及自然科互動面板 |
| `src/components/ui/` | 通用按鈕、圖示、提示、圖解與輸入介面 |
| `src/state/` | 跨畫面狀態與遊戲 session 協調 |
| `src/services/` | 題庫載入、答案判定、備份、資料庫、獎勵及音訊服務 |
| `src/data/` | 程式內使用的靜態設定與關卡資料 |
| `src/types/` | TypeScript 型別及 Zod schema |
| `public/data/` | 五科課程、單元、題庫與遊戲設定 JSON |
| `scripts/` | 題庫維護、內容生成及自動驗證工具 |

## 重要模組

- `services/ContentLoader.ts`：同源教材 JSON 載入、快取及題庫路徑 allowlist。
- `services/QuestionRepository.ts`：題庫抽取、洗牌與避免首題重複。
- `services/BackupService.ts`：備份匯出、匯入、大小與資料量限制。
- `services/soundTracks.ts`：背景音軌定義；`SoundService.ts` 負責播放。
- `components/three/EggyStageLayout.ts`：純函式建立 3D 關卡座標／障礙資料。
- `components/screens/QuizResultScreen.tsx`：獨立的關卡結算 UI。

## 開發慣例

1. 新增跨畫面規則時優先放在 `services/` 或 `state/`，不要複製到多個畫面。
2. 大型視覺元件依角色、裝飾、互動物件與資料計算拆分；相容 barrel 可減少一次改動所有 import 的風險。
3. 大型資料常數與音樂／關卡設定應獨立於渲染元件。
4. 新增程式後必須保持 `noUnusedLocals`、`noUnusedParameters` 檢查通過。
5. 題庫內容更新後執行 `npm run verify-questions`、`npm run verify:final-curriculum` 及相關科目測試。
