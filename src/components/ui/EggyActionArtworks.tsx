import React, { useId } from 'react';

/**
 * 蛋仔動作技能按鈕專用精緻剪影插畫組（無任何制式圖示）
 * 採用 SVG Mask 鏤空五官與衣袖輪廓，透出後方 3D 場景底色，呈現通透玻璃感與動態描線
 */

/** 1. 跳躍／二段跳動作插畫（對應第一張圖右側大按鈕風格） */
export const EggyJumpActionArt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `eggy-jump-mask-${uid}`;
  const pathRingId = `eggy-jump-ring-${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        {/* 鏤空五官、呆毛分隔與手臂交界線，讓背後 3D 場景透出 */}
        <mask id={maskId}>
          <rect width="120" height="120" fill="white" />
          {/* 可愛豆豆眼與一字小嘴 */}
          <circle cx="52" cy="48" r="3.4" fill="black" />
          <circle cx="67" cy="46" r="3.4" fill="black" />
          <path d="M57 53 Q60 56 63 52.5" stroke="black" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* 前舉手臂與身體分界線，展現立體層次 */}
          <path d="M51 64 C60 66, 68 72, 69 81" stroke="black" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* 左側揚起小短手縫隙 */}
          <path d="M38 66 C41 61, 45 58, 49 58" stroke="black" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </mask>

        {/* 外環極細裝飾圓文字路徑 */}
        <path id={pathRingId} d="M 60,60 m -47,0 a 47,47 0 1,1 94,0 a 47,47 0 1,1 -94,0" />
      </defs>

      {/* 內圈微斜向速度背景與細線框 */}
      <circle cx="60" cy="60" r="41" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.92)" strokeWidth="2.2" />
      <circle
        cx="60"
        cy="60"
        r="52"
        fill="none"
        stroke="rgba(255,255,255,0.48)"
        strokeWidth="1.2"
        strokeDasharray="16 8 4 8"
      />
      <text
        fill="rgba(255,255,255,0.72)"
        fontSize="5.4"
        fontWeight="900"
        letterSpacing="2.4"
      >
        <textPath href={`#${pathRingId}`} startOffset="8%">
          JUMP • 雙躍空翻 • ACTION • 彈跳衝刺 •
        </textPath>
      </text>

      {/* 起跳上升軌跡速度線（參考圖一右下三條動態斜條） */}
      <g stroke="rgba(255,255,255,0.88)" strokeLinecap="round" fill="none">
        <line x1="65" y1="88" x2="77" y2="100" strokeWidth="3.6" />
        <line x1="74" y1="80" x2="87" y2="93" strokeWidth="3.6" />
        <line x1="81" y1="70" x2="92" y2="81" strokeWidth="3.2" />
        <path d="M27 72 C24 58, 28 43, 39 32" strokeWidth="1.6" strokeOpacity="0.65" />
        <path d="M84 31 C93 40, 96 54, 92 68" strokeWidth="1.6" strokeOpacity="0.65" />
      </g>

      {/* 蛋仔躍起主體剪影（使用 Mask 鏤空透底） */}
      <g mask={`url(#${maskId})`} fill="rgba(255,255,255,0.93)">
        {/* 頭頂呆毛圓球 */}
        <circle cx="66" cy="24" r="4" />
        <path d="M62 28 Q64 24 66 25" stroke="rgba(255,255,255,0.93)" strokeWidth="3" strokeLinecap="round" />
        {/* 高高舉起的小手 */}
        <path d="M71 42 C78 30, 87 30, 86 41 C85 50, 77 56, 71 58 Z" />
        {/* 另側向左揮動的小短手 */}
        <ellipse cx="36" cy="60" rx="9" ry="6.2" transform="rotate(-24 36 60)" />
        {/* 圓滾蛋仔主軀幹 */}
        <path d="M40 52 C40 34, 78 32, 79 54 C80 73, 66 84, 52 82 C39 80, 39 66, 40 52 Z" />
        {/* 躍起往前蹬出的雙腳（含小鞋子輪廓） */}
        <ellipse cx="48" cy="84" rx="7.5" ry="5.2" transform="rotate(-14 48 84)" />
        <ellipse cx="62" cy="85" rx="7.8" ry="5" transform="rotate(16 62 85)" />
        {/* 胸前彎起擺姿小臂 */}
        <ellipse cx="60" cy="70" rx="10.5" ry="7.2" transform="rotate(-12 60 70)" />
      </g>
    </svg>
  );
};

/** 2. 滾動衝刺動作插畫（對應第一張圖左側緊咬牙 >_< 前滾球形風格） */
export const EggyRollActionArt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `eggy-roll-mask-${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        {/* 鏤空 >_< 用力瞇眼可愛臉與球形分隔弧線 */}
        <mask id={maskId}>
          <rect width="120" height="120" fill="white" />
          {/* 左眼 > 與右眼 < */}
          <path d="M36 67 L43 70.5 L36 74" stroke="black" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M58 67 L51 70.5 L58 74" stroke="black" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* 認真抿嘴 */}
          <line x1="44" y1="76.5" x2="50" y2="76.5" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
          {/* 縮成球時圓滾滾邊界反折 */}
          <path d="M29 59 C40 48, 61 48, 69 61" stroke="black" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </mask>
      </defs>

      {/* 內圈雙環線條裝飾 */}
      <circle cx="60" cy="60" r="45" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.9)" strokeWidth="2.4" />
      <circle cx="60" cy="60" r="53" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.2" />

      {/* 後方高速推進渦輪氣浪與斜飛風刃線 */}
      <g fill="rgba(255,255,255,0.88)">
        <path d="M52 29 C67 16, 86 20, 91 31 C82 32, 74 37, 73 45 C83 40, 93 45, 93 56 C86 67, 74 74, 67 74 C76 62, 74 44, 59 38 C53 36, 48 34, 52 29 Z" />
      </g>
      <path
        d="M32 45 C46 31, 72 34, 83 51 C91 64, 86 84, 70 91"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <line x1="78" y1="25" x2="94" y2="17" stroke="rgba(255,255,255,0.78)" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="87" y1="36" x2="100" y2="31" stroke="rgba(255,255,255,0.72)" strokeWidth="2.2" strokeLinecap="round" />

      {/* 前滾蛋仔球主體（Mask 鏤空 >_< 表情） */}
      <g mask={`url(#${maskId})`} fill="rgba(255,255,255,0.94)">
        <circle cx="48" cy="70" r="22.5" />
        {/* 捲動的小耳飾與腳尖 */}
        <path d="M31 53 C35 45, 44 43, 47 49 Z" />
        <ellipse cx="64" cy="84" rx="7" ry="4.5" transform="rotate(-28 64 84)" />
      </g>
    </svg>
  );
};

/** 3. 泡泡護盾動作插畫（蛋仔撐手啟動發光安全泡） */
export const EggyShieldActionArt: React.FC<{ className?: string; active?: boolean }> = ({
  className = '',
  active = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `eggy-shield-mask-${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="120" height="120" fill="white" />
          {/* 自信亮晶晶眼睛與彎微笑 */}
          <circle cx="53.5" cy="56" r="2.8" fill="black" />
          <circle cx="66.5" cy="56" r="2.8" fill="black" />
          <path d="M56.5 62.5 Q60 66 63.5 62.5" stroke="black" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* 撐出小手與肚子邊線 */}
          <path d="M44 63 C46 69, 46 73, 43 77" stroke="black" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M76 63 C74 69, 74 73, 77 77" stroke="black" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </mask>
      </defs>

      {/* 雙重白框 */}
      <circle cx="60" cy="60" r="45" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.9)" strokeWidth="2.4" />
      <circle
        cx="60"
        cy="60"
        r="53"
        fill="none"
        stroke={active ? 'rgba(186,245,255,0.95)' : 'rgba(255,255,255,0.44)'}
        strokeWidth={active ? '2' : '1.2'}
        strokeDasharray="10 6"
      />

      {/* 守護氣泡外球層與左上月牙反光 */}
      <circle
        cx="60"
        cy="61"
        r="34"
        fill={active ? 'rgba(170,242,255,0.22)' : 'rgba(255,255,255,0.12)'}
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2.8"
      />
      <path
        d="M34 49 C37 37, 47 32, 56 32"
        stroke="rgba(255,255,255,0.96)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* 泡泡上的星光亮點 */}
      <path
        d="M84 37 L86 42 L91 44 L86 46 L84 51 L82 46 L77 44 L82 42 Z"
        fill="rgba(255,255,255,0.95)"
      />
      <circle cx="34" cy="76" r="2.2" fill="rgba(255,255,255,0.85)" />

      {/* 雙手張開防護的可愛蛋仔剪影 */}
      <g mask={`url(#${maskId})`} fill="rgba(255,255,255,0.93)">
        <circle cx="60" cy="36.5" r="3.4" />
        {/* 蛋形身體 */}
        <path d="M43 58 C43 43, 77 43, 77 58 C77 73, 70 83, 60 83 C50 83, 43 73, 43 58 Z" />
        {/* 張開撐住護盾的小短手 */}
        <ellipse cx="38" cy="64" rx="7.5" ry="5.2" transform="rotate(-18 38 64)" />
        <ellipse cx="82" cy="64" rx="7.5" ry="5.2" transform="rotate(18 82 64)" />
        {/* 小圓腳 */}
        <ellipse cx="52" cy="84.5" rx="6.2" ry="4" />
        <ellipse cx="68" cy="84.5" rx="6.2" ry="4" />
      </g>
    </svg>
  );
};

/** 4. 進入挑戰／拍手搶答動作插畫（蛋仔揮手點擊發光星徽機關） */
export const EggyChallengeActionArt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `eggy-act-mask-${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="120" height="120" fill="white" />
          {/* 閃亮期待星星感眼神（圓豆眼）與開心大嘴巴 */}
          <circle cx="48" cy="56" r="2.9" fill="black" />
          <circle cx="60" cy="55" r="2.9" fill="black" />
          <path d="M51 63 Q55 69 59 63 Z" fill="black" />
          {/* 伸出去的手臂分界線 */}
          <path d="M61 62 C65 65, 67 70, 64 76" stroke="black" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </mask>
      </defs>

      {/* 雙層白圈 */}
      <circle cx="60" cy="60" r="45" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.9)" strokeWidth="2.4" />
      <circle cx="60" cy="60" r="53" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.2" />

      {/* 右上方被拍擊亮起的知識機關星星與感應波紋 */}
      <g fill="rgba(255,255,255,0.96)">
        <path d="M84 34 L87.5 41.5 L95.5 42.5 L89.5 48 L91 56 L84 52 L77 56 L78.5 48 L72.5 42.5 L80.5 41.5 Z" />
      </g>
      <path d="M71 32 C76 26, 86 24, 93 29" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M95 57 C99 52, 100 44, 97 38" stroke="rgba(255,255,255,0.72)" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* 探身向前伸手擊掌的小蛋仔剪影 */}
      <g mask={`url(#${maskId})`} fill="rgba(255,255,255,0.93)">
        <circle cx="51" cy="36.5" r="3.4" />
        <path d="M35 61 C35 43, 69 41, 69 61 C69 78, 59 86, 48 86 C37 86, 35 74, 35 61 Z" />
        {/* 高伸向前觸拍星星的圓手 */}
        <path d="M62 60 C68 52, 74 49, 77 54 C79 58, 73 66, 63 69 Z" />
        {/* 後擺小手與前傾跑步小腳 */}
        <ellipse cx="32" cy="68" rx="6.5" ry="4.5" transform="rotate(-30 32 68)" />
        <ellipse cx="44" cy="87" rx="6.8" ry="4.4" transform="rotate(10 44 87)" />
        <ellipse cx="59" cy="85" rx="6.8" ry="4.4" transform="rotate(-18 59 85)" />
      </g>
    </svg>
  );
};
