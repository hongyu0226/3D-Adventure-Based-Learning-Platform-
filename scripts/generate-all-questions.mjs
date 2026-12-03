// 已停用：本專案目前使用 public/data/subjects/** 下已整合的 42 單元題庫。
// 舊 builders 是歷史草稿，仍包含舊版 29 單元／Super Fun 8 資料，不可用來覆寫正式題庫。
// 請先編輯現有 JSON，再執行 `npm run verify-questions` 驗證；此入口刻意不執行產生或寫檔。
console.error('此舊版題庫產生器已停用，避免覆寫 LEARNIVERSE 42 單元修訂題庫。請使用目前 public/data/subjects/** 題庫檔。');
process.exitCode = 1;
