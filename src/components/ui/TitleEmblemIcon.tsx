import React from 'react';

export type TitleEmblemId =
  | 'title_newcomer'
  | 'title_first_voyage'
  | 'title_quiz_scout'
  | 'title_quiz_veteran'
  | 'title_quiz_legend'
  | 'title_unit_pioneer'
  | 'title_unit_champion'
  | 'title_unit_legend'
  | 'title_wrong_conqueror'
  | 'title_wrong_master'
  | 'title_boss_hunter'
  | 'title_boss_breaker'
  | 'title_five_bosses'
  | 'title_chinese_scholar'
  | 'title_english_star'
  | 'title_math_solver'
  | 'title_social_explorer'
  | 'title_science_researcher'
  | 'title_streak_keeper'
  | 'title_no_hint_legend'
  | 'title_fivefold_scholar'
  | 'title_island_architect'
  | 'title_streak_spark'
  | 'title_streak_legend'
  | 'title_no_hint_scout'
  | 'title_quiz_ace'
  | 'title_wrong_phoenix'
  | 'title_grand_sovereign';

interface TitleEmblemIconProps {
  titleId: string;
  locked?: boolean;
  className?: string;
}

/**
 * 每一款頭銜專屬的手繪多色向量圖示（28 款完整涵蓋），
 * 確保所有尺寸下都銳利清晰、不破圖、不依賴作業系統 emoji 字型。
 */
const EMBLEM_RENDERERS: Record<TitleEmblemId, () => React.ReactNode> = {
  // 1. 初出茅廬：翠綠嫩芽
  title_newcomer: () => (
    <>
      <path d="M16 26V14" stroke="#3D7A2A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M16 17C16 11.5 11.2 8 6.2 9.2C5.8 14.2 9.8 18 16 17Z" fill="#7ED957" stroke="#2D5E1E" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 15C16 9.5 21 6 25.8 7.6C26 12.6 22 16.2 16 15Z" fill="#A6F06C" stroke="#2D5E1E" strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse cx="16" cy="26.5" rx="7.5" ry="2.2" fill="#9E6B3B" stroke="#5E3A1A" strokeWidth="1.3" />
    </>
  ),

  // 2. 冒險啟航者：黃金羅盤
  title_first_voyage: () => (
    <>
      <circle cx="16" cy="16.5" r="10.5" fill="#FFF7DC" stroke="#1E6F9F" strokeWidth="2.2" />
      <circle cx="16" cy="16.5" r="7.8" fill="#E3F6FF" stroke="#48B2E8" strokeWidth="1.2" />
      <polygon points="16,8.5 18.8,16.5 16,14.8 13.2,16.5" fill="#EF4444" stroke="#8C1D1D" strokeWidth="1" strokeLinejoin="round" />
      <polygon points="16,24.5 18.8,16.5 16,18.2 13.2,16.5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="16" cy="16.5" r="2" fill="#FFD147" stroke="#7A4B08" strokeWidth="1" />
      <path d="M13 4.8H19" stroke="#D99429" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),

  // 3. 答題探索者：晶亮放大鏡
  title_quiz_scout: () => (
    <>
      <line x1="20.5" y1="20.5" x2="26.8" y2="26.8" stroke="#9A5B25" strokeWidth="3.6" strokeLinecap="round" />
      <line x1="20.5" y1="20.5" x2="26.8" y2="26.8" stroke="#E8A658" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="14" cy="14" r="8.2" fill="#B8F7E8" stroke="#157F73" strokeWidth="2.3" />
      <path d="M10.2 10.6C11.5 9.2 13.6 8.7 15.6 9.3" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="12" r="1.2" fill="#FFFFFF" />
    </>
  ),

  // 4. 知識熟練家：精裝魔法書
  title_quiz_veteran: () => (
    <>
      <rect x="7" y="6" width="18" height="20" rx="2.8" fill="#3B6FD8" stroke="#1D3A7A" strokeWidth="1.8" />
      <path d="M11 6V26" stroke="#1D3A7A" strokeWidth="1.6" />
      <rect x="13" y="10" width="9.5" height="6.5" rx="1.4" fill="#FFF4C2" stroke="#D19428" strokeWidth="1.2" />
      <path d="M15 13.2H20.5" stroke="#B87614" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14.5 21H21.5" stroke="#99C2FF" strokeWidth="1.6" strokeLinecap="round" />
      <polygon points="18,18.5 19.3,21.5 16.7,21.5" fill="#FFD147" />
    </>
  ),

  // 5. 知識傳說：榮耀金獎盃
  title_quiz_legend: () => (
    <>
      <path d="M9 8H6.5C5.5 8 5 12.5 8.8 14.5" fill="none" stroke="#D48814" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M23 8H25.5C26.5 8 27 12.5 23.2 14.5" fill="none" stroke="#D48814" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9 6.5H23V13.5C23 17.5 19.9 20.5 16 20.5C12.1 20.5 9 17.5 9 13.5V6.5Z" fill="#FFD54A" stroke="#9A5B06" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="14.2" y="20.2" width="3.6" height="4.3" fill="#E6A119" stroke="#9A5B06" strokeWidth="1.3" />
      <rect x="10" y="24.2" width="12" height="3.2" rx="1.2" fill="#C97A0C" stroke="#7A4404" strokeWidth="1.4" />
      <polygon points="16,9.5 17.1,12 19.8,12.2 17.7,13.9 18.4,16.5 16,15 13.6,16.5 14.3,13.9 12.2,12.2 14.9,12" fill="#FFF8D4" />
    </>
  ),

  // 6. 單元開拓者：探險藏寶圖
  title_unit_pioneer: () => (
    <>
      <polygon points="5.5,8.5 12.5,6.5 19.5,9 26.5,7 26.5,23.5 19.5,25.5 12.5,23 5.5,25" fill="#FBE5B0" stroke="#8C5920" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="12.5" y1="6.5" x2="12.5" y2="23" stroke="#C48E48" strokeWidth="1.3" />
      <line x1="19.5" y1="9" x2="19.5" y2="25.5" stroke="#C48E48" strokeWidth="1.3" />
      <path d="M8.5 19C11 16 14 17 16.5 14.5" stroke="#D97706" strokeWidth="1.6" strokeDasharray="2 2" fill="none" strokeLinecap="round" />
      <path d="M20.5 12.5L24 16M24 12.5L20.5 16" stroke="#DC2626" strokeWidth="2.1" strokeLinecap="round" />
    </>
  ),

  // 7. 單元征服者：勝利紅旗幟
  title_unit_champion: () => (
    <>
      <line x1="9" y1="6" x2="9" y2="26.5" stroke="#6E4418" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="9" cy="5.5" r="2" fill="#FFD147" stroke="#8A5208" strokeWidth="1.2" />
      <path d="M10.5 7.5C15 6 19.5 10.5 25.5 8.5L22.5 13.5L25.5 18.5C19.5 20 15 16 10.5 17.5Z" fill="#EF5B44" stroke="#8F1D14" strokeWidth="1.7" strokeLinejoin="round" />
      <polygon points="16.8,10.8 17.6,12.6 19.6,12.8 18,14 18.5,15.9 16.8,14.9 15.1,15.9 15.6,14 14,12.8 16,12.6" fill="#FFE680" />
    </>
  ),

  // 8. 全境制霸：王者鑲鑽皇冠
  title_unit_legend: () => (
    <>
      <path d="M5.5 22L7 10.5L12.5 15.5L16 8L19.5 15.5L25 10.5L26.5 22Z" fill="#FFD34E" stroke="#9A540C" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="6.2" y="21.5" width="19.6" height="3.8" rx="1.4" fill="#F59E0B" stroke="#9A540C" strokeWidth="1.5" />
      <circle cx="16" cy="7.5" r="1.8" fill="#FF4D8D" stroke="#8A1244" strokeWidth="1" />
      <circle cx="7" cy="10" r="1.5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1" />
      <circle cx="25" cy="10" r="1.5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1" />
      <circle cx="16" cy="18" r="2" fill="#FF4D8D" />
    </>
  ),

  // 9. 錯題剋星：翡翠守護盾
  title_wrong_conqueror: () => (
    <>
      <path d="M16 5.2L25.2 8.8V16.2C25.2 21.8 21.2 25.4 16 27.2C10.8 25.4 6.8 21.8 6.8 16.2V8.8L16 5.2Z" fill="#3EC6B0" stroke="#135D53" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 8.2L22.2 10.6V16C22.2 20 19.4 22.8 16 24.1C12.6 22.8 9.8 20 9.8 16V10.6L16 8.2Z" fill="#A6F7E8" />
      <path d="M12.2 16.2L15 19L20.4 13.2" fill="none" stroke="#0E6659" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  // 10. 不屈學者：璀璨藍寶鑽石
  title_wrong_master: () => (
    <>
      <polygon points="10.5,7 21.5,7 26.5,13.5 16,26.5 5.5,13.5" fill="#6AA8FF" stroke="#1E3F8A" strokeWidth="1.9" strokeLinejoin="round" />
      <polygon points="10.5,7 21.5,7 19,13.5 13,13.5" fill="#D8EEFF" />
      <polygon points="13,13.5 19,13.5 16,26.5" fill="#9BC9FF" />
      <line x1="5.5" y1="13.5" x2="26.5" y2="13.5" stroke="#1E3F8A" strokeWidth="1.3" />
      <line x1="10.5" y1="7" x2="13" y2="13.5" stroke="#1E3F8A" strokeWidth="1.2" />
      <line x1="21.5" y1="7" x2="19" y2="13.5" stroke="#1E3F8A" strokeWidth="1.2" />
    </>
  ),

  // 11. 魔王挑戰者：交叉雙勇者劍
  title_boss_hunter: () => (
    <>
      <path d="M7.5 7.5L22.5 22.5" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M7.5 7.5L22.5 22.5" stroke="#475569" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24.5 7.5L9.5 22.5" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24.5 7.5L9.5 22.5" stroke="#475569" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="18.5" y1="22.5" x2="23.5" y2="17.5" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="8.5" y1="17.5" x2="13.5" y2="22.5" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="22" y1="22" x2="25.2" y2="25.2" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="10" y1="22" x2="6.8" y2="25.2" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),

  // 12. 魔王征服者：烈焰神龍紋章
  title_boss_breaker: () => (
    <>
      <path d="M8.5 24C6.5 19.5 7.5 13 12 9.5L10.5 6L15.5 8.5L18.5 5.5L20 9.5C24 10.5 26 14 25 17.5C24 20.5 20.5 21 18.5 19.5C19.5 22.5 17 25.5 12.5 25.5C10.5 25.5 9.2 25 8.5 24Z" fill="#E86A33" stroke="#7C210C" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13 15C15 13.5 19 13.5 20.8 15.5" stroke="#FFE082" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <circle cx="17.2" cy="12.5" r="1.5" fill="#FFF2A6" />
      <circle cx="17.5" cy="12.5" r="0.7" fill="#7C210C" />
    </>
  ),

  // 13. 五科魔王獵人：熾炎五芒烈火
  title_five_bosses: () => (
    <>
      <path d="M16 4.8C19.5 9.2 24.5 12.5 24.5 18.2C24.5 23 20.8 26.8 16 26.8C11.2 26.8 7.5 23 7.5 18.2C7.5 14 10 11.2 12 9.2C12 11.4 13.2 12.5 13.8 12.5C13.5 9.2 14.5 6.8 16 4.8Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 12C18.2 14.8 20.8 16.8 20.8 20C20.8 22.8 18.7 24.8 16 24.8C13.3 24.8 11.2 22.8 11.2 20C11.2 17.4 13.2 15.2 16 12Z" fill="#FBBF24" />
      <path d="M16 16.5C17.3 18.2 18.2 19.4 18.2 21C18.2 22.4 17.2 23.4 16 23.4C14.8 23.4 13.8 22.4 13.8 21C13.8 19.4 14.7 18.2 16 16.5Z" fill="#FFF7CC" />
    </>
  ),

  // 14. 國語小學者：古典書法卷軸
  title_chinese_scholar: () => (
    <>
      <rect x="8.5" y="7" width="15" height="18" rx="1.5" fill="#FFF3D6" stroke="#8C332B" strokeWidth="1.8" />
      <rect x="6" y="5.5" width="20" height="3.2" rx="1.4" fill="#C94A3F" stroke="#781E18" strokeWidth="1.4" />
      <rect x="6" y="23.3" width="20" height="3.2" rx="1.4" fill="#C94A3F" stroke="#781E18" strokeWidth="1.4" />
      <line x1="12.5" y1="11.5" x2="19.5" y2="11.5" stroke="#8C332B" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="12.5" y1="15.5" x2="19.5" y2="15.5" stroke="#8C332B" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="12.5" y1="19.5" x2="17" y2="19.5" stroke="#8C332B" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),

  // 15. 英文閃耀星：金翼耀眼星
  title_english_star: () => (
    <>
      <polygon points="16,5.2 19.3,12 26.8,13 21.3,18.2 22.7,25.6 16,22 9.3,25.6 10.7,18.2 5.2,13 12.7,12" fill="#FFD54F" stroke="#2554A8" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="16,9.2 17.8,13 21.8,13.6 18.9,16.4 19.6,20.4 16,18.4 12.4,20.4 13.1,16.4 10.2,13.6 14.2,13" fill="#FFF9DB" />
    </>
  ),

  // 16. 數學解謎師：四則運算水晶方塊
  title_math_solver: () => (
    <>
      <rect x="6" y="6" width="9" height="9" rx="2" fill="#F87171" stroke="#5B21B6" strokeWidth="1.4" />
      <rect x="17" y="6" width="9" height="9" rx="2" fill="#FBBF24" stroke="#5B21B6" strokeWidth="1.4" />
      <rect x="6" y="17" width="9" height="9" rx="2" fill="#34D399" stroke="#5B21B6" strokeWidth="1.4" />
      <rect x="17" y="17" width="9" height="9" rx="2" fill="#60A5FA" stroke="#5B21B6" strokeWidth="1.4" />
      <path d="M10.5 8.5V12.5M8.5 10.5H12.5" stroke="#FFF" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M19.5 10.5H23.5" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.8 19.8L12.2 23.2M12.2 19.8L8.8 23.2" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19.5 21.5H23.5" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="21.5" cy="19.3" r="0.9" fill="#FFF" />
      <circle cx="21.5" cy="23.7" r="0.9" fill="#FFF" />
    </>
  ),

  // 17. 社會探索家：蔚藍地球儀
  title_social_explorer: () => (
    <>
      <circle cx="16" cy="16" r="10.2" fill="#4DB8FF" stroke="#185C47" strokeWidth="1.9" />
      <path d="M9.5 11.5C11.5 10 14.5 10.5 15 13C15.5 15 12.5 16.5 10.5 16C8.8 15.5 8 13 9.5 11.5Z" fill="#5ED67A" />
      <path d="M17.5 14C20 13 23 15 22.8 18.2C22.6 20.8 19.8 22.5 17.5 21C15.8 19.8 15.8 15 17.5 14Z" fill="#5ED67A" />
      <path d="M11 21C12.8 20.2 14.8 21 15 23C13.5 24.5 11.2 23.8 11 21Z" fill="#5ED67A" />
      <path d="M8 16H24" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
      <ellipse cx="16" cy="16" rx="4.5" ry="10" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
    </>
  ),

  // 18. 自然研究員：實驗室顯微鏡／燒瓶
  title_science_researcher: () => (
    <>
      <path d="M12.5 6H19.5V12.2L24.8 22.8C25.5 24.2 24.5 25.8 23 25.8H9C7.5 25.8 6.5 24.2 7.2 22.8L12.5 12.2V6Z" fill="#E8FAFF" stroke="#155E75" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M10.4 18.5H21.6L23.7 22.8C24.1 23.6 23.6 24.4 22.7 24.4H9.3C8.4 24.4 7.9 23.6 8.3 22.8L10.4 18.5Z" fill="#22D3EE" />
      <line x1="11" y1="6" x2="21" y2="6" stroke="#155E75" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="14.2" cy="21.2" r="1.3" fill="#FFF" />
      <circle cx="18.2" cy="22.4" r="0.9" fill="#FFF" />
      <circle cx="16.5" cy="15.2" r="1.1" fill="#38BDF8" />
    </>
  ),

  // 19. 持之以恆：七日星辰流星
  title_streak_keeper: () => (
    <>
      <path d="M6 22.5C9.5 18 13.5 15 18 13" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M7.5 25.5C11 22 14.5 19.5 18.5 18" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
      <polygon points="20.5,6 22.6,10.6 27.6,11.2 23.9,14.6 24.9,19.5 20.5,17 16.1,19.5 17.1,14.6 13.4,11.2 18.4,10.6" fill="#FFE066" stroke="#9A5B08" strokeWidth="1.7" strokeLinejoin="round" />
    </>
  ),

  // 20. 直覺大師：幻紫星芒神諭
  title_no_hint_legend: () => (
    <>
      <path d="M16 4.8L18.8 13.2L27.2 16L18.8 18.8L16 27.2L13.2 18.8L4.8 16L13.2 13.2Z" fill="#C084FC" stroke="#581C87" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 9.5L17.4 14.6L22.5 16L17.4 17.4L16 22.5L14.6 17.4L9.5 16L14.6 14.6Z" fill="#FFF5FF" />
      <circle cx="8" cy="8.5" r="1.6" fill="#FDE047" />
      <circle cx="24" cy="23.5" r="1.6" fill="#FDE047" />
    </>
  ),

  // 21. 五科全能學者：榮耀博士方帽
  title_fivefold_scholar: () => (
    <>
      <polygon points="16,7 27.5,12.5 16,18 4.5,12.5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 15.2V21.5C9.5 23.2 12.4 24.8 16 24.8C19.6 24.8 22.5 23.2 22.5 21.5V15.2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M24.8 13.8V21" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24.8" cy="22" r="1.8" fill="#FCD34D" stroke="#92400E" strokeWidth="1" />
    </>
  ),

  // 22. 夢幻島建築師：雲端童話島嶼小屋
  title_island_architect: () => (
    <>
      <path d="M7 22C7 19.5 10.8 18.5 16 18.5C21.2 18.5 25 19.5 25 22C25 24.5 21 26.5 16 26.5C11 26.5 7 24.5 7 22Z" fill="#6EE7B7" stroke="#065F46" strokeWidth="1.6" />
      <rect x="11.2" y="13.5" width="9.6" height="7" rx="1" fill="#FFF7E2" stroke="#854D0E" strokeWidth="1.5" />
      <polygon points="9.5,14 16,7.8 22.5,14" fill="#FB7185" stroke="#881337" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="14.5" y="16.2" width="3" height="4.3" rx="0.8" fill="#B45309" />
      <circle cx="24.2" cy="9.2" r="2.2" fill="#FDE047" />
    </>
  ),

  // 23. 燃燒小火苗：三日連勝火花
  title_streak_spark: () => (
    <>
      <path d="M16 6.5C19 10.5 22.5 13.5 22.5 18.5C22.5 22.4 19.6 25.5 16 25.5C12.4 25.5 9.5 22.4 9.5 18.5C9.5 15 11.5 12.6 13.5 10.8C13.5 12.6 14.5 13.5 15 13.5C14.7 10.8 15.2 8.6 16 6.5Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 13.8C17.8 15.8 19.2 17.5 19.2 19.8C19.2 21.8 17.8 23.4 16 23.4C14.2 23.4 12.8 21.8 12.8 19.8C12.8 17.6 14.2 15.8 16 13.8Z" fill="#FEF08A" />
      <circle cx="9.2" cy="9.5" r="1.4" fill="#FDBA74" />
      <circle cx="23.4" cy="11" r="1.2" fill="#FDE047" />
    </>
  ),

  // 24. 時光長跑王：金翼沙漏
  title_streak_legend: () => (
    <>
      <rect x="9" y="5.8" width="14" height="2.6" rx="1" fill="#D97706" stroke="#78350F" strokeWidth="1.4" />
      <rect x="9" y="23.6" width="14" height="2.6" rx="1" fill="#D97706" stroke="#78350F" strokeWidth="1.4" />
      <path d="M10.5 8.4H21.5L17.2 15.5L21.5 23.6H10.5L14.8 15.5Z" fill="#E0F2FE" stroke="#1E40AF" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="12.6,10.2 19.4,10.2 16,14.5" fill="#FBBF24" />
      <polygon points="16,19.2 19.8,22.8 12.2,22.8" fill="#F59E0B" />
    </>
  ),

  // 25. 獨立思考者：靈感金燈泡
  title_no_hint_scout: () => (
    <>
      <path d="M16 6.2C11.8 6.2 8.8 9.2 8.8 13C8.8 15.6 10.3 17.6 12 19.2V21.5H20V19.2C21.7 17.6 23.2 15.6 23.2 13C23.2 9.2 20.2 6.2 16 6.2Z" fill="#FDE047" stroke="#854D0E" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="12.4" y="21.5" width="7.2" height="2.4" rx="1" fill="#94A3B8" stroke="#334155" strokeWidth="1.3" />
      <path d="M13.8 25.2H18.2" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13.5 13.2C13.5 11.4 14.6 10.2 16 10.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </>
  ),

  // 26. 百發百中：金箭靶心
  title_quiz_ace: () => (
    <>
      <circle cx="15" cy="17" r="9.5" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="2.2" />
      <circle cx="15" cy="17" r="6" fill="#EF4444" />
      <circle cx="15" cy="17" r="2.8" fill="#FDE047" />
      <line x1="25.5" y1="6.5" x2="15.8" y2="16.2" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      <polygon points="22.8,6.5 26.5,5.5 25.5,9.2" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" strokeLinejoin="round" />
    </>
  ),

  // 27. 浴火鳳凰：展翅鳳凰羽
  title_wrong_phoenix: () => (
    <>
      <path d="M6 12C9 10.5 13 12 16 16C19 12 23 10.5 26 12C25 17 21.5 21 16 22C10.5 21 7 17 6 12Z" fill="#F97316" stroke="#7C2D12" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M16 6.5L18.5 13.5L16 25.5L13.5 13.5Z" fill="#FDE047" stroke="#9A3412" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="16" cy="13.5" r="2" fill="#EF4444" />
    </>
  ),

  // 28. 知識星海皇者：宇宙星環皇冠
  title_grand_sovereign: () => (
    <>
      <ellipse cx="16" cy="17.5" rx="11.5" ry="4.2" fill="none" stroke="#38BDF8" strokeWidth="2" transform="rotate(-16 16 17.5)" />
      <circle cx="16" cy="17.5" r="6.5" fill="#7C3AED" stroke="#3B0764" strokeWidth="1.8" />
      <path d="M11 12L12.5 7.5L16 10L19.5 7.5L21 12Z" fill="#FDE047" stroke="#92400E" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="16,13.5 17,16 19.5,16.5 17.5,18 18,20.5 16,19.2 14,20.5 14.5,18 12.5,16.5 15,16" fill="#FEF08A" />
    </>
  ),
};

export const TitleEmblemIcon: React.FC<TitleEmblemIconProps> = ({ titleId, locked = false, className = 'w-6 h-6' }) => {
  if (locked) {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M11 14V11.2C11 8.4 13.2 6.2 16 6.2C18.8 6.2 21 8.4 21 11.2V14" fill="none" stroke="#64748B" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="8" y="13.5" width="16" height="12.5" rx="3" fill="#94A3B8" stroke="#475569" strokeWidth="1.8" />
        <circle cx="16" cy="19" r="1.8" fill="#E2E8F0" />
        <line x1="16" y1="20.5" x2="16" y2="23" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  const renderer = EMBLEM_RENDERERS[titleId as TitleEmblemId];
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {renderer ? (
        renderer()
      ) : (
        <polygon
          points="16,5.5 19.2,12.2 26.5,13.2 21.2,18.2 22.5,25.5 16,22 9.5,25.5 10.8,18.2 5.5,13.2 12.8,12.2"
          fill="#FFD54F"
          stroke="#8A5208"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
