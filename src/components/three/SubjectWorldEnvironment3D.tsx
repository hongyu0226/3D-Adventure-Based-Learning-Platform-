import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId, SubjectInfo } from '../../types/learniverse';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';
import {
  BookAcademyBuilding3D,
  CandyAirship3D,
  ClocktowerBuilding3D,
  CrystalGardenLamp3D,
  FairyOakTree3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

export const SUBJECT_BIOMES: Record<
  SubjectId,
  { sky: string; fog: string; ground: string; accent: string; secondary: string; rim: string }
> = {
  chinese: { sky: '#F8CFE0', fog: '#FDECF2', ground: '#F5DFC9', accent: '#E04F76', secondary: '#FFD15C', rim: '#F9C6D8' },
  english: { sky: '#94D4FA', fog: '#DFF5FF', ground: '#EFE2C8', accent: '#2E86E6', secondary: '#FFD65A', rim: '#8AD4FF' },
  math: { sky: '#B8C6FF', fog: '#E8ECFF', ground: '#ECE6FA', accent: '#835CE8', secondary: '#FFD54F', rim: '#C8B8FF' },
  social: { sky: '#B4E6C3', fog: '#E8F8EC', ground: '#EFE6CE', accent: '#35A36A', secondary: '#4BA0E8', rim: '#A3E4BC' },
  science: { sky: '#9CE3EC', fog: '#E0FAFC', ground: '#DFECF8', accent: '#2E8ED6', secondary: '#A270F0', rim: '#8BE7F5' },
};

/** 為五大科目繪製 1024×1024 高解析度專屬拼花大廳地板貼圖 */
function createSubjectFloorTexture(subjectId: SubjectId): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const cx = 512;
  const cy = 512;

  const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 512);
  if (subjectId === 'chinese') {
    grad.addColorStop(0, '#FFF8EE');
    grad.addColorStop(0.6, '#F7DFC7');
    grad.addColorStop(1, '#E8A2B6');
  } else if (subjectId === 'english') {
    grad.addColorStop(0, '#FFFBF0');
    grad.addColorStop(0.62, '#EFE0C4');
    grad.addColorStop(1, '#7BC9F5');
  } else if (subjectId === 'math') {
    grad.addColorStop(0, '#F7F3FF');
    grad.addColorStop(0.6, '#DDD2FA');
    grad.addColorStop(1, '#9A84F0');
  } else if (subjectId === 'social') {
    grad.addColorStop(0, '#FFFDF2');
    grad.addColorStop(0.62, '#E9E2C8');
    grad.addColorStop(1, '#7CC994');
  } else {
    grad.addColorStop(0, '#F0FAFF');
    grad.addColorStop(0.6, '#D0EAF8');
    grad.addColorStop(1, '#7CCCE6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // 同心石磚環與放射石縫
  [135, 250, 365, 455].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 3 ? 'rgba(255, 240, 180, 0.72)' : 'rgba(130, 105, 80, 0.22)';
    ctx.lineWidth = idx === 3 ? 12 : 3.5;
    ctx.stroke();
  });

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 135, cy + Math.sin(a) * 135);
    ctx.lineTo(cx + Math.cos(a) * 450, cy + Math.sin(a) * 450);
    ctx.strokeStyle = 'rgba(130, 105, 80, 0.18)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 通往傳送門的中央迎賓紅／藍／金絨毯大道
  const carpetColors: Record<SubjectId, [string, string]> = {
    chinese: ['#E85D82', '#FFD666'],
    english: ['#3B82F6', '#FFE066'],
    math: ['#8B5CF6', '#FFD54F'],
    social: ['#34A86D', '#FFE066'],
    science: ['#0EA5E9', '#C084FC'],
  };
  const [carpetMain, carpetEdge] = carpetColors[subjectId];
  ctx.fillStyle = carpetMain;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.roundRect(cx - 72, 160, 144, 680, 28);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = carpetEdge;
  ctx.lineWidth = 10;
  ctx.stroke();

  // 中央八芒星羅盤星陣
  ctx.save();
  ctx.translate(cx, cy + 40);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? carpetEdge : '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(18, -32);
    ctx.lineTo(0, -18);
    ctx.lineTo(-18, -32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 五大科目專屬豪華換裝指引人外觀（全套服裝＋頭飾＋手持道具＋披風背包＋鞋款） */
export function getSubjectGuideAppearance(subjectId: SubjectId): CharacterAppearance {
  switch (subjectId) {
    case 'chinese':
      return {
        bodyColor: '#FFE8F0',
        outfitId: 'outfit_pink_pastry',
        hairId: 'hair_wavy_brown',
        hatId: 'hat_pink_beret',
        accessoryId: 'acc_magic_wand',
        backpackId: 'bag_pink_flower',
        shoesId: 'shoes_pink_ribbon',
        expressionId: 'happy',
      };
    case 'english':
      return {
        bodyColor: '#FFE6CE',
        outfitId: 'outfit_pirate_captain',
        hairId: 'hair_none',
        hatId: 'hat_pirate_captain',
        accessoryId: 'acc_pirate_gear',
        backpackId: 'bag_treasure_chest',
        shoesId: 'shoes_gold_boots',
        expressionId: 'joy',
      };
    case 'math':
      return {
        bodyColor: '#FFE8D4',
        outfitId: 'outfit_archmage_star',
        hairId: 'hair_none',
        hatId: 'hat_archmage_moon',
        accessoryId: 'acc_magic_wand',
        backpackId: 'bag_star_cape',
        shoesId: 'shoes_gold_boots',
        expressionId: 'sparkle',
      };
    case 'social':
      return {
        bodyColor: '#FFE6D4',
        outfitId: 'outfit_steampunk_coat',
        hairId: 'hair_none',
        hatId: 'hat_steampunk_tophat',
        accessoryId: 'acc_steampunk_compass',
        backpackId: 'bag_steampunk_pack',
        shoesId: 'shoes_steampunk_boots',
        expressionId: 'happy',
      };
    case 'science':
      return {
        bodyColor: '#E8F0FE',
        outfitId: 'outfit_alchemist_coat',
        hairId: 'hair_none',
        hatId: 'hat_alchemist_goggles',
        accessoryId: 'acc_potion_flask',
        backpackId: 'bag_lab_pack',
        shoesId: 'shoes_cyber_boots',
        expressionId: 'cool',
      };
  }
}

/** 全面重繪的五科專屬 3D 拼花地面、雕花圍欄與天際背景（雲海＋彩虹＋星塵） */
export const SubjectWorldFloorAndSky3D: React.FC<{ subjectId: SubjectId; lowQuality?: boolean }> = ({
  subjectId,
  lowQuality,
}) => {
  const palette = SUBJECT_BIOMES[subjectId];
  const floorTex = useMemo(() => createSubjectFloorTexture(subjectId), [subjectId]);

  useEffect(() => {
    return () => {
      floorTex.dispose();
    };
  }, [floorTex]);

  return (
    <group>
      {/* 浮空大陸底盤與厚實白石圍邊 */}
      <mesh position={[0, -0.52, 0]} receiveShadow>
        <cylinderGeometry args={[13.6, 11.4, 1.04, subjectId === 'math' ? 8 : subjectId === 'science' ? 6 : 48]} />
        <meshStandardMaterial color={palette.ground} roughness={0.78} />
      </mesh>
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[11.2, 6.8, 1.2, 24]} />
        <meshStandardMaterial color="#B58E69" roughness={0.92} />
      </mesh>

      {/* 高解析度科目專屬拼花大廳地表 */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[13.2, 64]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} />
      </mesh>

      {/* 發光星辰外環 */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.95, 13.25, 64]} />
        <meshStandardMaterial color="#FFE8A3" emissive={palette.accent} emissiveIntensity={0.32} roughness={0.3} />
      </mesh>

      {/* 廣場周圍歐風雕花白石圓柱欄杆 */}
      {[-130, -100, -70, 70, 100, 130].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.sin(rad) * 12.6;
        const rz = -Math.cos(rad) * 12.6;
        return (
          <group key={deg} position={[rx, 0, rz]} rotation={[0, -rad, 0]}>
            <mesh position={[0, 0.16, 0]} castShadow>
              <boxGeometry args={[2.1, 0.22, 0.3]} />
              <meshStandardMaterial color="#FFF7EC" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[2.2, 0.12, 0.36]} />
              <meshStandardMaterial color="#FFE4AC" roughness={0.45} />
            </mesh>
            {[-0.75, -0.25, 0.25, 0.75].map((bx, i) => (
              <mesh key={i} position={[bx, 0.52, 0]} castShadow>
                <cylinderGeometry args={[0.065, 0.08, 0.56, 8]} />
                <meshStandardMaterial color="#FFFDF8" roughness={0.5} />
              </mesh>
            ))}
            {([-1.05, 1.05] as const).map((px, i) => (
              <mesh key={i} position={[px, 1.08, 0]}>
                <sphereGeometry args={[0.12, 10, 10]} />
                <meshStandardMaterial color={palette.secondary} metalness={0.45} roughness={0.28} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* 天際五色柔光彩虹與蓬鬆棉花糖白雲 */}
      {!lowQuality && (
        <>
          <group position={[0, 2.2, -23.5]}>
            {[
              { r: 16.5, color: '#FF91B8' },
              { r: 15.9, color: '#FFC078' },
              { r: 15.3, color: '#FFE680' },
              { r: 14.7, color: '#8AE8A8' },
              { r: 14.1, color: '#7AD8FF' },
            ].map((arc, idx) => (
              <mesh key={idx}>
                <torusGeometry args={[arc.r, 0.28, 8, 48, Math.PI]} />
                <meshBasicMaterial color={arc.color} transparent opacity={0.38} />
              </mesh>
            ))}
          </group>
          {[
            [-14, 9.5, -20, 1.25],
            [13.5, 10.2, -19, 1.35],
            [-2, 11.8, -22, 1.15],
          ].map(([x, y, z, s], idx) => (
            <group key={idx} position={[x, y, z]} scale={s}>
              <mesh>
                <sphereGeometry args={[1.4, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" transparent opacity={0.92} />
              </mesh>
              <mesh position={[-1.2, -0.22, 0]}>
                <sphereGeometry args={[1.0, 12, 12]} />
                <meshBasicMaterial color="#FFFDF8" transparent opacity={0.9} />
              </mesh>
              <mesh position={[1.2, -0.2, 0]}>
                <sphereGeometry args={[1.05, 12, 12]} />
                <meshBasicMaterial color="#FFFDF8" transparent opacity={0.9} />
              </mesh>
            </group>
          ))}
          <Sparkles count={34} scale={[22, 8, 18]} position={[0, 4.0, -3]} size={3.2} speed={0.38} color={palette.secondary} />
        </>
      )}
    </group>
  );
};

/** 全面重繪的五科專屬精緻主題地標與背景建築 */
export const SubjectWorldLandmarks3D: React.FC<{ subjectId: SubjectId }> = ({ subjectId }) => {
  const floatRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (floatRef.current) {
      floatRef.current.rotation.y = clock.getElapsedTime() * 0.55;
      floatRef.current.position.y = 2.8 + Math.sin(clock.getElapsedTime() * 1.6) * 0.2;
    }
  });

  if (subjectId === 'chinese') {
    return (
      <group>
        <BookAcademyBuilding3D position={[0, 0, -10.5]} scale={1.0} />
        <SakuraTree3D position={[-9.5, 0, -3.2]} scale={0.95} />
        <SakuraTree3D position={[9.5, 0, -3.2]} scale={0.95} />
        <SakuraTree3D position={[-8.8, 0, 5.2]} scale={0.78} />
        <SakuraTree3D position={[8.8, 0, 5.2]} scale={0.78} />
        <CrystalGardenLamp3D position={[-4.8, 0, 1.8]} />
        <CrystalGardenLamp3D position={[4.8, 0, 1.8]} />
        <WaterfallSkyIsland3D position={[-15.5, 5.4, -12]} scale={0.88} phase={0.5} withTower />
        <WaterfallSkyIsland3D position={[15.5, 5.8, -12]} scale={0.84} phase={2.2} withTower={false} />
        {/* 兩側雕花書香涼亭書櫃＋紅金宮燈 */}
        {([-6.2, 6.2] as const).map((x) => (
          <group key={x} position={[x, 0, -4.4]}>
            <mesh position={[0, 1.9, 0]} castShadow>
              <boxGeometry args={[2.5, 3.8, 0.85]} />
              <meshStandardMaterial color="#8F5528" roughness={0.68} />
            </mesh>
            <mesh position={[0, 4.05, 0]} castShadow>
              <boxGeometry args={[2.85, 0.32, 1.15]} />
              <meshStandardMaterial color="#E04F76" roughness={0.45} />
            </mesh>
            {[0.95, 1.85, 2.75].map((y, i) => (
              <mesh key={i} position={[0, y, 0.28]}>
                <boxGeometry args={[2.0, 0.5, 0.4]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#FF85A8' : '#FFD666'} />
              </mesh>
            ))}
          </group>
        ))}
        {/* 空中飄浮金邊魔法書卷 */}
        <group ref={floatRef} position={[0, 2.8, -5.4]}>
          <mesh rotation={[0.25, 0, 0]} castShadow>
            <boxGeometry args={[1.6, 0.22, 1.15]} />
            <meshStandardMaterial color="#FFF7E2" emissive="#FF85A8" emissiveIntensity={0.4} />
          </mesh>
          <mesh rotation={[0.25, 0, 0]}>
            <torusGeometry args={[1.25, 0.045, 8, 28]} />
            <meshStandardMaterial color="#FFD54F" emissive="#F59E0B" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>
    );
  }

  if (subjectId === 'english') {
    return (
      <group>
        <ClocktowerBuilding3D position={[0, 0, -10.5]} scale={1.0} />
        <CandyAirship3D position={[10.8, 7.8, -12.5]} scale={0.88} />
        <WaterfallSkyIsland3D position={[-15.2, 4.8, -12.2]} scale={0.78} phase={1.4} withTower />
        <FairyOakTree3D position={[-9.6, 0, 3.8]} scale={0.85} />
        <FairyOakTree3D position={[9.6, 0, 3.8]} scale={0.85} />
        <CrystalGardenLamp3D position={[-4.8, 0, 1.8]} />
        <CrystalGardenLamp3D position={[4.8, 0, 1.8]} />
        {/* 紅白條紋海港燈塔 */}
        <group position={[-6.5, 0, -4.6]}>
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.92, 1.38, 5.0, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[1.16, 1.28, 0.9, 18]} />
            <meshStandardMaterial color="#EF4444" roughness={0.45} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <cylinderGeometry args={[0.98, 1.08, 0.9, 18]} />
            <meshStandardMaterial color="#EF4444" roughness={0.45} />
          </mesh>
          <mesh position={[0, 5.45, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.95, 14]} />
            <meshStandardMaterial color="#FFF387" emissive="#FFBA26" emissiveIntensity={1.25} />
          </mesh>
          <mesh position={[0, 6.35, 0]}>
            <coneGeometry args={[1.08, 1.15, 16]} />
            <meshStandardMaterial color="#2E86E6" roughness={0.4} />
          </mesh>
        </group>
        {/* 黃金滿載大寶箱 */}
        <group position={[6.4, 0, -4.4]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.8, 1.1, 1.2]} />
            <meshStandardMaterial color="#9A5B25" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.88, 0.24, 1.28]} />
            <meshStandardMaterial color="#FFD13F" metalness={0.55} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#67E8F9" emissive="#38BDF8" emissiveIntensity={0.75} />
          </mesh>
        </group>
      </group>
    );
  }

  if (subjectId === 'math') {
    return (
      <group>
        <ObservatoryDomeBuilding3D position={[0, 0, -11.2]} scale={0.94} />
        <CrystalGardenLamp3D position={[-4.8, 0, 1.8]} />
        <CrystalGardenLamp3D position={[4.8, 0, 1.8]} />
        {/* 雙側星軌幾何水晶柱 */}
        {([-6.6, 6.6] as const).map((x, i) => (
          <group key={x} position={[x, 0, -4.6]}>
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[1.1, 1.28, 0.8, 8]} />
              <meshStandardMaterial color="#FFF7E8" roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.25, 0]} castShadow>
              <octahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color={i ? '#38BDF8' : '#A855F7'} emissive={i ? '#0284C7' : '#7C3AED'} emissiveIntensity={0.4} metalness={0.25} roughness={0.22} />
            </mesh>
            <mesh position={[0, 2.25, 0]} rotation={[0.55, 0, 0.35]}>
              <torusGeometry args={[1.65, 0.08, 10, 36]} />
              <meshStandardMaterial color="#FFD54F" emissive="#F59E0B" emissiveIntensity={0.5} />
            </mesh>
          </group>
        ))}
        {/* 中央浮空黃金十二面體與雙星環 */}
        <group ref={floatRef} position={[0, 2.8, -5.5]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.95, 0]} />
            <meshStandardMaterial color="#FFD54F" emissive="#F59E0B" emissiveIntensity={0.45} metalness={0.5} roughness={0.2} />
          </mesh>
          <mesh rotation={[0.7, 0.2, 0]}>
            <torusGeometry args={[1.45, 0.06, 8, 32]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFE66D" emissiveIntensity={0.65} />
          </mesh>
        </group>
      </group>
    );
  }

  if (subjectId === 'social') {
    return (
      <group>
        {/* 希臘童話公民議事神殿 */}
        <group position={[0, 0, -10.8]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.6, 0.56, 5.2]} />
            <meshStandardMaterial color="#F7EFE0" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.85, -0.4]} castShadow>
            <boxGeometry args={[7.2, 2.6, 3.8]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.65} />
          </mesh>
          {[-2.8, -0.95, 0.95, 2.8].map((x) => (
            <mesh key={x} position={[x, 1.9, 1.6]} castShadow>
              <cylinderGeometry args={[0.28, 0.34, 2.8, 14]} />
              <meshStandardMaterial color="#FFF8EA" roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[5.4, 1.7, 4]} />
            <meshStandardMaterial color="#35A36A" roughness={0.45} />
          </mesh>
          <mesh position={[0, 4.68, 0]}>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color="#FFE066" emissive="#F59E0B" emissiveIntensity={0.55} />
          </mesh>
        </group>
        <FairyOakTree3D position={[-9.5, 0, -3.5]} scale={0.95} />
        <FairyOakTree3D position={[9.5, 0, -3.5]} scale={0.95} />
        <CrystalGardenLamp3D position={[-4.8, 0, 1.8]} />
        <CrystalGardenLamp3D position={[4.8, 0, 1.8]} />
        {/* 浮空黃金地球儀紀念碑 */}
        <group ref={floatRef} position={[0, 2.8, -5.5]}>
          <mesh castShadow>
            <sphereGeometry args={[1.05, 24, 24]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.35} />
          </mesh>
          <mesh position={[0.45, 0.25, 0.78]}>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshStandardMaterial color="#4ADE80" />
          </mesh>
          <mesh position={[-0.52, -0.2, 0.72]}>
            <sphereGeometry args={[0.35, 12, 12]} />
            <meshStandardMaterial color="#4ADE80" />
          </mesh>
          <mesh rotation={[0.4, 0, 0.3]}>
            <torusGeometry args={[1.4, 0.08, 10, 32]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
      </group>
    );
  }

  // 自然科學實驗島
  return (
    <group>
      <ObservatoryDomeBuilding3D position={[0, 0, -10.5]} scale={1.04} />
      <CrystalGardenLamp3D position={[-4.8, 0, 1.8]} />
      <CrystalGardenLamp3D position={[4.8, 0, 1.8]} />
      {/* 雙側發光電磁能量線圈塔 */}
      {([-6.6, 6.6] as const).map((x, i) => (
        <group key={x} position={[x, 0, -4.6]}>
          <mesh position={[0, 1.9, 0]} castShadow>
            <cylinderGeometry args={[0.58, 0.84, 3.8, 16]} />
            <meshStandardMaterial color="#7C96B8" metalness={0.45} roughness={0.3} />
          </mesh>
          {[0.8, 1.6, 2.4, 3.2].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.05, 0.1, 10, 28]} />
              <meshStandardMaterial color={i ? '#A855F7' : '#22D3EE'} emissive={i ? '#9333EA' : '#06B6D4'} emissiveIntensity={0.65} />
            </mesh>
          ))}
          <mesh position={[0, 4.15, 0]}>
            <sphereGeometry args={[0.38, 16, 16]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#38BDF8" emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}
      {/* 中央漂浮全息原子核心 */}
      <group ref={floatRef} position={[0, 2.8, -5.5]}>
        <mesh>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.8} />
        </mesh>
        {[0.55, -0.55].map((rx, idx) => (
          <mesh key={idx} rotation={[rx, idx * 1.1, 0.4]}>
            <torusGeometry args={[1.35, 0.055, 8, 32]} />
            <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** 華麗雕花神殿傳送拱門（白玉雙柱＋發光水晶頂＋雙向旋轉星環＋全息光幕） */
export const SubjectPortalGate3D: React.FC<{
  subject: SubjectInfo;
  onEnter: () => void;
}> = ({ subject, onEnter }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.7;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 1.1;
  });

  return (
    <group position={[0, 0, -2.2]} onClick={onEnter}>
      {/* 門前白玉石階台座 */}
      <mesh position={[0, 0.07, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.35, 0.14, 32]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.55} />
      </mesh>
      <mesh ref={ring1Ref} position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.92, 32]} />
        <meshBasicMaterial color={subject.accentColor} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.22, 1.42, 6]} />
        <meshBasicMaterial color="#FFF8D6" side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {/* 雙側白玉雕花門柱＋金銅柱環＋發光水晶頂 */}
      {([-1.68, 1.68] as const).map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.25, 2.2, 14]} />
            <meshStandardMaterial color="#FFFBF4" roughness={0.48} />
          </mesh>
          <mesh position={[0, 2.28, 0]}>
            <cylinderGeometry args={[0.28, 0.22, 0.18, 14]} />
            <meshStandardMaterial color="#F5B841" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh position={[0, 2.65, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={subject.accentColor} emissive={subject.glowColor} emissiveIntensity={0.95} />
          </mesh>
        </group>
      ))}

      {/* 拱門主虹環與柔和全息光幕 */}
      <mesh position={[0, 1.95, 0]}>
        <torusGeometry args={[1.68, 0.2, 14, 36, Math.PI]} />
        <meshStandardMaterial color={subject.themeColor} emissive={subject.glowColor} emissiveIntensity={0.65} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <circleGeometry args={[1.48, 32]} />
        <meshBasicMaterial color={subject.glowColor} transparent opacity={0.36} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.68, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#FFE66D" emissive="#F59E0B" emissiveIntensity={0.75} />
      </mesh>

      <Sparkles count={28} scale={3.6} size={4.2} color="#FFFFFF" position={[0, 1.7, 0]} />
      <FloatingWoodenSign3D
        position={[0, 4.45, 0]}
        scale={1.15}
        title="選擇單元關卡地圖"
        subtitle="走進傳送門自動進入"
        subjectId={subject.id}
        onClick={() => {
          SoundService.playClick();
          onEnter();
        }}
      />
    </group>
  );
};

/** 全面重繪的科目守護指引人（專屬發光星盤講台＋豪華全套主題換裝＋立體光環與星塵） */
export const SubjectGuideNpc3D: React.FC<{
  subject: SubjectInfo;
  onTalk: () => void;
}> = ({ subject, onTalk }) => {
  const haloRef = useRef<THREE.Mesh>(null);
  const appearance = useMemo(() => getSubjectGuideAppearance(subject.id), [subject.id]);

  useFrame(({ clock }) => {
    if (haloRef.current) {
      haloRef.current.rotation.z = clock.getElapsedTime() * 0.9;
    }
  });

  return (
    <group position={[-3.1, 0, -0.4]}>
      {/* 指引人專屬雕花魔導講台 */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow onClick={onTalk}>
        <cylinderGeometry args={[1.05, 1.2, 0.24, 24]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.25, 0]} onClick={onTalk}>
        <cylinderGeometry args={[0.9, 0.92, 0.05, 24]} />
        <meshStandardMaterial color={subject.themeColor} emissive={subject.glowColor} emissiveIntensity={0.65} />
      </mesh>
      <mesh ref={haloRef} position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.96, 1.12, 6]} />
        <meshBasicMaterial color="#FFE66D" side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {/* 豪華主題全套換裝指引人 */}
      <ChibiBeanMascot
        appearance={appearance}
        position={[0, 0.28, 0]}
        rotationY={0.55}
        scale={1.04}
        isBouncing
        isLabCoat={subject.id === 'science'}
        onClick={onTalk}
      />

      <Sparkles count={14} scale={2.0} size={3.2} speed={0.45} color="#FFF3B0" position={[0, 1.35, 0]} />

      <FloatingWoodenSign3D
        position={[0, 2.62, 0]}
        scale={1.06}
        title={subject.mascotName}
        variant="cream"
        onClick={onTalk}
      />
    </group>
  );
};
