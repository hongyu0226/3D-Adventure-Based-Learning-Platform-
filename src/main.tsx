import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// 啟動 LEARNIVERSE 純前端 3D 冒險學習平台
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 註冊輕量級服務工作者以支援桌機與手機平板「安裝為應用程式／加入主畫面」
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // 忽略開發環境或不支援服務工作者環境之例外
    });
  });
}
