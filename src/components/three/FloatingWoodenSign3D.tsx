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

// 建立與圓角看板輪廓完全吻合的 3D 圓角擠出背板幾何體（避免方形背板從圓角背後露餡）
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

// 在高畫質 Canvas 上繪製各科代表圖示（書本、ABC、數學運算符號、地球儀、實驗燒瓶）
function drawSubjectIconOnCanvas(ctx: CanvasRenderingContext2D, subjectId: SubjectId, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  if (subjectId === 'chinese') {
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = '#7A3E18';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.quadraticCurveTo(-18, -30, 0, -20);
    ctx.quadraticCurveTo(18, -30, 36, -24);
    ctx.lineTo(36, 24);
    ctx.quadraticCurveTo(18, 18, 0, 28);
    ctx.quadraticCurveTo(-18, 18, -36, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 28);
    ctx.stroke();

    ctx.strokeStyle = '#FF6B8B';
    ctx.lineWidth = 3.5;
    [-8, 4].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(-26, y);
      ctx.lineTo(-9, y);
      ctx.moveTo(9, y);
      ctx.lineTo(26, y);
      ctx.stroke();
    });
  } else if (subjectId === 'english') {
    ctx.fillStyle = '#4CA1FF';
    ctx.strokeStyle = '#184485';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-38, -25, 76, 50, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ABC', 0, 2);
  } else if (subjectId === 'math') {
    const tiles = [
      { x: -34, y: -32, bg: '#FF7059', sym: '＋', fg: '#FFF' },
      { x: 4, y: -32, bg: '#FFD23F', sym: '－', fg: '#6B3D04' },
      { x: -34, y: 4, bg: '#5AD17A', sym: '×', fg: '#FFF' },
      { x: 4, y: 4, bg: '#56A4FF', sym: '÷', fg: '#FFF' },
    ];
    tiles.forEach((t) => {
      ctx.fillStyle = t.bg;
      ctx.strokeStyle = '#5E3810';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, 30, 30, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = t.fg;
      ctx.font = '900 21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.sym, t.x + 15, t.y + 16);
    });
  } else if (subjectId === 'social') {
    ctx.fillStyle = '#4AA8FF';
    ctx.strokeStyle = '#195488';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6BE07B';
    ctx.beginPath();
    ctx.ellipse(-11, -4, 12, 9, 0.3, 0, Math.PI * 2);
    ctx.ellipse(13, 8, 10, 12, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (subjectId === 'science') {
    ctx.fillStyle = '#EAF6FF';
    ctx.strokeStyle = '#4B3294';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-11, -32);
    ctx.lineTo(11, -32);
    ctx.lineTo(11, -11);
    ctx.lineTo(31, 25);
    ctx.quadraticCurveTo(33, 32, 25, 32);
    ctx.lineTo(-25, 32);
    ctx.quadraticCurveTo(-33, 32, -31, 25);
    ctx.lineTo(-11, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5FD1FF';
    ctx.beginPath();
    ctx.moveTo(-17, 9);
    ctx.lineTo(17, 9);
    ctx.lineTo(25, 25);
    ctx.lineTo(-25, 25);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// 原生 3D 滿版圓角立體木牌／招牌元件（全面填滿圓角輪廓，不露出多餘方形底圖）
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

  // 圓角幾何背板，略微內縮於滿版圓角貼圖之內，確保從正面與側面皆俐落貼合
  const roundedBackGeo = useMemo(() => createRoundedBoardGeometry(2.02, 0.74, 0.125, 0.06), []);

  useEffect(() => {
    return () => {
      roundedBackGeo.dispose();
    };
  }, [roundedBackGeo]);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 240;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 6, 0, 234);
    let borderColor = '#FFE4A6';
    let titleColor = '#FFFFFF';
    let titleOutline = '#6B360C';
    let subColor = '#FFF5D6';

    if (variant === 'sky') {
      grad.addColorStop(0, '#E8FAFF');
      grad.addColorStop(1, '#96E2FF');
      borderColor = '#FFFFFF';
      titleColor = '#114463';
      titleOutline = '#FFFFFF';
      subColor = '#175A80';
    } else if (variant === 'cream') {
      grad.addColorStop(0, '#FFFDF5');
      grad.addColorStop(1, '#F9DEB0');
      borderColor = '#D6A45C';
      titleColor = '#4B2C08';
      titleOutline = '#FFFFFF';
      subColor = '#754C16';
    } else if (variant === 'parkour') {
      grad.addColorStop(0, '#FFE97A');
      grad.addColorStop(1, '#FFAC24');
      borderColor = '#FFFFFF';
      titleColor = '#4A2805';
      titleOutline = '#FFF6C9';
      subColor = '#5E3405';
    } else {
      grad.addColorStop(0, '#D99652');
      grad.addColorStop(0.55, '#BA7434');
      grad.addColorStop(1, '#985721');
    }

    // 滿版填滿圓角卡片（邊緣貼齊畫布，完全無多餘方形底圖）
    ctx.fillStyle = grad;
    ctx.strokeStyle = isNearby ? '#FFE94D' : borderColor;
    ctx.lineWidth = isNearby ? 16 : 12;
    ctx.beginPath();
    ctx.roundRect(6, 6, 628, 228, 42);
    ctx.fill();
    ctx.stroke();

    // 內部細緻亮邊裝飾框
    ctx.strokeStyle = 'rgba(255, 248, 225, 0.34)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(20, 20, 600, 200, 30);
    ctx.stroke();

    // 左側圖示區
    let textStartX = 320;
    let alignCenter = true;
    if (subjectId) {
      drawSubjectIconOnCanvas(ctx, subjectId, 112, 120);
      textStartX = 186;
      alignCenter = false;
    } else if (badgeEmoji) {
      ctx.font = '76px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeEmoji, 96, 122);
      textStartX = 162;
      alignCenter = false;
    }

    // 主標題文字
    ctx.textAlign = alignCenter ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    const titleY = subtitle ? 92 : 120;
    const fontSize = title.length <= 3 ? 82 : title.length <= 6 ? 60 : 46;
    ctx.font = `900 ${fontSize}px "Zen Maru Gothic", "Noto Sans TC", "PingFang TC", sans-serif`;
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = titleOutline;
    ctx.strokeText(title, textStartX, titleY);
    ctx.fillStyle = titleColor;
    ctx.fillText(title, textStartX, titleY);

    // 副標題進度字樣
    if (subtitle) {
      ctx.font = '800 36px "Zen Maru Gothic", "Noto Sans TC", "PingFang TC", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(subtitle, textStartX, 168);
    }

    // 右上角弱點提醒紅徽章
    if (hasWeakness) {
      ctx.fillStyle = '#FF4B68';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(452, 26, 154, 46, 23);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('弱點複習', 529, 50);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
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
  const backRimColor =
    variant === 'sky' ? '#B9ECFF' : variant === 'cream' ? '#E9C98E' : variant === 'parkour' ? '#FFD55C' : '#9E5B24';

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
      {/* 圓角立體背板，貼合看板圓角輪廓無方形底邊外露 */}
      <mesh geometry={roundedBackGeo} position={[0, 0, -0.036]} castShadow>
        <meshStandardMaterial color={backRimColor} roughness={0.55} />
      </mesh>
      {/* 正面滿版高解析度看板貼圖 */}
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[2.08, 0.78]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.2} />
      </mesh>
    </group>
  );
};
