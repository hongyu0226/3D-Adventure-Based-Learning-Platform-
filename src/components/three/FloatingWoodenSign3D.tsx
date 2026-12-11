import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SubjectId } from '../../types/learniverse';

interface FloatingWoodenSign3DProps {
  title: string;
  subtitle?: string;
  subjectId?: SubjectId;
  badgeEmoji?: string;
  hasWeakness?: boolean;
  isNearby?: boolean;
  variant?: 'wood' | 'sky' | 'cream' | 'parkour';
  position: [number, number, number];
  scale?: number;
  onClick?: () => void;
}

const SUBJECT_SIGN_THEMES: Record<
  SubjectId,
  { top: string; mid: string; bot: string; border: string; rim: string; pillBg: string; outline: string }
> = {
  chinese: {
    top: '#FF8AA8',
    mid: '#DF4E76',
    bot: '#A8264E',
    border: '#FFE8A3',
    rim: '#A8264E',
    pillBg: 'rgba(105, 16, 44, 0.52)',
    outline: '#6B1230',
  },
  english: {
    top: '#60B8FF',
    mid: '#2E7CE6',
    bot: '#1B4EA8',
    border: '#FFE8A3',
    rim: '#1B4EA8',
    pillBg: 'rgba(15, 42, 102, 0.52)',
    outline: '#122E6E',
  },
  math: {
    top: '#FFD452',
    mid: '#F09A1F',
    bot: '#B85D09',
    border: '#FFF6CC',
    rim: '#B85D09',
    pillBg: 'rgba(108, 48, 4, 0.52)',
    outline: '#692F04',
  },
  social: {
    top: '#5CE094',
    mid: '#27A86A',
    bot: '#157249',
    border: '#FFE8A3',
    rim: '#157249',
    pillBg: 'rgba(10, 66, 40, 0.52)',
    outline: '#0B4A2C',
  },
  science: {
    top: '#B18CFF',
    mid: '#764CE0',
    bot: '#4B28A8',
    border: '#D8F5FF',
    rim: '#4B28A8',
    pillBg: 'rgba(42, 18, 102, 0.55)',
    outline: '#2E1470',
  },
};

// 建立與圓角看板輪廓完全吻合的 3D 圓角擠出背板幾何體
function createRoundedBoardGeometry(width: number, height: number, radius: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

// 在 1024×384 高解析度 Canvas 上手繪五科立體專屬徽章（帶立體底座光盤與精緻細節）
function drawSubjectIconOnCanvas(ctx: CanvasRenderingContext2D, subjectId: SubjectId, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // 圓形琉璃寶石徽章底座
  const badgeGrad = ctx.createRadialGradient(-20, -24, 8, 0, 0, 92);
  badgeGrad.addColorStop(0, '#FFFFFF');
  badgeGrad.addColorStop(0.62, '#FFF5DC');
  badgeGrad.addColorStop(1, '#F5D28B');
  ctx.fillStyle = badgeGrad;
  ctx.strokeStyle = '#FFFDF5';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(138, 86, 22, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();

  if (subjectId === 'chinese') {
    // 國語：金邊展開古典書卷＋朱紅印章
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = '#7A2038';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-50, -32);
    ctx.quadraticCurveTo(-24, -42, 0, -26);
    ctx.quadraticCurveTo(24, -42, 50, -32);
    ctx.lineTo(50, 34);
    ctx.quadraticCurveTo(24, 24, 0, 40);
    ctx.quadraticCurveTo(-24, 24, -50, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 40);
    ctx.stroke();

    ctx.strokeStyle = '#DF4E76';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [-12, 6, 20].forEach((y, i) => {
      ctx.beginPath();
      ctx.moveTo(-36, y);
      ctx.lineTo(i === 2 ? -18 : -12, y);
      ctx.moveTo(12, y);
      ctx.lineTo(i === 2 ? 30 : 36, y);
      ctx.stroke();
    });
    // 右下小紅印章
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.roundRect(22, 16, 18, 18, 4);
    ctx.fill();
  } else if (subjectId === 'english') {
    // 英文：星光立體 ABC 藍鑽卡片＋閃亮金星
    const cardGrad = ctx.createLinearGradient(0, -36, 0, 36);
    cardGrad.addColorStop(0, '#60B8FF');
    cardGrad.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = '#14337A';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-54, -34, 108, 72, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px "Fredoka", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ABC', 0, 4);

    // 右上金星
    ctx.fillStyle = '#FFE066';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(46, -30, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (subjectId === 'math') {
    // 數學：四色寶石運算立體方塊
    const tiles = [
      { x: -48, y: -46, bg: '#FF6B6B', sym: '＋', fg: '#FFF' },
      { x: 6, y: -46, bg: '#FFD43B', sym: '－', fg: '#6B3D04' },
      { x: -48, y: 8, bg: '#4ADE80', sym: '×', fg: '#FFF' },
      { x: 6, y: 8, bg: '#38BDF8', sym: '÷', fg: '#FFF' },
    ];
    tiles.forEach((t) => {
      ctx.fillStyle = t.bg;
      ctx.strokeStyle = '#5E350B';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, 42, 42, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = t.fg;
      ctx.font = '900 30px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.sym, t.x + 21, t.y + 22);
    });
  } else if (subjectId === 'social') {
    // 社會：蔚藍立體地球儀＋黃金經緯環
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 54, -Math.PI * 0.65, Math.PI * 0.65);
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0F4C75';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(-15, -8, 17, 13, 0.35, 0, Math.PI * 2);
    ctx.ellipse(18, 12, 15, 17, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(42, 0);
    ctx.stroke();
  } else if (subjectId === 'science') {
    // 自然：發光青藍實驗燒瓶＋氣泡＋星芒
    ctx.fillStyle = '#EFFAFF';
    ctx.strokeStyle = '#3B1E8C';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-16, -48);
    ctx.lineTo(16, -48);
    ctx.lineTo(16, -16);
    ctx.lineTo(46, 38);
    ctx.quadraticCurveTo(50, 48, 36, 48);
    ctx.lineTo(-36, 48);
    ctx.quadraticCurveTo(-50, 48, -46, 38);
    ctx.lineTo(-16, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.lineTo(26, 12);
    ctx.lineTo(39, 38);
    ctx.lineTo(-39, 38);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-10, 26, 6, 0, Math.PI * 2);
    ctx.arc(12, 32, 4.5, 0, Math.PI * 2);
    ctx.arc(4, -2, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// 原生 3D 高畫質圓角雕花招牌元件（1024×384 超清晰貼圖，節能模式下文字依然銳利不糊）
export const FloatingWoodenSign3D: React.FC<FloatingWoodenSign3DProps> = ({
  title,
  subtitle,
  subjectId,
  badgeEmoji,
  hasWeakness = false,
  isNearby = false,
  variant = 'wood',
  position,
  scale = 1,
  onClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const tmpWorldPos = useMemo(() => new THREE.Vector3(), []);
  const [hovered, setHovered] = useState(false);

  const roundedBackGeo = useMemo(() => createRoundedBoardGeometry(2.06, 0.78, 0.135, 0.065), []);

  useEffect(() => {
    return () => {
      roundedBackGeo.dispose();
    };
  }, [roundedBackGeo]);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const subTheme = subjectId ? SUBJECT_SIGN_THEMES[subjectId] : null;
    const grad = ctx.createLinearGradient(0, 10, 0, 374);
    let borderColor = '#FFE4A6';
    let titleColor = '#FFFFFF';
    let titleOutline = '#6B360C';
    let subColor = '#FFF8E0';
    let pillBg = 'rgba(74, 34, 6, 0.36)';

    if (subTheme) {
      grad.addColorStop(0, subTheme.top);
      grad.addColorStop(0.55, subTheme.mid);
      grad.addColorStop(1, subTheme.bot);
      borderColor = subTheme.border;
      titleOutline = subTheme.outline;
      pillBg = subTheme.pillBg;
    } else if (variant === 'sky') {
      grad.addColorStop(0, '#E8FAFF');
      grad.addColorStop(1, '#84DCFF');
      borderColor = '#FFFFFF';
      titleColor = '#114463';
      titleOutline = '#FFFFFF';
      subColor = '#175A80';
      pillBg = 'rgba(255, 255, 255, 0.55)';
    } else if (variant === 'cream') {
      grad.addColorStop(0, '#FFFDF5');
      grad.addColorStop(1, '#F8D89E');
      borderColor = '#D69A42';
      titleColor = '#4B2C08';
      titleOutline = '#FFFFFF';
      subColor = '#754C16';
      pillBg = 'rgba(255, 255, 255, 0.55)';
    } else if (variant === 'parkour') {
      grad.addColorStop(0, '#FFE97A');
      grad.addColorStop(1, '#FFAC24');
      borderColor = '#FFFFFF';
      titleColor = '#4A2805';
      titleOutline = '#FFF6C9';
      subColor = '#5E3405';
      pillBg = 'rgba(255, 255, 255, 0.45)';
    } else {
      grad.addColorStop(0, '#D99652');
      grad.addColorStop(0.55, '#BA7434');
      grad.addColorStop(1, '#985721');
    }

    // 滿版圓角雕花主看板
    ctx.fillStyle = grad;
    ctx.strokeStyle = isNearby ? '#FFE94D' : borderColor;
    ctx.lineWidth = isNearby ? 22 : 16;
    ctx.beginPath();
    ctx.roundRect(12, 12, 1000, 360, 68);
    ctx.fill();
    ctx.stroke();

    // 頂部柔光玻璃高光帶
    const gloss = ctx.createLinearGradient(0, 18, 0, 150);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.roundRect(26, 22, 972, 130, 56);
    ctx.fill();

    // 內部雙層雕花細框
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(32, 32, 960, 320, 52);
    ctx.stroke();

    // 四角金色星銅鉚釘裝飾
    [
      [58, 58],
      [966, 58],
      [58, 326],
      [966, 326],
    ].forEach(([rx, ry]) => {
      ctx.fillStyle = '#FFF4B8';
      ctx.strokeStyle = 'rgba(120, 62, 10, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 左側手繪專屬徽章區
    let textStartX = 512;
    let alignCenter = true;
    if (subjectId) {
      drawSubjectIconOnCanvas(ctx, subjectId, 168, 192);
      textStartX = 294;
      alignCenter = false;
    } else if (badgeEmoji) {
      ctx.save();
      ctx.translate(154, 192);
      if (badgeEmoji === '🏝️') {
        ctx.fillStyle = '#FDE68A';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 34, 52, 22, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, 24);
        ctx.quadraticCurveTo(4, -10, 16, -32);
        ctx.stroke();
        ctx.fillStyle = '#4ADE80';
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 5;
        [
          [-24, -22, -0.5],
          [40, -18, 0.55],
          [14, -48, -0.15],
        ].forEach(([lx, ly, rot]) => {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      } else if (badgeEmoji === '📜') {
        ctx.fillStyle = '#FFF7DF';
        ctx.strokeStyle = '#854D0E';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(-36, -40, 72, 80, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.roundRect(-46, -50, 92, 18, 8);
        ctx.roundRect(-46, 32, 92, 18, 8);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        [-16, 4, 20].forEach((y, idx) => {
          ctx.beginPath();
          ctx.moveTo(-22, y);
          ctx.lineTo(idx === 2 ? 10 : 22, y);
          ctx.stroke();
        });
      } else if (badgeEmoji === '👑') {
        // 手繪向量金色皇冠＋寶石
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-48, 30);
        ctx.lineTo(-56, -24);
        ctx.lineTo(-22, 2);
        ctx.lineTo(0, -40);
        ctx.lineTo(22, 2);
        ctx.lineTo(56, -24);
        ctx.lineTo(48, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.arc(0, 12, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(-28, 14, 7, 0, Math.PI * 2);
        ctx.arc(28, 14, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (badgeEmoji === '⚔️') {
        // 手繪向量交叉勇者雙劍
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.fillStyle = '#E0F2FE';
          ctx.strokeStyle = '#1E3A8A';
          ctx.lineWidth = 6;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-36, -42);
          ctx.lineTo(-18, -36);
          ctx.lineTo(30, 14);
          ctx.lineTo(14, 30);
          ctx.lineTo(-34, -20);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(6, 36);
          ctx.lineTo(36, 6);
          ctx.stroke();
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(22, 22);
          ctx.lineTo(40, 40);
          ctx.stroke();
          ctx.restore();
        });
      } else if (badgeEmoji === '🔒') {
        // 手繪向量金色鎖頭
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, -18, 24, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(-38, -12, 76, 56, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400E';
        ctx.beginPath();
        ctx.arc(0, 12, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-4, 16, 8, 16);
      } else if (badgeEmoji === '✅') {
        // 手繪向量翠綠打勾徽章
        ctx.fillStyle = '#4ADE80';
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, 2);
        ctx.lineTo(-6, 18);
        ctx.lineTo(24, -16);
        ctx.stroke();
      } else if (badgeEmoji === '🔍') {
        // 手繪向量偵探放大鏡
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(18, 18);
        ctx.lineTo(44, 44);
        ctx.stroke();
        ctx.fillStyle = '#BAE6FD';
        ctx.strokeStyle = '#1E3A8A';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(-8, -8, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-8, -8, 22, Math.PI * 1.1, Math.PI * 1.55);
        ctx.stroke();
      } else if (badgeEmoji === '🗝️') {
        // 手繪向量黃金鑰匙
        ctx.strokeStyle = '#92400E';
        ctx.fillStyle = '#FACC15';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(-24, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(-24, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.roundRect(-2, -9, 54, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(22, 9, 10, 16);
        ctx.fillRect(38, 9, 10, 14);
      } else if (badgeEmoji === '⚡') {
        // 手繪向量星光閃電
        ctx.fillStyle = '#FDE047';
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(8, -50);
        ctx.lineTo(-34, 6);
        ctx.lineTo(-2, 6);
        ctx.lineTo(-14, 50);
        ctx.lineTo(36, -8);
        ctx.lineTo(4, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (badgeEmoji === '🃏') {
        // 手繪向量策略星卡
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = '#4C1D95';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(-34, -44, 68, 88, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#A78BFA';
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 24);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.fill();
      } else if (badgeEmoji === '🔬') {
        // 手繪向量自然實驗燒瓶
        ctx.fillStyle = '#E0F2FE';
        ctx.strokeStyle = '#0E7490';
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, -44);
        ctx.lineTo(14, -44);
        ctx.lineTo(14, -14);
        ctx.lineTo(42, 34);
        ctx.quadraticCurveTo(46, 44, 34, 44);
        ctx.lineTo(-34, 44);
        ctx.quadraticCurveTo(-46, 44, -42, 34);
        ctx.lineTo(-14, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.moveTo(-26, 16);
        ctx.lineTo(26, 16);
        ctx.lineTo(36, 36);
        ctx.lineTo(-36, 36);
        ctx.closePath();
        ctx.fill();
      } else {
        // 預設向量金星徽章（避免回退繪製系統 emoji）
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = (i * Math.PI) / 5 - Math.PI / 2;
          const r = i % 2 === 0 ? 44 : 20;
          const px = Math.cos(rad) * r;
          const py = Math.sin(rad) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      textStartX = 258;
      alignCenter = false;
    }

    // 主標題文字（高對比立體描邊）
    ctx.textAlign = alignCenter ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    const titleY = subtitle ? 138 : 194;
    const fontSize = title.length <= 3 ? 132 : title.length <= 4 ? 118 : title.length <= 6 ? 96 : 76;
    ctx.font = `900 ${fontSize}px "Zen Maru Gothic", "Noto Sans TC", "PingFang TC", sans-serif`;
    ctx.lineWidth = 18;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = titleOutline;
    ctx.strokeText(title, textStartX, titleY);
    ctx.fillStyle = titleColor;
    ctx.fillText(title, textStartX, titleY);

    // 副標題進度膠囊
    if (subtitle) {
      ctx.font = '900 50px "Zen Maru Gothic", "Noto Sans TC", "PingFang TC", sans-serif';
      const subWidth = ctx.measureText(subtitle).width;
      const pillW = Math.min(620, subWidth + 64);
      const pillX = alignCenter ? textStartX - pillW / 2 : textStartX - 10;
      ctx.fillStyle = pillBg;
      ctx.beginPath();
      ctx.roundRect(pillX, 232, pillW, 76, 38);
      ctx.fill();

      ctx.fillStyle = subColor;
      ctx.fillText(subtitle, alignCenter ? textStartX : pillX + 32, 272);
    }

    // 右上角弱點提醒紅徽章
    if (hasWeakness) {
      ctx.fillStyle = '#FF4265';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(720, 44, 244, 72, 36);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 38px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('弱點複習', 842, 82);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [title, subtitle, subjectId, badgeEmoji, hasWeakness, isNearby, variant]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'pointer' : 'auto';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered]);

  // 輕柔懸浮並只繞水平方向朝向攝影機
  useFrame(({ camera, clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2.2 + position[0]) * 0.05;
    groupRef.current.getWorldPosition(tmpWorldPos);
    groupRef.current.lookAt(camera.position.x, tmpWorldPos.y, camera.position.z);
  });

  const hoverScale = hovered || isNearby ? 1.09 : 1;
  const backRimColor = subjectId
    ? SUBJECT_SIGN_THEMES[subjectId].rim
    : variant === 'sky'
      ? '#84DCFF'
      : variant === 'cream'
        ? '#E3B469'
        : variant === 'parkour'
          ? '#FFD55C'
          : '#9E5B24';

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale * hoverScale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh geometry={roundedBackGeo} position={[0, 0, -0.038]} castShadow>
        <meshStandardMaterial color={backRimColor} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[2.12, 0.8]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.2} />
      </mesh>
    </group>
  );
};
