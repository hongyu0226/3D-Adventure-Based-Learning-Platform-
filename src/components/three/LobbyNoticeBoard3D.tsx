import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';

interface LobbyNoticeBoard3DProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  isNearby: boolean;
  examDate?: string;
  onClick: () => void;
}

/** 計算距離目標考試日的剩餘天數 */
function computeDaysUntilExam(examDate?: string): number {
  const target = examDate ? new Date(`${examDate}T00:00:00`) : new Date('2027-01-15T00:00:00');
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/** 繪製高解析度軟木布告欄與四張立體公告海報貼圖 */
function createNoticeBoardTexture(daysLeft: number, examDateText: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // 1. 溫暖軟木塞底色與細緻顆粒紋理
  const corkGrad = ctx.createLinearGradient(0, 0, 1024, 640);
  corkGrad.addColorStop(0, '#D8A367');
  corkGrad.addColorStop(0.5, '#C88F52');
  corkGrad.addColorStop(1, '#BA8044');
  ctx.fillStyle = corkGrad;
  ctx.fillRect(0, 0, 1024, 640);

  // 軟木塞隨機小斑點（使用固定偽亂數確保每次繪製穩定一致）
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const x = rand() * 1024;
    const y = rand() * 640;
    const r = 1.5 + rand() * 3.5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 68, 22, 0.14)' : 'rgba(255, 232, 195, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 內部木框陰影邊緣
  ctx.strokeStyle = 'rgba(92, 50, 16, 0.42)';
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 1000, 616);

  // 輔助函式：繪製帶微陰影與傾角的公告紙張
  const drawPaper = (
    cx: number,
    cy: number,
    w: number,
    h: number,
    angle: number,
    bg: string,
    border: string,
    drawContent: () => void
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    // 紙張投影
    ctx.fillStyle = 'rgba(65, 34, 10, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 14);
    ctx.fill();
    // 紙張本體
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 14);
    ctx.fill();
    ctx.stroke();
    drawContent();
    ctx.restore();
  };

  // 輔助函式：在布告欄貼圖上繪製手繪向量小圖示（取代系統 emoji 字型）
  const drawNoticeIcon = (
    kind: 'flame' | 'clipboard' | 'check' | 'star' | 'trophy' | 'bulb' | 'sparkle',
    ix: number,
    iy: number,
    size = 13
  ) => {
    ctx.save();
    ctx.translate(ix, iy);
    if (kind === 'flame') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.9, -size * 0.1, size * 0.72, size * 0.52);
      ctx.quadraticCurveTo(0, size * 1.05, -size * 0.72, size * 0.52);
      ctx.quadraticCurveTo(-size * 0.9, -size * 0.1, 0, -size);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(0, size * 0.25, size * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'clipboard') {
      ctx.fillStyle = '#FFFDF5';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-size * 0.72, -size * 0.85, size * 1.44, size * 1.7, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-size * 0.4, -size * 0.95, size * 0.8, size * 0.36);
      ctx.strokeStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(-size * 0.35, 0);
      ctx.lineTo(-size * 0.08, size * 0.3);
      ctx.lineTo(size * 0.42, -size * 0.25);
      ctx.stroke();
    } else if (kind === 'check') {
      ctx.fillStyle = '#10B981';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, 0.5);
      ctx.lineTo(-size * 0.1, size * 0.38);
      ctx.lineTo(size * 0.44, -size * 0.34);
      ctx.stroke();
    } else if (kind === 'star' || kind === 'sparkle') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const spikes = kind === 'star' ? 5 : 4;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = (i * Math.PI) / spikes - Math.PI / 2;
        const rr = i % 2 === 0 ? size * 0.92 : size * 0.4;
        const px = Math.cos(rad) * rr;
        const py = Math.sin(rad) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'trophy') {
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-size * 0.65, -size * 0.78, size * 1.3, size * 0.92, [2, 2, 10, 10]);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-size * 0.16, size * 0.14, size * 0.32, size * 0.42);
      ctx.fillRect(-size * 0.48, size * 0.56, size * 0.96, size * 0.28);
    } else {
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -size * 0.18, size * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(-size * 0.3, size * 0.45, size * 0.6, size * 0.32);
    }
    ctx.restore();
  };

  // 2. 左上公告：【考前倒數衝刺海報】
  drawPaper(262, 185, 430, 268, -0.025, '#FFFDF7', '#E85D5D', () => {
    // 紅色標題橫幅
    ctx.fillStyle = '#E84A4A';
    ctx.beginPath();
    ctx.roundRect(-200, -118, 400, 56, 10);
    ctx.fill();
    drawNoticeIcon('flame', -154, -90, 13);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('考前衝刺倒數公告', 14, -90);

    // 倒數大數字
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 54px "Fredoka", "Noto Sans TC", sans-serif';
    ctx.fillText(`倒數 ${daysLeft} 天`, 0, -18);

    // 考試日期與鼓勵語
    ctx.fillStyle = '#7C2D12';
    ctx.font = '800 22px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText(`目標日期：${examDateText}`, 0, 38);

    ctx.fillStyle = '#FFF1F2';
    ctx.beginPath();
    ctx.roundRect(-185, 62, 370, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#9F1239';
    ctx.font = '900 20px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText('每日複習 15 分鐘・五科穩拿高分！', 0, 84);
  });

  // 3. 右上公告：【今日冒險任務清單】
  drawPaper(752, 188, 436, 272, 0.02, '#F4FBFF', '#3B82F6', () => {
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.roundRect(-202, -120, 404, 54, 10);
    ctx.fill();
    drawNoticeIcon('clipboard', -152, -93, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('今日必做冒險任務', 14, -93);

    const items: Array<{ icon: 'check' | 'star'; label: string }> = [
      { icon: 'check', label: '完成 1 個主線單元挑戰' },
      { icon: 'check', label: '複習錯題本掌握 3 題' },
      { icon: 'star', label: '領取每日金幣與星星獎勵' },
    ];
    ctx.textAlign = 'left';
    items.forEach((item, idx) => {
      const y = -36 + idx * 52;
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.roundRect(-190, y - 20, 380, 40, 8);
      ctx.fill();
      drawNoticeIcon(item.icon, -162, y, 11);
      ctx.fillStyle = '#1E3A8A';
      ctx.font = '900 22px "Noto Sans TC", "PingFang TC", sans-serif';
      ctx.fillText(item.label, -140, y + 1);
    });
  });

  // 4. 左下公告：【新頭銜與限定造型情報】
  drawPaper(275, 472, 440, 224, 0.018, '#FBF5FF', '#9333EA', () => {
    ctx.fillStyle = '#7E22CE';
    ctx.beginPath();
    ctx.roundRect(-204, -96, 408, 48, 10);
    ctx.fill();
    drawNoticeIcon('trophy', -170, -72, 12);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 25px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('榮耀殿堂・全新改版情報', 12, -72);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#4C1D95';
    ctx.font = '900 23px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText('✦ 28 款炫光雕花頭銜正式上線！', -188, -16);
    ctx.fillText('✦ 神龍／人魚／蒸汽／伯爵 4 套新裝', -188, 28);

    ctx.fillStyle = '#F3E8FF';
    ctx.beginPath();
    ctx.roundRect(-192, 52, 384, 38, 9);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B21A8';
    ctx.font = '800 19px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText('快去「成就館」與「背包試衣間」看看吧！', 0, 71);
  });

  // 5. 右下便利貼：【學霸小叮嚀】
  drawPaper(760, 470, 410, 218, -0.03, '#FEF9C3', '#EAB308', () => {
    // 頂端粉紅裝飾紙膠帶
    ctx.fillStyle = 'rgba(251, 113, 133, 0.78)';
    ctx.fillRect(-58, -122, 116, 26);

    drawNoticeIcon('bulb', -126, -68, 12);
    ctx.fillStyle = '#854D0E';
    ctx.font = '900 26px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('學霸考前小叮嚀', 12, -68);

    ctx.fillStyle = '#713F12';
    ctx.font = '800 22px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText('答錯別氣餒！點開「錯題本」', 0, -14);
    ctx.fillText('再練習一次就能把弱點變強項', -12, 24);
    drawNoticeIcon('sparkle', 152, 24, 11);

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.roundRect(-165, 52, 330, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#A16207';
    ctx.font = '900 20px "Noto Sans TC", "PingFang TC", sans-serif';
    ctx.fillText('點擊布告欄或按 E 查看任務', 0, 71);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 精緻 3D 任務與考前公告布告欄（含瓦片屋簷、雙發光燈籠、軟木塞公告海報與小花槽） */
export const LobbyNoticeBoard3D: React.FC<LobbyNoticeBoard3DProps> = ({
  position,
  rotation = [0, 0.6, 0],
  isNearby,
  examDate,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const leftLanternRef = useRef<THREE.Group>(null);
  const rightLanternRef = useRef<THREE.Group>(null);

  const daysLeft = computeDaysUntilExam(examDate);
  const examDateText = examDate || '2027-01-15';

  const boardTexture = useMemo(
    () => createNoticeBoardTexture(daysLeft, examDateText),
    [daysLeft, examDateText]
  );

  useEffect(() => {
    return () => {
      boardTexture.dispose();
    };
  }, [boardTexture]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'pointer' : 'auto';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered]);

  // 屋簷兩側暖光小燈籠輕輕微風擺動
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (leftLanternRef.current) {
      leftLanternRef.current.rotation.z = Math.sin(t * 1.9) * 0.08;
    }
    if (rightLanternRef.current) {
      rightLanternRef.current.rotation.z = Math.sin(t * 1.9 + 1.2) * 0.08;
    }
  });

  const glowIntensity = isNearby || hovered ? 1.15 : 0.65;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* 雙側堅固石磚底座與厚實木立柱 */}
      {([-1.05, 1.05] as const).map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          {/* 石座 */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.24, 0.28, 12]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
          </mesh>
          {/* 主木柱 */}
          <mesh position={[0, 1.25, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.125, 2.25, 12]} />
            <meshStandardMaterial color="#7C4A22" roughness={0.68} />
          </mesh>
          {/* 金銅柱環裝飾 */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.132, 0.132, 0.08, 12]} />
            <meshStandardMaterial color="#D99B38" metalness={0.5} roughness={0.35} />
          </mesh>
          {/* 上方斜撐木架 */}
          <mesh position={[x > 0 ? -0.18 : 0.18, 2.02, 0]} rotation={[0, 0, x > 0 ? -0.75 : 0.75]} castShadow>
            <boxGeometry args={[0.38, 0.08, 0.08]} />
            <meshStandardMaterial color="#6D3F1B" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* 主木框背板與四邊厚實立體木邊框 */}
      <mesh position={[0, 1.38, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[2.32, 1.46, 0.14]} />
        <meshStandardMaterial color="#8F5528" roughness={0.65} />
      </mesh>
      {/* 外框亮木色裝飾條（上下左右） */}
      <mesh position={[0, 2.1, 0.04]} castShadow>
        <boxGeometry args={[2.44, 0.13, 0.14]} />
        <meshStandardMaterial color="#A96832" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.66, 0.04]} castShadow>
        <boxGeometry args={[2.44, 0.13, 0.14]} />
        <meshStandardMaterial color="#A96832" roughness={0.58} />
      </mesh>
      <mesh position={[-1.16, 1.38, 0.04]} castShadow>
        <boxGeometry args={[0.13, 1.48, 0.14]} />
        <meshStandardMaterial color="#A96832" roughness={0.58} />
      </mesh>
      <mesh position={[1.16, 1.38, 0.04]} castShadow>
        <boxGeometry args={[0.13, 1.48, 0.14]} />
        <meshStandardMaterial color="#A96832" roughness={0.58} />
      </mesh>

      {/* 四角金銅鉚釘 */}
      {[
        [-1.14, 2.08],
        [1.14, 2.08],
        [-1.14, 0.68],
        [1.14, 0.68],
      ].map(([x, y], idx) => (
        <mesh key={idx} position={[x, y, 0.12]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#F5B841" metalness={0.65} roughness={0.28} />
        </mesh>
      ))}

      {/* 正面高解析度軟木塞與豐富公告海報貼圖 */}
      <mesh position={[0, 1.38, 0.062]}>
        <planeGeometry args={[2.12, 1.3]} />
        <meshStandardMaterial map={boardTexture} roughness={0.78} />
      </mesh>

      {/* 對應四張海報頂端的 3D 立體彩色圖釘 */}
      {[
        { pos: [-0.52, 1.9, 0.08] as [number, number, number], color: '#EF4444' },
        { pos: [0.5, 1.9, 0.08] as [number, number, number], color: '#3B82F6' },
        { pos: [-0.48, 1.24, 0.08] as [number, number, number], color: '#F59E0B' },
        { pos: [0.54, 1.22, 0.08] as [number, number, number], color: '#EC4899' },
      ].map((pin, idx) => (
        <mesh key={idx} position={pin.pos} castShadow>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color={pin.color} roughness={0.28} metalness={0.2} />
        </mesh>
      ))}

      {/* 童話紅陶人字形小木屋頂 */}
      <group position={[0, 2.38, 0]}>
        {/* 前屋簷斜板 */}
        <mesh position={[0, 0.08, 0.34]} rotation={[0.46, 0, 0]} castShadow>
          <boxGeometry args={[2.76, 0.1, 0.88]} />
          <meshStandardMaterial color="#D85B3F" roughness={0.62} />
        </mesh>
        {/* 後屋簷斜板 */}
        <mesh position={[0, 0.08, -0.34]} rotation={[-0.46, 0, 0]} castShadow>
          <boxGeometry args={[2.76, 0.1, 0.88]} />
          <meshStandardMaterial color="#C64D33" roughness={0.65} />
        </mesh>
        {/* 奶油金屋脊橫樑 */}
        <mesh position={[0, 0.29, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 2.86, 12]} />
          <meshStandardMaterial color="#F3C776" roughness={0.45} />
        </mesh>
        {/* 屋脊中央小金星飾品 */}
        <mesh position={[0, 0.42, 0]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#FFE169" emissive="#F59E0B" emissiveIntensity={0.5} roughness={0.2} />
        </mesh>
      </group>

      {/* 左右屋簷懸掛暖光小燈籠 */}
      {[
        { ref: leftLanternRef, x: -1.26 },
        { ref: rightLanternRef, x: 1.26 },
      ].map((lantern, idx) => (
        <group key={idx} ref={lantern.ref} position={[lantern.x, 2.24, 0.45]}>
          <mesh position={[0, -0.07, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.14, 6]} />
            <meshStandardMaterial color="#5C3317" />
          </mesh>
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.09, 0.2, 10]} />
            <meshStandardMaterial
              color="#FFF3B0"
              emissive="#FFB703"
              emissiveIntensity={glowIntensity}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <coneGeometry args={[0.14, 0.07, 10]} />
            <meshStandardMaterial color="#7C4A22" />
          </mesh>
          <mesh position={[0, -0.31, 0]}>
            <cylinderGeometry args={[0.095, 0.08, 0.04, 10]} />
            <meshStandardMaterial color="#7C4A22" />
          </mesh>
        </group>
      ))}

      {/* 底部可愛木頭花槽與小花草 */}
      <group position={[0, 0.2, 0.28]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.24, 0.34]} />
          <meshStandardMaterial color="#9C602D" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[1.42, 0.06, 0.26]} />
          <meshStandardMaterial color="#4D7C0F" roughness={0.85} />
        </mesh>
        {[-0.5, -0.18, 0.18, 0.5].map((fx, idx) => (
          <group key={idx} position={[fx, 0.2, idx % 2 === 0 ? 0.03 : -0.03]}>
            <mesh>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#FB7185' : '#FBBF24'} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.04, 0.05]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color="#FFFBEB" />
            </mesh>
          </group>
        ))}
      </group>

      {/* 上方懸浮木牌標題（保留熟悉的大廳視覺風格） */}
      <FloatingWoodenSign3D
        position={[0, 3.25, 0]}
        scale={0.96}
        title="任務與考前公告"
        badgeEmoji="📜"
        isNearby={isNearby}
        variant="cream"
        onClick={onClick}
      />
    </group>
  );
};
