# LEARNIVERSE｜3D Adventure-Based Learning Platform

React 19 + TypeScript + Vite + Three.js / React Three Fiber 的純前端五科學習冒險平台。

## 開始使用

```bash
npm install
npm run dev
```

## 題庫驗證

```bash
npm run verify-questions
npm run audit:questions
npm run verify:final-curriculum
npm run verify:english-audio
npm run verify:round8-fixes
```

## 建置

```bash
npm run build
```

## 題庫資料

- 題庫 JSON：`public/data/subjects/`
- 各科單元目錄：`public/data/subjects/<subject>/units.json`
- Boss 題：`public/data/subjects/<subject>/boss.json`
- 使用者指定教材範圍：`LEARNIVERSE_最終教材範圍依據.md`
- 最終檢查及限制：`LEARNIVERSE_最終版交付說明.md`
- 逐題盤點：`LEARNIVERSE_最終版_逐題盤點.csv`

注意：題目依使用者指定教材範圍自編。因未取得使用者手上實際課本完整頁面及版次，題目來源狀態保留 `Pending`，不可視為已由出版社或教師逐題核章。
