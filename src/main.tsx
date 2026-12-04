import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// 啟動 LEARNIVERSE 純前端 3D 冒險學習平台
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('LEARNIVERSE 啟動失敗：找不到 #root 掛載節點。');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 註冊輕量級服務工作者以支援桌機與手機平板「安裝為應用程式／加入主畫面」
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
        // Service Worker 僅於正式版註冊；註冊失敗不影響遊戲載入。
      });
    });
  } else {
    // 開發伺服器不需要 PWA worker；移除先前版本可能留下的本機註冊。
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        const scriptUrl = registration.active?.scriptURL || registration.waiting?.scriptURL || registration.installing?.scriptURL;
        if (scriptUrl && new URL(scriptUrl).origin === window.location.origin && scriptUrl.endsWith('/sw.js')) {
          void registration.unregister();
        }
      });
    }).catch(() => {
      // 開發環境清理失敗不應阻擋遊戲啟動。
    });
  }
}
