import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, SubjectId, SubjectInfo } from '../../types/learniverse';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import { FloatingWoodenSign3D } from './FloatingWoodenSign3D';

interface LobbySubjectPedestal3DProps {
  subject: SubjectInfo;
  position: [number, number, number];
  elevated?: boolean;
  progressText: string;
  hasWeakness?: boolean;
  isNearby: boolean;
  onSelect: () => void;
}

/** 五大科目各自專屬的 3D 漂浮立體象徵雕塑（懸浮自轉於神殿側邊） */
const SubjectFloatingSculpture3D: React.FC<{ subjectId: SubjectId; accentColor: string }> = ({
  subjectId,
  accentColor,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 0.9;
    ref.current.position.y = 1.65 + Math.sin(t * 2.1) * 0.12;
  });

  return (
    <group ref={ref} position={[-1.65, 1.65, 0.2]}>
      {subjectId === 'chinese' && (
        // 國語：紅金古典宮燈＋金色垂穗
        <group>
          <mesh castShadow>
            <sphereGeometry args={[0.28, 16, 14]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 0.08, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.27, 0]}>
            <cylinderGeometry args={[0.2, 0.16, 0.08, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <coneGeometry args={[0.06, 0.26, 8]} />
            <meshStandardMaterial color="#FDE047" />
          </mesh>
        </group>
      )}

      {subjectId === 'english' && (
        // 英文：星藍立體魔方＋金色雙星軌
        <group>
          <mesh rotation={[0.4, 0.5, 0.2]} castShadow>
            <boxGeometry args={[0.38, 0.38, 0.38]} />
            <meshStandardMaterial color="#3B82F6" emissive="#2563EB" emissiveIntensity={0.35} roughness={0.25} />
          </mesh>
          <mesh rotation={[0.8, 0.3, 0]}>
            <torusGeometry args={[0.38, 0.032, 8, 24]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {subjectId === 'math' && (
        // 數學：發光黃金十二面體＋交叉幾何星環
        <group>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#FFD54A" emissive="#F59E0B" emissiveIntensity={0.5} metalness={0.55} roughness={0.2} />
          </mesh>
          <mesh rotation={[0.6, 0.2, 0]}>
            <torusGeometry args={[0.42, 0.028, 8, 28]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FDE047" emissiveIntensity={0.6} />
          </mesh>
          <mesh rotation={[-0.6, 0.4, Math.PI / 2]}>
            <torusGeometry args={[0.42, 0.028, 8, 28]} />
            <meshStandardMaterial color="#60A5FA" emissive="#3B82F6" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {subjectId === 'social' && (
        // 社會：蔚藍立體地球儀＋黃金經緯支架
        <group>
          <mesh castShadow>
            <sphereGeometry args={[0.28, 18, 16]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.35} />
          </mesh>
          <mesh position={[0.14, 0.08, 0.2]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.5} />
          </mesh>
          <mesh position={[-0.15, -0.06, 0.18]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.5} />
          </mesh>
          <mesh rotation={[0, 0, 0.35]}>
            <torusGeometry args={[0.35, 0.03, 8, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>
      )}

      {subjectId === 'science' && (
        // 自然：青紫發光核心＋雙層原子軌道
        <group>
          <mesh castShadow>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.65} roughness={0.18} />
          </mesh>
          {[0.55, -0.55].map((rx, idx) => (
            <group key={idx} rotation={[rx, idx * 1.1, 0.4]}>
              <mesh>
                <torusGeometry args={[0.4, 0.024, 8, 26]} />
                <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={0.55} />
              </mesh>
              <mesh position={[0.4, 0, 0]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial color="#FFF8C4" emissive={accentColor} emissiveIntensity={0.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/** 全面重繪的大廳五大科目立體神殿底座（三層白金星盤、四晶柱、雙反向光環、專屬漂浮雕塑與主題換裝守護吉祥物） */
export const LobbySubjectPedestal3D: React.FC<LobbySubjectPedestal3DProps> = ({
  subject,
  position,
  elevated = false,
  progressText,
  hasWeakness,
  isNearby,
  onSelect,
}) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  // 為五科守護吉祥物搭配完整主題服裝，更有學科特色與童話魅力
  const mascotAppearance = useMemo<CharacterAppearance>(() => {
    switch (subject.id) {
      case 'chinese':
        return {
          bodyColor: '#FFE8F0',
          outfitId: 'outfit_pink_pastry',
          hairId: 'hair_none',
          hatId: 'hat_pink_beret',
          accessoryId: 'acc_flower_pin',
          backpackId: 'bag_pink_flower',
          shoesId: 'shoes_pink_ribbon',
          expressionId: 'happy',
        };
      case 'english':
        return {
          bodyColor: '#E8F4FF',
          outfitId: 'outfit_space_suit',
          hairId: 'hair_none',
          hatId: 'hat_english_headphones',
          accessoryId: 'acc_star_cheek',
          backpackId: 'bag_jetpack',
          shoesId: 'shoes_blue_sneaker',
          expressionId: 'joy',
        };
      case 'math':
        return {
          bodyColor: '#FFE8C8',
          outfitId: 'outfit_paladin_gold',
          hairId: 'hair_none',
          hatId: 'hat_math_crown',
          accessoryId: 'acc_none',
          backpackId: 'bag_star_cape',
          shoesId: 'shoes_gold_boots',
          expressionId: 'sparkle',
        };
      case 'social':
        return {
          bodyColor: '#FFE6C4',
          outfitId: 'outfit_safari_explorer',
          hairId: 'hair_none',
          hatId: 'hat_safari_explorer',
          accessoryId: 'acc_round_glasses',
          backpackId: 'bag_leather_star',
          shoesId: 'shoes_brown_loafers',
          expressionId: 'curious',
        };
      case 'science':
        return {
          bodyColor: '#F3ECFF',
          outfitId: 'outfit_alchemist_coat',
          hairId: 'hair_none',
          hatId: 'hat_alchemist_goggles',
          accessoryId: 'acc_potion_flask',
          backpackId: 'bag_lab_pack',
          shoesId: 'shoes_white_sneaker',
          expressionId: 'cool',
        };
    }
  }, [subject.id]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.65;
    if (innerRingRef.current) innerRingRef.current.rotation.z = -t * 1.05;
  });

  // 面對玩家出生點方向朝前轉向
  const faceAngle = Math.atan2(-position[0], 4.6 - position[2]);

  return (
    <group position={position}>
      {/* 若為中央數學高台，加上雙層白金神殿階梯座 */}
      {elevated && (
        <group>
          <mesh position={[0, -0.34, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[2.35, 2.65, 0.34, 32]} />
            <meshStandardMaterial color="#F6E5C6" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.1, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.98, 2.22, 0.24, 32]} />
            <meshStandardMaterial color="#FFF4DC" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* 第一層：奶油白玉雕花基座 */}
      <mesh position={[0, 0.09, 0]} receiveShadow castShadow onClick={onSelect}>
        <cylinderGeometry args={[1.66, 1.82, 0.18, 24]} />
        <meshStandardMaterial color="#FFF7E8" roughness={0.52} />
      </mesh>
      {/* 金銅裝飾邊圈 */}
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.66, 0.045, 10, 36]} />
        <meshStandardMaterial color="#F5B841" metalness={0.55} roughness={0.28} />
      </mesh>

      {/* 第二層：科目主題寶石切面神殿台 */}
      <mesh position={[0, 0.27, 0]} receiveShadow castShadow onClick={onSelect}>
        <cylinderGeometry args={[1.42, 1.56, 0.22, 12]} />
        <meshStandardMaterial color={subject.themeColor} roughness={0.35} metalness={0.18} />
      </mesh>

      {/* 第三層：中央發光魔導星盤 */}
      <mesh position={[0, 0.39, 0]} onClick={onSelect}>
        <cylinderGeometry args={[1.28, 1.32, 0.06, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={subject.glowColor}
          emissiveIntensity={isNearby ? 1.55 : 0.72}
          roughness={0.2}
        />
      </mesh>

      {/* 雙重反向旋轉全息魔法光環 */}
      <mesh ref={outerRingRef} position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.54, 6]} />
        <meshBasicMaterial color={subject.accentColor} side={THREE.DoubleSide} transparent opacity={0.82} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.12, 1.24, 32]} />
        <meshBasicMaterial color="#FFF8D6" side={THREE.DoubleSide} transparent opacity={0.78} />
      </mesh>

      {/* 四角迷你白玉發光水晶柱 */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = Math.cos(rad) * 1.56;
        const pz = Math.sin(rad) * 1.56;
        return (
          <group key={deg} position={[px, 0.16, pz]}>
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.1, 0.52, 8]} />
              <meshStandardMaterial color="#FFFDF7" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                color={subject.accentColor}
                emissive={subject.glowColor}
                emissiveIntensity={isNearby ? 1.3 : 0.75}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* 靠近時的柔和上升全息魔導光柱 */}
      {isNearby && (
        <mesh position={[0, 1.45, 0]}>
          <cylinderGeometry args={[1.22, 1.32, 2.2, 24, 1, true]} />
          <meshBasicMaterial color={subject.glowColor} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* 左側：五科專屬 3D 立體漂浮象徵雕塑 */}
      <SubjectFloatingSculpture3D subjectId={subject.id} accentColor={subject.accentColor} />

      {/* 右側：科目榮耀金穗直立垂旗 */}
      <group position={[1.78, 0, -0.3]} rotation={[0, faceAngle * 0.45, 0]}>
        <mesh position={[0, 1.08, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 2.16, 10]} />
          <meshStandardMaterial color="#8F592C" roughness={0.58} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#FFD54A" emissive="#F59E0B" emissiveIntensity={0.4} metalness={0.45} roughness={0.25} />
        </mesh>
        <mesh position={[0.25, 2.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.58, 8]} />
          <meshStandardMaterial color="#FFD54A" roughness={0.35} />
        </mesh>
        <mesh position={[0.27, 1.5, 0]} castShadow>
          <boxGeometry args={[0.44, 0.94, 0.036]} />
          <meshStandardMaterial color={subject.themeColor} roughness={0.45} />
        </mesh>
        <mesh position={[0.27, 0.96, 0]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.23, 0.24, 4]} />
          <meshStandardMaterial color={subject.accentColor} roughness={0.38} />
        </mesh>
        <mesh position={[0.27, 1.56, 0.028]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#FFF6C4" emissive={subject.accentColor} emissiveIntensity={0.55} />
        </mesh>
      </group>

      {/* 科目主題換裝守護小吉祥物 */}
      <ChibiBeanMascot
        appearance={mascotAppearance}
        position={[0, 0.42, 0]}
        rotationY={faceAngle}
        scale={0.86}
        isBouncing={isNearby || subject.id === 'math'}
        isLabCoat={subject.id === 'science'}
        onClick={onSelect}
      />

      {/* 科目神殿星塵特效 */}
      {(elevated || isNearby) && (
        <Sparkles count={22} scale={2.6} size={4.2} speed={0.5} color={subject.accentColor} position={[0, 1.35, 0]} />
      )}

      {/* 頭頂懸浮 3D 科目立體木牌招牌 */}
      <FloatingWoodenSign3D
        position={[0, 2.38, 0]}
        scale={1.12}
        title={subject.name}
        subtitle={progressText}
        subjectId={subject.id}
        hasWeakness={hasWeakness}
        isNearby={isNearby}
        variant="wood"
        onClick={() => {
          SoundService.playClick();
          onSelect();
        }}
      />
    </group>
  );
};
