import React from 'react';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

/**
 * DOM fallback rendered by React Three Fiber when the browser cannot provide WebGL.
 * Keeps the surrounding lesson controls usable instead of leaving an empty canvas.
 */
export const WebGLFallback: React.FC<{ sceneName?: string }> = ({ sceneName = '3D 場景' }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-3 rounded-3xl bg-gradient-to-b from-[#80C9FF] to-[#D9F1FF] p-6 text-center text-[#24456B]"
  >
    <HandDrawnIcon name="sun" className="w-12 h-12" />
    <strong className="text-lg font-black">{sceneName}目前無法顯示 3D 畫面</strong>
    <p className="max-w-md text-sm font-bold leading-relaxed">
      瀏覽器沒有提供可用的 WebGL 2 圖形環境。你仍可使用畫面上的學習選單與操作按鈕繼續學習。
    </p>
    <p className="text-xs font-semibold opacity-80">建議使用最新版 Chrome、Edge 或 Safari，並開啟瀏覽器硬體加速。
    </p>
  </div>
);
