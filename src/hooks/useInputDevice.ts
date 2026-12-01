import { useEffect, useState } from 'react';

/** 依實際輸入能力判斷操作裝置；不單靠螢幕寬度，避免 iPad 橫向被誤判成桌機。 */
export const useInputDevice = () => {
  const detect = () => {
    if (typeof window === 'undefined') return { isTouch: false, isKeyboard: true };
    const hasTouchPoints = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;
    const hasCoarsePointer = window.matchMedia?.('(pointer: coarse), (any-pointer: coarse)').matches ?? false;
    const isTouch = hasTouchPoints || hasCoarsePointer;
    return { isTouch, isKeyboard: !isTouch };
  };

  const [device, setDevice] = useState(detect);
  useEffect(() => {
    const update = () => setDevice(detect());
    const coarse = window.matchMedia('(pointer: coarse), (any-pointer: coarse)');
    coarse.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    update();
    return () => {
      coarse.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return device;
};
