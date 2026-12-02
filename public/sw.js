// 輕量級網路優先服務工作者（僅用於支援桌機、手機與平板安裝至主畫面圖示，不快取舊版程式以免阻礙即時更新）
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 不攔截 fetch：此服務工作者不提供離線快取，讓瀏覽器直接處理網路請求，
// 避免 fetch 失敗時產生未處理的 Service Worker promise rejection。
