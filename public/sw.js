// 輕量級網路優先服務工作者（僅用於支援桌機、手機與平板安裝至主畫面圖示，不快取舊版程式以免阻礙即時更新）
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
