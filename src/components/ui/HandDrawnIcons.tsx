import React from 'react';

export type HandDrawnIconName =
  | 'settings'
  | 'chevronRight'
  | 'shirt'
  | 'hair'
  | 'hat'
  | 'ribbon'
  | 'backpack'
  | 'shoes'
  | 'smile'
  | 'sofa'
  | 'trophy'
  | 'sparkles'
  | 'island'
  | 'chart'
  | 'users'
  | 'sun'
  | 'calendar'
  | 'medal'
  | 'lock'
  | 'gift'
  | 'check'
  | 'shield'
  | 'scroll'
  | 'tag'
  | 'eye'
  | 'arrowLeft'
  | 'compass'
  | 'crown'
  | 'flame'
  | 'alert'
  | 'play'
  | 'book'
  | 'home'
  | 'save'
  | 'trash'
  | 'rotate'
  | 'monitor'
  | 'volume'
  | 'download'
  | 'upload'
  | 'gamepad'
  | 'clock'
  | 'plus'
  | 'pause'
  | 'target'
  | 'sword'
  | 'map'
  | 'video'
  | 'help'
  | 'xCircle'
  | 'flag'
  | 'bolt'
  | 'scale'
  | 'temple'
  | 'handshake'
  | 'pencil'
  | 'key'
  | 'flask'
  | 'coin'
  | 'soccer'
  | 'clipboard'
  | 'cube';

interface HandDrawnIconProps {
  name: HandDrawnIconName;
  className?: string;
}

/** 統一風格的手繪卡通多色 SVG 圖示庫（粗圓描邊＋溫潤高光，取代系統制式圖示與 emoji） */
const ICON_RENDERERS: Record<HandDrawnIconName, () => React.ReactNode> = {
  settings: () => (
    <>
      <path
        d="M16 5L18.2 7.8L21.8 7.2L22.6 10.7L25.8 12.2L24.8 15.7L26.8 18.6L24.2 21.1L24.5 24.7L20.9 25.1L19.1 28.2L16 26.8L12.9 28.2L11.1 25.1L7.5 24.7L7.8 21.1L5.2 18.6L7.2 15.7L6.2 12.2L9.4 10.7L10.2 7.2L13.8 7.8Z"
        fill="#FFF8E1"
        stroke="#2A3E7A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16.5" r="5" fill="#7CA2F8" stroke="#2A3E7A" strokeWidth="2" />
      <circle cx="14.5" cy="15" r="1.4" fill="#FFFFFF" />
    </>
  ),

  chevronRight: () => (
    <path
      d="M12 8L21 16L12 24"
      fill="none"
      stroke="#3B72DF"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),

  shirt: () => (
    <>
      <path
        d="M11 6.5L5.5 10.5L8.2 15.2L11 13.5V25.5H21V13.5L23.8 15.2L26.5 10.5L21 6.5C19.5 8.5 12.5 8.5 11 6.5Z"
        fill="#FF85A8"
        stroke="#8C2246"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon points="16,12 17.2,14.6 20,15 18,16.8 18.5,19.5 16,18.2 13.5,19.5 14,16.8 12,15 14.8,14.6" fill="#FFE66D" stroke="#9A5B06" strokeWidth="1" />
    </>
  ),

  hair: () => (
    <>
      <path d="M8 22C7.5 13 11.5 7 16 7C20.5 7 24.5 13 24 22C21.5 20 19.5 18 19 15C17 17.5 14 18 11.5 16C11 19 9.8 20.8 8 22Z" fill="#C084FC" stroke="#581C87" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="10.5" cy="13" r="2.2" fill="#FDE047" stroke="#854D0E" strokeWidth="1.2" />
      <circle cx="21.5" cy="13" r="2.2" fill="#FDE047" stroke="#854D0E" strokeWidth="1.2" />
    </>
  ),

  hat: () => (
    <>
      <ellipse cx="16" cy="21.5" rx="12" ry="4" fill="#4B8BFF" stroke="#1E40AF" strokeWidth="2" />
      <path d="M8.5 21C9 12 12 8 16 8C20 8 23 12 23.5 21Z" fill="#6AA8FF" stroke="#1E40AF" strokeWidth="2" />
      <path d="M9.2 19.2Q16 21.5 22.8 19.2" fill="none" stroke="#FFD645" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="16,11.2 17.2,13.6 19.8,14 17.9,15.7 18.4,18.2 16,16.9 13.6,18.2 14.1,15.7 12.2,14 14.8,13.6" fill="#FFE66D" />
    </>
  ),

  ribbon: () => (
    <>
      <path d="M16 16L7.5 10.5C6 13.5 6 18.5 7.5 21.5L16 16Z" fill="#FF7EA5" stroke="#9D174D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 16L24.5 10.5C26 13.5 26 18.5 24.5 21.5L16 16Z" fill="#FF7EA5" stroke="#9D174D" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3.4" fill="#FFE066" stroke="#9D174D" strokeWidth="1.8" />
    </>
  ),

  backpack: () => (
    <>
      <path d="M12.5 9V7.5C12.5 5.8 14 4.8 16 4.8C18 4.8 19.5 5.8 19.5 7.5V9" fill="none" stroke="#78350F" strokeWidth="2.2" />
      <rect x="7.5" y="9" width="17" height="17.5" rx="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      <rect x="10.5" y="16.5" width="11" height="7" rx="2.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.6" />
      <circle cx="16" cy="13.5" r="2" fill="#FFFBEB" />
    </>
  ),

  shoes: () => (
    <>
      <path d="M6.5 19.5V12.5L12.5 11.5L16 16H23C25.2 16 26.5 17.5 26.5 19.5V22.5H6.5Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="21.5" width="21" height="3.2" rx="1.4" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.6" />
      <line x1="12" y1="15" x2="14.5" y2="14" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),

  smile: () => (
    <>
      <circle cx="16" cy="16" r="10.5" fill="#FFE066" stroke="#A16207" strokeWidth="2" />
      <circle cx="12.2" cy="13.8" r="1.6" fill="#451A03" />
      <circle cx="19.8" cy="13.8" r="1.6" fill="#451A03" />
      <circle cx="9.6" cy="17" r="1.8" fill="#FB7185" opacity="0.65" />
      <circle cx="22.4" cy="17" r="1.8" fill="#FB7185" opacity="0.65" />
      <path d="M12.2 18.2Q16 22.2 19.8 18.2" fill="none" stroke="#78350F" strokeWidth="2.1" strokeLinecap="round" />
    </>
  ),

  sofa: () => (
    <>
      <rect x="7.5" y="10" width="17" height="9" rx="3" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2" />
      <rect x="5" y="15" width="22" height="8" rx="3" fill="#C4B5FD" stroke="#4C1D95" strokeWidth="2" />
      <line x1="8.5" y1="23" x2="8.5" y2="26.2" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="23.5" y1="23" x2="23.5" y2="26.2" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  trophy: () => (
    <>
      <path d="M9.5 8H6.5C5.5 8 5.2 12.5 9 14.5" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M22.5 8H25.5C26.5 8 26.8 12.5 23 14.5" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9.5 6.5H22.5V13.5C22.5 17.4 19.6 20.2 16 20.2C12.4 20.2 9.5 17.4 9.5 13.5V6.5Z" fill="#FFD54A" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      <rect x="14.2" y="20" width="3.6" height="4.2" fill="#E6A119" stroke="#92400E" strokeWidth="1.4" />
      <rect x="10" y="24" width="12" height="3.2" rx="1.2" fill="#C97A0C" stroke="#78350F" strokeWidth="1.5" />
    </>
  ),

  sparkles: () => (
    <>
      <path d="M15 5L17.4 12.6L25 15L17.4 17.4L15 25L12.6 17.4L5 15L12.6 12.6Z" fill="#FFE066" stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M24 6L25 8.8L27.8 9.8L25 10.8L24 13.6L23 10.8L20.2 9.8L23 8.8Z" fill="#67E8F9" stroke="#0E7490" strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),

  island: () => (
    <>
      <path d="M5.5 23.5C6.5 19.5 11 18.2 16 18.2C21 18.2 25.5 19.5 26.5 23.5C22 25.8 10 25.8 5.5 23.5Z" fill="#FDE68A" stroke="#A16207" strokeWidth="1.8" />
      <path d="M15.5 19C15.5 14.5 16.5 11.5 18 9.5" fill="none" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M18 9.5C14 7.5 10.5 9 9 11.8C12.5 11.2 15.2 11.2 18 9.5Z" fill="#4ADE80" stroke="#166534" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 9.5C21.5 7 25 8.5 26 11.5C22.8 10.8 20.5 10.8 18 9.5Z" fill="#22C55E" stroke="#166534" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 9.5C17.5 6 19.8 4.5 22.5 5.2C20.8 7 19.5 8 18 9.5Z" fill="#86EFAC" stroke="#166534" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),

  chart: () => (
    <>
      <rect x="6" y="16" width="5" height="9.5" rx="1.5" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.8" />
      <rect x="13.5" y="11" width="5" height="14.5" rx="1.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
      <rect x="21" y="7" width="5" height="18.5" rx="1.5" fill="#4ADE80" stroke="#166534" strokeWidth="1.8" />
      <line x1="4.5" y1="26" x2="27.5" y2="26" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  users: () => (
    <>
      <circle cx="12.5" cy="11.5" r="4.2" fill="#6EE7B7" stroke="#065F46" strokeWidth="1.9" />
      <path d="M5.5 24.5C5.8 19.8 8.8 17.5 12.5 17.5C16.2 17.5 19.2 19.8 19.5 24.5Z" fill="#34D399" stroke="#065F46" strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="21.5" cy="13" r="3.2" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="1.7" />
      <path d="M18 24.5C18.2 21 20 19.2 22.5 19.2C25 19.2 26.8 21 27 24.5Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.7" strokeLinejoin="round" />
    </>
  ),

  sun: () => (
    <>
      <circle cx="16" cy="16" r="6.2" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={16 + Math.cos(rad) * 8.8}
            y1={16 + Math.sin(rad) * 8.8}
            x2={16 + Math.cos(rad) * 11.4}
            y2={16 + Math.sin(rad) * 11.4}
            stroke="#F59E0B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
      })}
    </>
  ),

  calendar: () => (
    <>
      <rect x="6" y="8" width="20" height="18" rx="3.2" fill="#FFFDF7" stroke="#1E40AF" strokeWidth="2" />
      <path d="M6 13H26V10.5C26 9 25 8 23.5 8H8.5C7 8 6 9 6 10.5Z" fill="#60A5FA" stroke="#1E40AF" strokeWidth="1.8" />
      <line x1="11.5" y1="5.5" x2="11.5" y2="10" stroke="#1E40AF" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="20.5" y1="5.5" x2="20.5" y2="10" stroke="#1E40AF" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points="16,15.5 17.2,18 20,18.3 18,20.1 18.5,22.8 16,21.5 13.5,22.8 14,20.1 12,18.3 14.8,18" fill="#FBBF24" />
    </>
  ),

  medal: () => (
    <>
      <path d="M11 5.5H21L19 14.5H13Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="16" cy="19.5" r="7.2" fill="#FDE047" stroke="#A16207" strokeWidth="2" />
      <polygon points="16,14.8 17.3,17.6 20.4,18 18.1,20 18.7,23 16,21.5 13.3,23 13.9,20 11.6,18 14.7,17.6" fill="#FFFBEB" />
    </>
  ),

  lock: () => (
    <>
      <path d="M11 14V11C11 8.2 13.2 6 16 6C18.8 6 21 8.2 21 11V14" fill="none" stroke="#475569" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="8" y="13.5" width="16" height="12.5" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
      <circle cx="16" cy="19" r="1.9" fill="#475569" />
      <line x1="16" y1="20.5" x2="16" y2="23" stroke="#475569" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),

  gift: () => (
    <>
      <rect x="7" y="13" width="18" height="13" rx="2.5" fill="#F472B6" stroke="#831843" strokeWidth="2" />
      <rect x="5.5" y="10" width="21" height="4.5" rx="1.5" fill="#F9A8D4" stroke="#831843" strokeWidth="1.8" />
      <rect x="14.2" y="10" width="3.6" height="16" fill="#FDE047" stroke="#831843" strokeWidth="1.3" />
      <path d="M16 10C13 6 9.5 6.5 10.5 9.8C11.2 10.2 13.8 10.2 16 10Z" fill="#FDE047" stroke="#831843" strokeWidth="1.4" />
      <path d="M16 10C19 6 22.5 6.5 21.5 9.8C20.8 10.2 18.2 10.2 16 10Z" fill="#FDE047" stroke="#831843" strokeWidth="1.4" />
    </>
  ),

  check: () => (
    <>
      <circle cx="16" cy="16" r="10.5" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
      <path d="M11 16.2L14.5 19.8L21.5 12.2" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  shield: () => (
    <>
      <path d="M16 5.5L25 9V16.2C25 21.6 21 25 16 26.8C11 25 7 21.6 7 16.2V9L16 5.5Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12.2 16L15 18.8L20.4 13" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  scroll: () => (
    <>
      <rect x="8.5" y="7" width="15" height="18" rx="1.6" fill="#FFF7DF" stroke="#854D0E" strokeWidth="1.9" />
      <rect x="6" y="5.5" width="20" height="3.2" rx="1.4" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
      <rect x="6" y="23.3" width="20" height="3.2" rx="1.4" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
      <line x1="12" y1="12" x2="20" y2="12" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="12" y1="16" x2="20" y2="16" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="12" y1="20" x2="17.5" y2="20" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),

  tag: () => (
    <>
      <path d="M6.5 15.5V7.5H14.5L25.5 18.5L17.5 26.5Z" fill="#C084FC" stroke="#581C87" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="11.5" cy="12" r="1.8" fill="#FFFBEB" />
    </>
  ),

  eye: () => (
    <>
      <path d="M4.5 16C7.5 10.5 11.5 8.5 16 8.5C20.5 8.5 24.5 10.5 27.5 16C24.5 21.5 20.5 23.5 16 23.5C11.5 23.5 7.5 21.5 4.5 16Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="4.2" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
      <circle cx="14.7" cy="14.7" r="1.3" fill="#FFFFFF" />
    </>
  ),

  arrowLeft: () => (
    <path d="M24 16H8M15 9L8 16L15 23" fill="none" stroke="#6B4418" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  ),

  compass: () => (
    <>
      <circle cx="16" cy="16" r="10.5" fill="#FFF7DC" stroke="#1E6F9F" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="7.5" fill="#E0F2FE" />
      <polygon points="16,8.5 19,16 16,14.5 13,16" fill="#EF4444" stroke="#8C1D1D" strokeWidth="1" strokeLinejoin="round" />
      <polygon points="16,23.5 19,16 16,17.5 13,16" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2" fill="#FDE047" stroke="#854D0E" strokeWidth="1" />
    </>
  ),

  crown: () => (
    <>
      <path d="M5.5 22L7 10.5L12.5 15.5L16 8L19.5 15.5L25 10.5L26.5 22Z" fill="#FFD34E" stroke="#9A540C" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6.5" y="21.5" width="19" height="3.8" rx="1.4" fill="#F59E0B" stroke="#9A540C" strokeWidth="1.5" />
      <circle cx="16" cy="18" r="1.8" fill="#EF4444" />
    </>
  ),

  flame: () => (
    <>
      <path d="M16 5.5C19.5 9.8 23.5 13 23.5 18.2C23.5 22.8 20.2 26.2 16 26.2C11.8 26.2 8.5 22.8 8.5 18.2C8.5 14.5 10.8 11.8 12.8 9.8C12.8 11.8 13.8 12.8 14.5 12.8C14.2 9.8 14.8 7.5 16 5.5Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 13.5C17.8 15.8 19.5 17.6 19.5 20.2C19.5 22.4 17.9 24 16 24C14.1 24 12.5 22.4 12.5 20.2C12.5 17.6 14.2 15.8 16 13.5Z" fill="#FDE047" />
    </>
  ),

  alert: () => (
    <>
      <path d="M16 5.5L27 25H5Z" fill="#FDE047" stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="16" y1="12.5" x2="16" y2="18.8" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="16" cy="22" r="1.5" fill="#92400E" />
    </>
  ),

  play: () => (
    <polygon points="10,7 25,16 10,25" fill="#4ADE80" stroke="#166534" strokeWidth="2.2" strokeLinejoin="round" />
  ),

  book: () => (
    <>
      <rect x="7" y="6" width="18" height="20" rx="2.8" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" />
      <path d="M11 6V26" stroke="#1E3A8A" strokeWidth="1.8" />
      <rect x="13.5" y="10.5" width="8.5" height="5.5" rx="1.2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" />
    </>
  ),

  home: () => (
    <>
      <path d="M5.5 16L16 6.5L26.5 16" fill="none" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 14.5V25.5H23.5V14.5L16 8Z" fill="#FFF7DF" stroke="#854D0E" strokeWidth="2" strokeLinejoin="round" />
      <rect x="13.5" y="18.5" width="5" height="7" rx="1" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
    </>
  ),

  save: () => (
    <>
      <path d="M7 6.5H22L25.5 10V25.5H7Z" fill="#34D399" stroke="#065F46" strokeWidth="2" strokeLinejoin="round" />
      <rect x="11" y="6.5" width="9" height="7" fill="#FFFDF7" stroke="#065F46" strokeWidth="1.5" />
      <rect x="10.5" y="17" width="11" height="8.5" rx="1.2" fill="#FFFDF7" stroke="#065F46" strokeWidth="1.5" />
    </>
  ),

  trash: () => (
    <>
      <path d="M8 10H24L22.5 25.5H9.5Z" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
      <line x1="6.5" y1="10" x2="25.5" y2="10" stroke="#991B1B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12.5 10V7H19.5V10" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
      <line x1="13.5" y1="14" x2="13.5" y2="21.5" stroke="#991B1B" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="18.5" y1="14" x2="18.5" y2="21.5" stroke="#991B1B" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),

  rotate: () => (
    <>
      <path d="M23.5 16A7.5 7.5 0 1 1 20.5 10" fill="none" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
      <polygon points="22.5,6.5 24.5,12.5 18.5,11.5" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),

  monitor: () => (
    <>
      <rect x="5.5" y="7" width="21" height="14.5" rx="2.5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
      <line x1="16" y1="21.5" x2="16" y2="25.5" stroke="#0369A1" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="11" y1="25.5" x2="21" y2="25.5" stroke="#0369A1" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),

  volume: () => (
    <>
      <polygon points="6,13 11.5,13 17.5,8 17.5,24 11.5,19 6,19" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M21 12.5C22.8 14.5 22.8 17.5 21 19.5" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 9.5C27 13 27 19 24 22.5" fill="none" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),

  download: () => (
    <>
      <path d="M16 6.5V19.5M11 15L16 20.5L21 15" fill="none" stroke="#166534" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 22.5V25H25V22.5" fill="none" stroke="#166534" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  upload: () => (
    <>
      <path d="M16 20.5V7.5M11 12L16 6.5L21 12" fill="none" stroke="#1E40AF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 22.5V25H25V22.5" fill="none" stroke="#1E40AF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  gamepad: () => (
    <>
      <rect x="5" y="10" width="22" height="13" rx="6.5" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2" />
      <path d="M11 14V19M8.5 16.5H13.5" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="21.5" cy="15" r="1.5" fill="#FDE047" />
      <circle cx="23.5" cy="18" r="1.5" fill="#FB7185" />
    </>
  ),

  clock: () => (
    <>
      <circle cx="16" cy="16" r="10.2" fill="#FFF7DC" stroke="#B45309" strokeWidth="2.2" />
      <path d="M16 10.5V16L20 18.5" fill="none" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  plus: () => (
    <>
      <circle cx="16" cy="16" r="10.5" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
      <path d="M16 10.5V21.5M10.5 16H21.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),

  pause: () => (
    <>
      <rect x="8.5" y="7" width="5.5" height="18" rx="2.2" fill="#FFF7D6" stroke="#1E3A8A" strokeWidth="2" />
      <rect x="18" y="7" width="5.5" height="18" rx="2.2" fill="#FFF7D6" stroke="#1E3A8A" strokeWidth="2" />
    </>
  ),

  target: () => (
    <>
      <circle cx="16" cy="16" r="11" fill="#FFE4E6" stroke="#9F1239" strokeWidth="2" />
      <circle cx="16" cy="16" r="7" fill="#FB7185" stroke="#9F1239" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="3.2" fill="#FDE047" stroke="#9A3412" strokeWidth="1.4" />
      <path d="M21 11L26.5 5.5M26.5 5.5L26 9.5M26.5 5.5L22.5 6" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  sword: () => (
    <>
      <path d="M24 6L26 8L14 20L12 18L24 6Z" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 15L17 22" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 21L7.5 24.5" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
      <circle cx="7" cy="25" r="2" fill="#FDE047" stroke="#92400E" strokeWidth="1.4" />
    </>
  ),

  map: () => (
    <>
      <path d="M5.5 8.5L12.5 6L19.5 8.5L26.5 6V23.5L19.5 26L12.5 23.5L5.5 26Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12.5 6V23.5M19.5 8.5V26" stroke="#D97706" strokeWidth="1.7" />
      <circle cx="16" cy="15.5" r="2.3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
    </>
  ),

  video: () => (
    <>
      <rect x="4.5" y="8.5" width="16.5" height="15" rx="3.5" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2" />
      <path d="M21 13L27.5 9.5V22.5L21 19Z" fill="#FDE047" stroke="#4C1D95" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="11,13 16.5,16 11,19" fill="#FFFFFF" />
    </>
  ),

  help: () => (
    <>
      <circle cx="16" cy="16" r="11" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
      <path d="M12.8 12.6C13.2 10.6 14.6 9.6 16.4 9.6C18.3 9.6 19.6 10.7 19.6 12.3C19.6 13.8 18.6 14.6 17.2 15.3C16.2 15.8 15.9 16.4 15.9 17.4V18" fill="none" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="21.8" r="1.5" fill="#78350F" />
    </>
  ),

  xCircle: () => (
    <>
      <circle cx="16" cy="16" r="11" fill="#FDA4AF" stroke="#9F1239" strokeWidth="2" />
      <path d="M12 12L20 20M20 12L12 20" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),

  flag: () => (
    <>
      <path d="M8.5 6V26" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M9.5 7.5H23.5L20 13L23.5 18.5H9.5Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="14.5" cy="13" r="1.8" fill="#FEF08A" />
    </>
  ),

  bolt: () => (
    <path
      d="M17.5 4.5L7.5 17.5H15L13.5 27.5L24.5 14H17Z"
      fill="#FDE047"
      stroke="#B45309"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  ),

  scale: () => (
    <>
      <path d="M16 6V25M10 25H22M7 11H25" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M7 11L4.5 18H9.5Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M25 11L22.5 18H27.5Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="11" r="2.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
    </>
  ),

  temple: () => (
    <>
      <path d="M5 12L16 5.5L27 12Z" fill="#FDE68A" stroke="#166534" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="23.5" width="20" height="3.5" rx="1.2" fill="#86EFAC" stroke="#166534" strokeWidth="1.8" />
      <path d="M9 12.5V23.5M14 12.5V23.5M18 12.5V23.5M23 12.5V23.5" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),

  handshake: () => (
    <>
      <circle cx="16" cy="16" r="11" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
      <path d="M9.5 16.5L13.5 13L17.5 16.5L22.5 12.5" fill="none" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 19.5L15 22L21 17" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  pencil: () => (
    <>
      <path d="M21.5 6.5L25.5 10.5L12 24L6.5 25.5L8 20Z" fill="#FDE047" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M18.5 9.5L22.5 13.5" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  key: () => (
    <>
      <circle cx="11" cy="16" r="5.5" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
      <circle cx="11" cy="16" r="2" fill="#FFFDF5" />
      <path d="M16.5 16H26.5M22.5 16V20M25.5 16V19.5" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  flask: () => (
    <>
      <path d="M12.5 6H19.5M14 6V12.5L8 23.5C7.3 24.8 8.2 26 9.6 26H22.4C23.8 26 24.7 24.8 24 23.5L18 12.5V6" fill="#E0F2FE" stroke="#4C1D95" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10.5 20.5H21.5L23.5 24.5H8.5Z" fill="#34D399" />
    </>
  ),

  coin: () => (
    <>
      <circle cx="16" cy="16" r="11.5" fill="#FFD13F" stroke="#2A3E7A" strokeWidth="2.1" />
      <circle cx="16" cy="16" r="8.2" fill="#FFE770" stroke="#D97706" strokeWidth="1.5" />
      <polygon
        points="16,9.8 17.7,13.6 21.8,14.1 18.8,16.9 19.6,21 16,19 12.4,21 13.2,16.9 10.2,14.1 14.3,13.6"
        fill="#FFF7C2"
        stroke="#B45309"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="9.5" r="1.3" fill="#FFFFFF" opacity="0.85" />
    </>
  ),

  soccer: () => (
    <>
      <circle cx="16" cy="16" r="11.2" fill="#FFFFFF" stroke="#2A3E7A" strokeWidth="2.1" />
      <polygon points="16,11.2 20.4,14.4 18.7,19.6 13.3,19.6 11.6,14.4" fill="#334155" stroke="#2A3E7A" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M16 11.2V5.2M20.4 14.4L26.2 12.5M18.7 19.6L22.6 24.8M13.3 19.6L9.4 24.8M11.6 14.4L5.8 12.5" stroke="#2A3E7A" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12.5" cy="9.5" r="1.4" fill="#E2E8F0" />
    </>
  ),

  clipboard: () => (
    <>
      <rect x="7" y="7" width="18" height="20" rx="3" fill="#FFFDF5" stroke="#2A3E7A" strokeWidth="2" />
      <rect x="11.5" y="4.5" width="9" height="4.5" rx="1.6" fill="#FBBF24" stroke="#2A3E7A" strokeWidth="1.8" />
      <path d="M11 14.5L13.2 16.7L17 12.8" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 15H22M11 21H22" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  cube: () => (
    <>
      <path d="M16 5L26 10.5V21.5L16 27L6 21.5V10.5Z" fill="#BAE6FD" stroke="#2A3E7A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 16L26 10.5M16 16L6 10.5M16 16V27" stroke="#2A3E7A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 5L26 10.5L16 16L6 10.5Z" fill="#E0F2FE" />
    </>
  ),
};

export const HandDrawnIcon: React.FC<HandDrawnIconProps> = ({ name, className = 'w-5 h-5' }) => {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true">
      {ICON_RENDERERS[name]()}
    </svg>
  );
};

/** 七大可愛角色表情專屬手繪 SVG（取代作業系統 emoji，於建立角色與換裝背包統一使用） */
export const HandDrawnExpressionIcon: React.FC<{
  expressionId: string;
  className?: string;
}> = ({ expressionId, className = 'w-8 h-8' }) => {
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      {/* 圓滾滾暖金豆豆小臉底盤 */}
      <circle cx="20" cy="20" r="16.5" fill="#FFE066" stroke="#B4690E" strokeWidth="2.2" />
      <ellipse cx="20" cy="21" rx="12.5" ry="11" fill="#FFF1E2" />
      {/* 粉嫩腮紅 */}
      <ellipse cx="11.2" cy="23.5" rx="2.6" ry="1.6" fill="#FF85A8" opacity="0.72" />
      <ellipse cx="28.8" cy="23.5" rx="2.6" ry="1.6" fill="#FF85A8" opacity="0.72" />

      {expressionId === 'joy' ? (
        <>
          <path d="M12.5 19.5Q15 16 17.5 19.5" fill="none" stroke="#3B2314" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M22.5 19.5Q25 16 27.5 19.5" fill="none" stroke="#3B2314" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M16 23.5Q20 28 24 23.5" fill="none" stroke="#8C2626" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : expressionId === 'surprised' ? (
        <>
          <circle cx="15" cy="18.5" r="2.4" fill="#3B2314" />
          <circle cx="14.2" cy="17.6" r="0.9" fill="#FFFFFF" />
          <circle cx="25" cy="18.5" r="2.4" fill="#3B2314" />
          <circle cx="24.2" cy="17.6" r="0.9" fill="#FFFFFF" />
          <ellipse cx="20" cy="25.2" rx="2.8" ry="3.4" fill="#FF738E" stroke="#8C2626" strokeWidth="1.6" />
        </>
      ) : expressionId === 'determined' ? (
        <>
          <path d="M12.5 16.5L17 19L12.5 21.5" fill="none" stroke="#3B2314" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27.5 16.5L23 19L27.5 21.5" fill="none" stroke="#3B2314" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 25Q20 22.5 24.5 25" fill="none" stroke="#8C2626" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : expressionId === 'cry' ? (
        <>
          <rect x="13" y="20" width="3.6" height="9" rx="1.8" fill="#60A5FA" opacity="0.85" />
          <rect x="23.4" y="20" width="3.6" height="9" rx="1.8" fill="#60A5FA" opacity="0.85" />
          <path d="M12.5 19H17.5" stroke="#3B2314" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22.5 19H27.5" stroke="#3B2314" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16.5 25.5Q20 22.5 23.5 25.5" fill="none" stroke="#8C2626" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : expressionId === 'sleepy' ? (
        <>
          <path d="M12.5 19.5Q15 21.5 17.5 19.5" fill="none" stroke="#3B2314" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22.5 19.5Q25 21.5 27.5 19.5" fill="none" stroke="#3B2314" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="20" cy="25" r="2" fill="#FF738E" stroke="#8C2626" strokeWidth="1.3" />
          <circle cx="26.5" cy="25.5" r="2.6" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="1.2" opacity="0.9" />
        </>
      ) : expressionId === 'sparkle' ? (
        <>
          <polygon points="15,14 16.3,17.2 19.6,17.5 17,19.6 17.8,22.8 15,21 12.2,22.8 13,19.6 10.4,17.5 13.7,17.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1" />
          <polygon points="25,14 26.3,17.2 29.6,17.5 27,19.6 27.8,22.8 25,21 22.2,22.8 23,19.6 20.4,17.5 23.7,17.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1" />
          <path d="M16 24.5Q20 29 24 24.5Z" fill="#FF738E" stroke="#8C2626" strokeWidth="1.4" strokeLinejoin="round" />
        </>
      ) : (
        /* happy 預設開心大笑 */
        <>
          <ellipse cx="15" cy="18.5" rx="2.3" ry="2.8" fill="#3B2314" />
          <circle cx="14.2" cy="17.5" r="0.95" fill="#FFFFFF" />
          <ellipse cx="25" cy="18.5" rx="2.3" ry="2.8" fill="#3B2314" />
          <circle cx="24.2" cy="17.5" r="0.95" fill="#FFFFFF" />
          <path d="M15.8 23.2Q20 29.2 24.2 23.2Z" fill="#FF738E" stroke="#8C2626" strokeWidth="1.5" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
};
