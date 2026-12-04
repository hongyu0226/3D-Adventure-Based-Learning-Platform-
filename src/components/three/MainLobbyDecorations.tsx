import React, { useMemo } from 'react';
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

// 地面大廳廣場的中央五芒星鑲嵌磁磚與石磚紋理
export const PlazaFloorMesh: React.FC = () => {
  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 2.45;
    const innerR = 1.05;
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
      {/* 外圍青綠草原浮空大陸底盤 */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[28, 22, 0.9, 48]} />
        <meshStandardMaterial color="#83D47E" roughness={0.88} />
      </mesh>
      {/* 廣場奶油米白主石磚圓台 */}
      <mesh position={[0, 0.01, 0.4]} receiveShadow>
        <cylinderGeometry args={[12.8, 13.2, 0.14, 48]} />
        <meshStandardMaterial color="#F2DFBE" roughness={0.78} />
      </mesh>
      {/* 淡藍紫廣場邊緣裝飾磚環（高度嚴格分層避免任何 Z-Fighting 閃爍） */}
      <mesh position={[0, 0.084, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[11.4, 12.75, 48]} />
        <meshStandardMaterial color="#A3B6EB" roughness={0.72} />
      </mesh>
      {/* 內圈金黃邊線 */}
      <mesh position={[0, 0.087, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.75, 48]} />
        <meshStandardMaterial color="#FFD269" roughness={0.45} />
      </mesh>
      {/* 前景中央大星星地磚徽章 */}
      <mesh geometry={starGeo} position={[0, 0.091, 4.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#FFCC57" roughness={0.42} metalness={0.08} />
      </mesh>
    </group>
  );
};

// 背景夢幻知識學園主城堡群（還原參考圖星願大城堡、書本學院、天文望遠鏡圓頂與鐘樓）
export const FairytaleCastle: React.FC = () => {
  return (
    <group>
      <GrandStarCastle3D position={[0, 0, -19.5]} scale={1.06} />
      <BookAcademyBuilding3D position={[-15.2, 0, -10.5]} scale={0.86} rotationY={0.48} />
      <ObservatoryDomeBuilding3D position={[15.2, 0, -10.5]} scale={0.92} rotationY={-0.48} />
      <ClocktowerBuilding3D position={[-19.5, 0, -16.8]} scale={0.94} rotationY={0.35} />
    </group>
  );
};

// 天空瀑布浮空島嶼、星願飛空艇與夢幻彩虹（呼應蛋仔派對與城堡天際線）
export const SkyWorldBackdrop: React.FC<{ lowQuality?: boolean }> = ({ lowQuality }) => {
  return (
    <group>
      {/* 左側與右側瀑布浮空小島 */}
      <WaterfallSkyIsland3D position={[-20.5, 7.2, -16.5]} scale={1.05} phase={0} withTower />
      <WaterfallSkyIsland3D position={[20.5, 6.8, -15.5]} scale={1.0} phase={2.1} withTower={false} />

      {/* 空中巡航星願飛空艇 */}
      <CandyAirship3D position={[13.8, 9.8, -14.5]} scale={0.88} />

      {/* 城堡後方的粉彩雙色星願彩虹 */}
      {!lowQuality && (
        <group position={[0, 3.2, -26.5]}>
          <mesh>
            <torusGeometry args={[18.5, 0.36, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#FF9EBB" transparent opacity={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[17.8, 0.34, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#FFE47A" transparent opacity={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[17.1, 0.34, 10, 48, Math.PI]} />
            <meshBasicMaterial color="#7AD8FF" transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {/* 蓬鬆的白雲群 */}
      {!lowQuality &&
        [
          [-16, 11.2, -25, 1.45],
          [-6, 13.5, -27, 1.25],
          [8, 12.6, -26, 1.55],
          [21, 10.2, -23, 1.35],
        ].map(([x, y, z, s], idx) => (
          <group key={idx} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.6, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.92} />
            </mesh>
            <mesh position={[-1.4, -0.3, 0]}>
              <sphereGeometry args={[1.15, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
            </mesh>
            <mesh position={[1.4, -0.25, 0]}>
              <sphereGeometry args={[1.2, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
    </group>
  );
};

// 歐風藍水晶花園路燈、櫻花／綠樹、雕花石欄杆與蛋仔廣場彈床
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
  ];

  return (
    <group>
      {/* 廣場周圍雕花石頭欄杆環飾（預留正面入口與中央階梯開口） */}
      {[-110, -90, -70, -50, 50, 70, 90, 110].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.sin(rad) * 12.2;
        const rz = -Math.cos(rad) * 12.2 + 0.4;
        return (
          <group key={deg} position={[rx, 0, rz]} rotation={[0, -rad, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[2.1, 0.72, 0.35]} />
              <meshStandardMaterial color="#F5EDE6" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[2.25, 0.16, 0.44]} />
              <meshStandardMaterial color="#FFE2AA" roughness={0.5} />
            </mesh>
          </group>
        );
      })}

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

      {/* 廣場周圍交替栽種夢幻粉櫻花樹與翠綠大樹（呼應素材右中植被造型） */}
      <SakuraTree3D position={[-11.8, 0, -5.8]} scale={0.95} />
      <FairyOakTree3D position={[-13.5, 0, -1.8]} scale={0.9} />
      <SakuraTree3D position={[11.8, 0, -5.8]} scale={0.95} />
      <FairyOakTree3D position={[13.5, 0, -1.8]} scale={0.9} />
      <SakuraTree3D position={[-10.8, 0, 5.5]} scale={0.85} />
      <SakuraTree3D position={[10.8, 0, 5.5]} scale={0.85} />

      {/* 蛋仔派對趣味廣場雙側彈跳果凍床 */}
      <EggyBouncePad position={[-6.8, 0.08, 6.2]} color="#FF78B4" />
      <EggyBouncePad position={[6.8, 0.08, 6.2]} color="#5AD2FF" />
    </group>
  );
};

