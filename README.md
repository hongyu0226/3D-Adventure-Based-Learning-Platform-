# LEARNIVERSE 探索學園

LEARNIVERSE 是一個繁體中文的五科 3D 學習平台。學生建立本機角色後，可以從大廳選擇科目、在關卡裡探索並答題，也可以從學習中心直接進行跨單元模擬考。整個專案可部署為靜態網站，無須設定帳號服務或後端資料庫。

## 在電腦上執行

安裝 Node.js 24，解壓縮後，在含有 `package.json` 的目錄開啟終端機。

```sh
npm ci
npm run dev
```

開啟終端機顯示的 Local 網址。教材 JSON 和 JavaScript 模組都透過 HTTP 載入，直接雙擊 HTML 無法啟動遊戲。遊玩 3D 場景需要支援 WebGL 2 的瀏覽器。

## 學習與操作

- **探索與答題**　電腦使用 WASD 或方向鍵移動、空白鍵跳躍，觸控裝置使用虛擬搖桿與動作按鈕。一般關需完成題組與場景任務，魔王關透過作答或相似題反擊造成傷害。
- **解題與複習**　第一次答錯會提供提示，再次答錯可閱讀解析並練習相似題。相似題答對會更新錯題本與本輪掌握題數；首次正答率仍按第一次作答計算。
- **模擬考與獎勵**　學習中心可抽取單科或五科綜合的十題模擬考。完成學習活動可推進任務、取得獎勵，並用於角色裝扮與島嶼擺設。

| 科目 | 單元 | 一般題 | 魔王題 |
|---|---:|---:|---:|
| 國語 | 10 | 200 | 6 |
| 英語 | 7 | 140 | 6 |
| 數學 | 13 | 260 | 6 |
| 社會 | 6 | 120 | 6 |
| 自然 | 6 | 120 | 6 |
| **合計** | **42** | **840** | **30** |

一般單元各有基礎 6 題、進階 8 題、挑戰 6 題，也可選擇完整 20 題。題目來源標記位於 `source.reviewStatus`，目前為 `Pending`，仍待教材版本及學科內容核對。

## 玩家存檔與換裝置

角色、設定、作答與收藏儲存在目前瀏覽器。主存檔使用 IndexedDB，寫入失敗時使用 localStorage 備援。主庫恢復後，載入時會比較兩份資料的版本並同步較新的進度。更換瀏覽器、裝置或網站網址前，可先從角色選擇畫面匯出備份，再到新環境匯入 JSON。匯入上限為 10 MB。

最近 600 筆作答用於明細，各科終身作答數、正確數及無提示正確數另行累計，也會一起備份。舊存檔在首次載入時從仍保有的明細建立計數；舊版已移除的紀錄無法回推。主畫面圖示由 Web App Manifest 提供，教材和應用程式仍需透過網路載入。

## 程式與教材位置

| 路徑 | 用途 |
|---|---|
| `src/App.tsx`、`src/state/GameContext.tsx` | 畫面切換、玩家狀態、作答紀錄與獎勵流程 |
| `src/components/screens/`、`src/components/modes/` | 角色建立、學習中心、科目玩法、答題與結算畫面 |
| `src/components/three/`、`src/data/eggyStageMatrix.ts` | React Three Fiber 與 Three.js 場景、Rapier 物理互動、關卡配置 |
| `src/components/lesson/`、`src/components/ui/` | 教學動畫、圖解、計算板及觸控介面 |
| `src/services/`、`src/types/learniverse.ts` | 教材讀取、答案判定、成就統計、本機儲存、備份及 Zod 驗證 |
| `public/data/subjects/<科目>/` | 單元目錄、一般題組與魔王題庫 |
| `scripts/` | 題庫與關卡驗證、維護工具及測試 |

維護題庫時請修改 `public/data/` 內的正式 JSON。歷史建置器使用舊版課程規格，舊產生入口已停用。模組責任另見 [ARCHITECTURE.md](./ARCHITECTURE.md)。

## 測試、建置與部署

```sh
npm test
npm run build
npm run preview
```

`npm test` 依序執行 14 支測試與驗證腳本，涵蓋題庫、答題判定、成就、學習動畫、結算條件及關卡生成。動畫驗證會在專案根目錄產生 CSV 和 JSON 稽核結果。`npm run build` 先做 TypeScript 檢查，再用 Vite 輸出 `dist/`。3D 大廳含大型資源，建置時可能顯示 chunk 大小提醒。

部署至 GitHub Pages 時，將儲存庫的 **Settings → Pages → Source** 設為 **GitHub Actions**。推送至 main 或 master 後，工作流程會安裝依賴、執行測試並建置發布。一般專案網站自動使用儲存庫名稱作為路徑；若部署在自訂網域根目錄，可在 **Settings → Secrets and variables → Actions → Variables** 新增 `VITE_BASE_PATH`，值填 `/`。其他靜態主機可直接發布 `dist/`。
