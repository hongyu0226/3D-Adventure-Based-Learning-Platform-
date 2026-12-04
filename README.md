# LEARNIVERSE｜3D Adventure-Based Learning Platform

React 19 + TypeScript + Vite + Three.js / React Three Fiber 的純前端五科學習冒險平台。

## 開始使用

建議使用 Node.js 24（與 GitHub Actions workflow 相同）。取得專案後安裝 lockfile 指定的依賴：

```bash
npm ci
npm run dev
```

## 啟動方式與空白畫面排查

- 請在專案根目錄執行 `npm ci`，再執行 `npm run dev`，並開啟終端機顯示的 `Local` 網址（通常是 `http://localhost:5173/`）。
- 不要直接雙擊 `index.html` 使用 `file://` 開啟；教材 JSON 與 ES module 需要透過本機 HTTP 開發伺服器載入。
- 開發環境不套用正式版 CSP，避免阻擋 Vite／React Fast Refresh；正式建置仍保留 CSP。
- 若瀏覽器仍顯示舊畫面，請先硬重新整理；仍有問題時，開啟開發者工具 Console，查看第一筆紅色錯誤及 Network 中失敗的資源請求。

## 建置與品質檢查

```bash
npm run build
npm run verify-questions
npm run test:answer-evaluation
npm run test:schemas
npm run test:rewards
npm run verify:final-curriculum
npm run verify:english-audio
npm run verify:round8-fixes
node scripts/test-core-logic.mjs
npm run audit:dependencies
```

## 架構導覽

- `src/components/screens/`：頁面、關卡與彈窗 UI。
- `src/components/three/`：3D 場景、關卡舞台及場景互動。
- `src/components/three/mascot/`：角色外觀子層。
- `src/components/lesson/`：教學動畫與概念視覺。
- `src/components/modes/`：五科遊戲模式互動面板。
- `src/state/`：跨頁面遊戲狀態。
- `src/services/`：教材載入、題目抽取、答題判定、存檔、備份、獎勵與音訊。
- `src/data/`、`public/data/`：靜態設定與教材題庫。
- `scripts/`：題庫整理、維護與測試工具。
- `ARCHITECTURE.md`：主要模組責任與資料流說明。

## 題庫資料

- 題庫 JSON：`public/data/subjects/`
- 各科單元目錄：`public/data/subjects/<subject>/units.json`
- Boss 題：`public/data/subjects/<subject>/boss.json`

題目依教材範圍自編。題庫來源狀態以各題 `source.reviewStatus` 欄位為準；未經實際課本版本及教師逐題核對的內容，不應視為出版社或教師正式核章。

## 相依套件安全

- Zod 已升級至 `^4.6.7`，用來避開 GHSA-mrhx-c7xc-m3w5 所列的 `<4.6.6` 受影響版本。
- 執行 `npm audit --audit-level=high` 檢查完整依賴樹；Zod 修補不代表其他依賴也必然沒有漏洞。
- 備份匯入仍須保留檔案大小與資料筆數限制。

## 專案整理

交付包不包含 `node_modules`、`.git` 歷史、建置輸出、系統暫存檔或已完成的維護回報。請使用 `npm ci` 依照 `package-lock.json` 安裝相依套件。


## GitHub Pages 部署注意事項

- `.github/workflows/deploy.yml` 會自動依 Repository 名稱設定 Vite `base`（例如 `/LEARNIVERSE/`）；`*.github.io` 個人網站則使用 `/`。
- 專案使用 Rapier WebAssembly 物理引擎，正式 CSP 只額外允許 `wasm-unsafe-eval`，不開放一般 JavaScript `unsafe-eval`。
- 若使用 GitHub Pages 自訂網域，請在 Repository → Settings → Secrets and variables → Actions → Variables 新增 `VITE_BASE_PATH`，值設為 `/`。
- 若瀏覽器本身停用 WebGL 2，3D 畫布會顯示網頁版替代提示；周邊學習操作仍可使用。
