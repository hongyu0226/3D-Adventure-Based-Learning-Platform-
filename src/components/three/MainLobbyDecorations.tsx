import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { EggyBouncePad } from './EggyDecorProps3D';
import {
  BookAcademyBuilding3D,
  CandyAirship3D,
  ClocktowerBuilding3D,
  CrystalGardenLamp3D,
  FairyOakTree3D,
  GrandStarCastle3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

/** 建立高解析度歐風星辰羅盤拼花大理石地磚貼圖 */
function createPlazaMosaicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  // 暖奶油大理石漸層基底
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 510);
  bg.addColorStop(0, '#FFFBF0');
  bg.addColorStop(0.52, '#F8EAD0');
  bg.addColorStop(0.84, '#EBD6B6');
  bg.addColorStop(1, '#9EB5EE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // 同心圓石磚環與接縫
  const ringRadii = [110, 195, 295, 395, 445, 495];
  ringRadii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 4 ? '#8EA4E2' : 'rgba(184, 146, 94, 0.36)';
    ctx.lineWidth = idx === 4 ? 14 : 4;
    ctx.stroke();
  });

  // 放射狀 16 等分歐風石磚線與星塵鑲嵌點
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 110, cy + Math.sin(angle) * 110);
    ctx.lineTo(cx + Math.cos(angle) * 442, cy + Math.sin(angle) * 442);
    ctx.strokeStyle = 'rgba(184, 146, 94, 0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 淡紫／晴藍幾何菱形鑲嵌磚
    const midAngle = angle + Math.PI / 16;
    const dx = cx + Math.cos(midAngle) * 345;
    const dy = cy + Math.sin(midAngle) * 345;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(midAngle);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(165, 180, 252, 0.55)' : 'rgba(253, 224, 71, 0.52)';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(0, 11);
    ctx.lineTo(-18, 0);
    ctx.lineTo(0, -11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 外環淡藍紫星紋圓點帶
  ctx.beginPath();
  ctx.arc(cx, cy, 470, 0, Math.PI * 2);
  ctx.strokeStyle = '#B7C8F5';
  ctx.lineWidth = 44;
  ctx.stroke();

  for (let i = 0; i < 32; i++) {
    const angle = (i / 32) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#FFF7D6' : '#7DD3FC';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * 470, cy + Math.sin(angle) * 470, i % 2 === 0 ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 中央金色羅盤星陣外框
  ctx.beginPath();
  ctx.arc(cx, cy, 192, 0, Math.PI * 2);
  ctx.strokeStyle = '#F5C451';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 中央八芒星羅盤紋飾
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? '#F9C74F' : '#93C5FD';
    ctx.beginPath();
    ctx.moveTo(0, -162);
    ctx.lineTo(20, -40);
    ctx.lineTo(0, -24);
    ctx.lineTo(-20, -40);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 中央寶石核心圓
  ctx.fillStyle = '#FFF7DC';
  ctx.strokeStyle = '#EAB308';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 緩慢上下漂浮的夢幻彩色熱氣球 */
const FloatingHotAirBalloon3D: React.FC<{
  position: [number, number, number];
  mainColor: string;
  stripeColor: string;
  scale?: number;
  phase?: number;
}> = ({ position, mainColor, stripeColor, scale = 1, phase = 0 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = position[1] + Math.sin(t * 0.75 + phase) * 0.55;
    ref.current.rotation.y = Math.sin(t * 0.35 + phase) * 0.2;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* 氣球主體 */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <sphereGeometry args={[1.18, 18, 16]} />
        <meshStandardMaterial color={mainColor} roughness={0.45} />
      </mesh>
      {/* 橫向撞色裝飾環 */}
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.17, 0.12, 10, 24]} />
        <meshStandardMaterial color={stripeColor} roughness={0.4} />
      </mesh>
      {/* 氣球下緣收口 */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.42, 0.26, 0.45, 14]} />
        <meshStandardMaterial color={stripeColor} roughness={0.45} />
      </mesh>
      {/* 吊繩與藤編吊籃 */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.26, 0.38, 10]} />
        <meshStandardMaterial color="#B46E32" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color="#FFF3B0" emissive="#FFB703" emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
};

// 地面大廳廣場：高解析度歐風星辰拼花大理石地磚＋發光魔導外環＋青綠浮空花海草坡
export const PlazaFloorMesh: React.FC = () => {
  const mosaicTexture = useMemo(() => createPlazaMosaicTexture(), []);

  useEffect(() => {
    return () => {
      mosaicTexture.dispose();
    };
  }, [mosaicTexture]);

  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 2.35;
    const innerR = 1.02;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  return (
    <group>
      {/* 外圍青綠草原浮空大陸底盤（雙層層次草地與溫潤石岩底緣） */}
      <mesh position={[0, -0.46, 0]} receiveShadow>
        <cylinderGeometry args={[29, 23, 0.92, 48]} />
        <meshStandardMaterial color="#7CD478" roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[22.8, 14.5, 1.1, 36]} />
        <meshStandardMaterial color="#B68B60" roughness={0.92} />
      </mesh>

      {/* 廣場奶油白石階基座 */}
      <mesh position={[0, 0.01, 0.4]} receiveShadow>
        <cylinderGeometry args={[12.95, 13.45, 0.16, 48]} />
        <meshStandardMaterial color="#EAD7B7" roughness={0.74} />
      </mesh>

      {/* 歐風星辰羅盤拼花大理石廣場表面 */}
      <mesh position={[0, 0.095, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[12.82, 64]} />
        <meshStandardMaterial map={mosaicTexture} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* 柔和發光星辰魔導外環 */}
      <mesh position={[0, 0.102, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.6, 12.84, 64]} />
        <meshStandardMaterial color="#FFE599" emissive="#F59E0B" emissiveIntensity={0.35} roughness={0.3} />
      </mesh>

      {/* 前景中央大星星地磚徽章 */}
      <mesh geometry={starGeo} position={[0, 0.103, 4.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#FFD056" emissive="#F59E0B" emissiveIntensity={0.18} roughness={0.38} metalness={0.12} />
      </mesh>
    </group>
  );
};

// 背景夢幻知識學園主城堡群（星願大城堡、書本學院、天文望遠鏡圓頂與鐘樓）
export const FairytaleCastle: React.FC = () => {
  return (
    <group>
      <GrandStarCastle3D position={[0, 0, -19.5]} scale={1.08} />
      <BookAcademyBuilding3D position={[-15.2, 0, -10.5]} scale={0.88} rotationY={0.48} />
      <ObservatoryDomeBuilding3D position={[15.2, 0, -10.5]} scale={0.94} rotationY={-0.48} />
      <ClocktowerBuilding3D position={[-19.5, 0, -16.8]} scale={0.94} rotationY={0.35} />
    </group>
  );
};

// 天空瀑布浮空島嶼、暖陽星環、五色彩虹、彩色熱氣球與夢幻棉花糖雲海
export const SkyWorldBackdrop: React.FC<{ lowQuality?: boolean }> = ({ lowQuality }) => {
  return (
    <group>
      {/* 暖金童話太陽與柔光光暈 */}
      <group position={[18, 17, -34]}>
        <mesh>
          <sphereGeometry args={[2.6, 20, 20]} />
          <meshBasicMaterial color="#FFF6B8" />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.9, 20, 20]} />
          <meshBasicMaterial color="#FFE58F" transparent opacity={0.28} />
        </mesh>
      </group>

      {/* 左側與右側瀑布浮空小島 */}
      <WaterfallSkyIsland3D position={[-20.5, 7.2, -16.5]} scale={1.06} phase={0} withTower />
      <WaterfallSkyIsland3D position={[20.5, 6.8, -15.5]} scale={1.02} phase={2.1} withTower={false} />

      {/* 空中巡航星願飛空艇 */}
      <CandyAirship3D position={[13.8, 9.8, -14.5]} scale={0.9} />

      {/* 夢幻漂浮彩色熱氣球 */}
      {!lowQuality && (
        <>
          <FloatingHotAirBalloon3D position={[-15.5, 8.8, -12.5]} mainColor="#FF85A8" stripeColor="#FFE066" scale={0.92} phase={0} />
          <FloatingHotAirBalloon3D position={[16.8, 10.6, -11.5]} mainColor="#60A5FA" stripeColor="#FFF3B0" scale={0.82} phase={1.7} />
          <FloatingHotAirBalloon3D position={[-8.2, 12.2, -22.5]} mainColor="#C084FC" stripeColor="#67E8F9" scale={0.78} phase={3.1} />
        </>
      )}

      {/* 城堡後方的五色粉彩星願大彩虹 */}
      {!lowQuality && (
        <group position={[0, 3.0, -26.5]}>
          {[
            { r: 19.2, color: '#FF8FB3' },
            { r: 18.55, color: '#FFB870' },
            { r: 17.9, color: '#FFE57F' },
            { r: 17.25, color: '#8BE8A8' },
            { r: 16.6, color: '#7AD8FF' },
          ].map((arc, idx) => (
            <mesh key={idx}>
              <torusGeometry args={[arc.r, 0.34, 10, 56, Math.PI]} />
              <meshBasicMaterial color={arc.color} transparent opacity={0.44} />
            </mesh>
          ))}
        </group>
      )}

      {/* 飽滿柔和的棉花糖雲海群 */}
      {!lowQuality &&
        [
          [-18, 11.4, -25, 1.55],
          [-6.5, 13.8, -28, 1.35],
          [8.5, 12.8, -26, 1.65],
          [22, 10.4, -23, 1.4],
          [-24, 8.2, -18, 1.2],
          [24, 8.8, -19, 1.25],
        ].map(([x, y, z, s], idx) => (
          <group key={idx} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.65, 14, 14]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.94} />
            </mesh>
            <mesh position={[-1.45, -0.28, 0.1]}>
              <sphereGeometry args={[1.2, 12, 12]} />
              <meshBasicMaterial color="#FFFDF8" transparent opacity={0.92} />
            </mesh>
            <mesh position={[1.45, -0.22, -0.1]}>
              <sphereGeometry args={[1.25, 12, 12]} />
              <meshBasicMaterial color="#FFFDF8" transparent opacity={0.92} />
            </mesh>
            <mesh position={[0.35, 0.72, -0.15]}>
              <sphereGeometry args={[1.05, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
            </mesh>
          </group>
        ))}

      {/* 廣場上方輕舞的星塵精靈光點 */}
      {!lowQuality && (
        <Sparkles
          count={42}
          scale={[24, 9, 20]}
          position={[0, 4.5, -2]}
          size={3.2}
          speed={0.35}
          opacity={0.75}
          color="#FFF3B0"
        />
      )}
    </group>
  );
};

/** 童話鮮花藤蔓迎賓小拱門（綴有發光金星） */
const FlowerWelcomeArch3D: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {([-1.15, 1.15] as const).map((x, idx) => (
      <group key={idx} position={[x, 0, 0]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.4, 12]} />
          <meshStandardMaterial color="#F8F1E7" roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 2.3, 12]} />
          <meshStandardMaterial color="#FFF8EE" roughness={0.55} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 2.55, 0]} castShadow>
      <torusGeometry args={[1.15, 0.13, 10, 28, Math.PI]} />
      <meshStandardMaterial color="#67C96F" roughness={0.75} />
    </mesh>
    {/* 拱門上盛開的粉黃小花朵 */}
    {[0.2, 0.5, 0.8, 1.2, 1.57, 1.94, 2.34, 2.64, 2.94].map((ang, idx) => (
      <mesh key={idx} position={[Math.cos(ang) * 1.15, 2.55 + Math.sin(ang) * 1.15, 0.12]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color={idx % 3 === 0 ? '#FF85A8' : idx % 3 === 1 ? '#FFE066' : '#7DD3FC'} roughness={0.4} />
      </mesh>
    ))}
    {/* 拱頂中央發光小金星 */}
    <mesh position={[0, 3.82, 0]}>
      <octahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial color="#FFE66D" emissive="#F59E0B" emissiveIntensity={0.65} roughness={0.2} />
    </mesh>
  </group>
);

// 歐風雕花石柱欄杆、慶典彩旗、鮮花拱門、水晶路燈、櫻花綠樹與蛋仔彈床
export const PlazaDecorations: React.FC = () => {
  const lanterns: Array<[number, number, number]> = [
    [-9.2, 0, 1.0],
    [9.2, 0, 1.0],
    [-5.2, 0, -4.4],
    [5.2, 0, -4.4],
  ];

  const bushes: Array<{ pos: [number, number, number]; flowerColor: string }> = [
    { pos: [-10.2, 0, 2.2], flowerColor: '#FF82A9' },
    { pos: [-7.6, 0, 0.4], flowerColor: '#FFD859' },
    { pos: [10.2, 0, 2.2], flowerColor: '#FF82A9' },
    { pos: [7.6, 0, 0.4], flowerColor: '#75C3FF' },
    { pos: [-5.6, 0, -5.2], flowerColor: '#FF91B8' },
    { pos: [5.6, 0, -5.2], flowerColor: '#FFE066' },
    { pos: [-8.4, 0, -6.2], flowerColor: '#C084FC' },
    { pos: [8.4, 0, -6.2], flowerColor: '#67E8F9' },
  ];

  return (
    <group>
      {/* 歐風雕花白石圓柱欄杆（帶金球柱頭與繽紛慶典彩旗） */}
      {[-110, -90, -70, -50, 50, 70, 90, 110].map((deg, segIdx) => {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.sin(rad) * 12.25;
        const rz = -Math.cos(rad) * 12.25 + 0.4;
        return (
          <group key={deg} position={[rx, 0, rz]} rotation={[0, -rad, 0]}>
            {/* 底樑與扶手 */}
            <mesh position={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[2.2, 0.24, 0.36]} />
              <meshStandardMaterial color="#F6EFE6" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.96, 0]} castShadow>
              <boxGeometry args={[2.3, 0.14, 0.42]} />
              <meshStandardMaterial color="#FFE4AC" roughness={0.48} />
            </mesh>
            {/* 中間五根圓雕小石柱 */}
            {[-0.8, -0.4, 0, 0.4, 0.8].map((bx, i) => (
              <mesh key={i} position={[bx, 0.56, 0]} castShadow>
                <cylinderGeometry args={[0.075, 0.09, 0.62, 10]} />
                <meshStandardMaterial color="#FFFBF4" roughness={0.55} />
              </mesh>
            ))}
            {/* 兩側雕花大柱頭＋金色星珠 */}
            {([-1.08, 1.08] as const).map((px, i) => (
              <group key={i} position={[px, 0, 0]}>
                <mesh position={[0, 0.62, 0]} castShadow>
                  <boxGeometry args={[0.3, 1.05, 0.34]} />
                  <meshStandardMaterial color="#F5ECE0" roughness={0.6} />
                </mesh>
                <mesh position={[0, 1.24, 0]}>
                  <sphereGeometry args={[0.13, 12, 12]} />
                  <meshStandardMaterial color="#FFD55A" metalness={0.45} roughness={0.28} />
                </mesh>
              </group>
            ))}
            {/* 慶典繽紛小三角旗裝飾 */}
            {[-0.55, 0, 0.55].map((fx, i) => (
              <mesh key={i} position={[fx, 0.82, 0.22]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.14, 0.24, 3]} />
                <meshStandardMaterial
                  color={(segIdx + i) % 3 === 0 ? '#FF85A8' : (segIdx + i) % 3 === 1 ? '#60A5FA' : '#FDE047'}
                  roughness={0.45}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* 左右兩側鮮花迎賓拱門 */}
      <FlowerWelcomeArch3D position={[-11.2, 0, -2.5]} rotationY={1.35} />
      <FlowerWelcomeArch3D position={[11.2, 0, -2.5]} rotationY={-1.35} />

      {lanterns.map((pos, idx) => (
        <CrystalGardenLamp3D key={idx} position={pos} />
      ))}

      {bushes.map((b, idx) => (
        <group key={idx} position={b.pos}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <sphereGeometry args={[0.68, 14, 14]} />
            <meshStandardMaterial color="#67BF6A" roughness={0.85} />
          </mesh>
          <mesh position={[0.45, 0.35, 0.25]} castShadow>
            <sphereGeometry args={[0.48, 12, 12]} />
            <meshStandardMaterial color="#59B35C" roughness={0.85} />
          </mesh>
          <mesh position={[-0.38, 0.32, 0.22]} castShadow>
            <sphereGeometry args={[0.44, 12, 12]} />
            <meshStandardMaterial color="#7AD47C" roughness={0.85} />
          </mesh>
          <mesh position={[0.15, 0.95, 0.28]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color={b.flowerColor} />
          </mesh>
          <mesh position={[-0.28, 0.72, 0.48]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#FFF387" />
          </mesh>
        </group>
      ))}

      {/* 廣場周圍交替栽種夢幻粉櫻花樹與翠綠大樹 */}
      <SakuraTree3D position={[-11.8, 0, -5.8]} scale={0.96} />
      <FairyOakTree3D position={[-13.5, 0, -1.8]} scale={0.92} />
      <SakuraTree3D position={[11.8, 0, -5.8]} scale={0.96} />
      <FairyOakTree3D position={[13.5, 0, -1.8]} scale={0.92} />
      <SakuraTree3D position={[-10.8, 0, 5.5]} scale={0.88} />
      <SakuraTree3D position={[10.8, 0, 5.5]} scale={0.88} />

      {/* 蛋仔派對趣味廣場雙側彈跳果凍床 */}
      <EggyBouncePad position={[-6.8, 0.1, 6.2]} color="#FF78B4" />
      <EggyBouncePad position={[6.8, 0.1, 6.2]} color="#5AD2FF" />
    </group>
  );
};
