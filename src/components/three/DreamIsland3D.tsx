import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterAppearance, IslandLayout, IslandPlacedItem } from '../../types/learniverse';
import { ChibiBeanMascot } from './ChibiBeanMascot';
import {
  CandyAirship3D,
  CrystalGardenLamp3D,
  FairyOakTree3D,
  SakuraTree3D,
  WaterfallSkyIsland3D,
} from './FairytaleBuildings3D';

// 單一島嶼裝飾或獎盃 3D 模型渲染元件
const IslandItemMesh: React.FC<{
  item: IslandPlacedItem;
  selected: boolean;
  onSelect: () => void;
}> = ({ item, selected, onSelect }) => {
  const renderShape = () => {
    if (item.itemId === 'furn_lantern') {
      return (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 1.4, 10]} />
            <meshStandardMaterial color="#4D5C7A" />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[0.38, 0.44, 0.38]} />
            <meshStandardMaterial color="#FFF1A8" emissive="#FFB02E" emissiveIntensity={1.2} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_flower_bush') {
      return (
        <group>
          <mesh position={[0, 0.36, 0]} castShadow>
            <sphereGeometry args={[0.52, 14, 14]} />
            <meshStandardMaterial color="#64C46A" />
          </mesh>
          <mesh position={[0.2, 0.78, 0.16]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color="#FF7DA8" />
          </mesh>
          <mesh position={[-0.22, 0.68, -0.1]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#FFE261" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_star_fountain') {
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.0, 0.4, 24]} />
            <meshStandardMaterial color="#EBF3FF" />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.78, 0.78, 0.06, 24]} />
            <meshStandardMaterial color="#59C9FF" emissive="#3BA8FF" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#FFD645" emissive="#FFA600" emissiveIntensity={0.45} />
          </mesh>
          <Sparkles count={12} scale={1.6} size={3.5} color="#A6EAFF" position={[0, 0.95, 0]} />
        </group>
      );
    }
    if (item.itemId === 'furn_bookshelf') {
      return (
        <group>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[1.1, 1.5, 0.42]} />
            <meshStandardMaterial color="#B5753C" />
          </mesh>
          <mesh position={[0, 0.95, 0.14]}>
            <boxGeometry args={[0.9, 0.25, 0.2]} />
            <meshStandardMaterial color="#FF7DA0" />
          </mesh>
          <mesh position={[0, 0.5, 0.14]}>
            <boxGeometry args={[0.9, 0.25, 0.2]} />
            <meshStandardMaterial color="#65AFFF" />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_telescope') {
      return (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.22, 1.1, 8]} />
            <meshStandardMaterial color="#6D5031" />
          </mesh>
          <mesh position={[0, 1.15, 0.1]} rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.95, 14]} />
            <meshStandardMaterial color="#FFD14D" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_shiro_plush') {
      return (
        <group>
          {/* 軟萌白色圓滾滾狗狗身體與尾巴 */}
          <mesh position={[0, 0.28, -0.04]} scale={[1, 0.88, 1.32]} castShadow>
            <sphereGeometry args={[0.32, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.36, -0.44]} rotation={[-0.6, 0, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.14, 6, 8]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          {/* 可愛大頭＋垂垂狗狗耳 */}
          <mesh position={[0, 0.56, 0.28]} castShadow>
            <sphereGeometry args={[0.29, 18, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
          <mesh position={[-0.29, 0.55, 0.24]} rotation={[0, 0, 0.45]}>
            <capsuleGeometry args={[0.075, 0.16, 6, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
          </mesh>
          <mesh position={[0.29, 0.55, 0.24]} rotation={[0, 0, -0.45]}>
            <capsuleGeometry args={[0.075, 0.16, 6, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
          </mesh>
          {/* 圓亮黑眼珠與鼻子 */}
          <mesh position={[-0.1, 0.6, 0.54]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          <mesh position={[0.1, 0.6, 0.54]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          <mesh position={[0, 0.53, 0.57]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#231815" />
          </mesh>
          {/* 藍色金鈴鐺項圈 */}
          <mesh position={[0, 0.42, 0.16]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
            <torusGeometry args={[0.23, 0.032, 8, 18]} />
            <meshStandardMaterial color="#3B82F6" />
          </mesh>
          <mesh position={[0, 0.34, 0.38]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#FFD53D" metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      );
    }
    if (item.itemId === 'furn_bench') {
      return (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.3, 0.12, 0.55]} />
            <meshStandardMaterial color="#E0AB68" />
          </mesh>
          <mesh position={[0, 0.65, -0.22]} castShadow>
            <boxGeometry args={[1.3, 0.42, 0.1]} />
            <meshStandardMaterial color="#D69C56" />
          </mesh>
          <mesh position={[-0.5, 0.18, 0]}>
            <boxGeometry args={[0.12, 0.35, 0.45]} />
            <meshStandardMaterial color="#7C4F25" />
          </mesh>
          <mesh position={[0.5, 0.18, 0]}>
            <boxGeometry args={[0.12, 0.35, 0.45]} />
            <meshStandardMaterial color="#7C4F25" />
          </mesh>
        </group>
      );
    }
    // 科目通關紀念獎盃 (trophy_*)
    const colorMap: Record<string, string> = {
      trophy_chinese: '#FF6B8B',
      trophy_english: '#479BFF',
      trophy_math: '#FFBE2E',
      trophy_social: '#5AC476',
      trophy_science: '#9370F0',
    };
    const tColor = colorMap[item.itemId] || '#FFD23F';
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.38, 0.4, 16]} />
          <meshStandardMaterial color="#594025" />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <octahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial color={tColor} emissive={tColor} emissiveIntensity={0.45} metalness={0.35} roughness={0.2} />
        </mesh>
      </group>
    );
  };

  return (
    <group
      position={[item.x, 0, item.z]}
      rotation={[0, item.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {renderShape()}
      {selected && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.75, 0.92, 24]} />
          <meshBasicMaterial color="#FFE252" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

// 個人夢幻島嶼浮動基地模型
const IslandStage: React.FC<{
  layout: IslandLayout;
  appearance: CharacterAppearance;
  selectedInstanceId: string | null;
  onSelectInstance: (id: string) => void;
  onPlaceOrMoveTo: (x: number, z: number) => void;
}> = ({ layout, appearance, selectedInstanceId, onSelectInstance, onPlaceOrMoveTo }) => {
  const islandRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (islandRef.current) {
      islandRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.06;
    }
  });

  const groundColor =
    layout.groundTheme === 'starlight'
      ? '#A3A8F5'
      : layout.groundTheme === 'beach'
      ? '#F7DC9C'
      : '#82D478';

  return (
    <group ref={islandRef}>
      {/* 浮空島底部岩石（頂面徹底壓低在 y=-0.45 以下，避免與草坪產生重疊閃爍 Z-Fighting） */}
      <mesh position={[0, -2.55, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[7.15, 4.2, 24]} />
        <meshStandardMaterial color="#9C846E" roughness={0.92} />
      </mesh>
      <mesh
        position={[0, -0.25, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onPlaceOrMoveTo(Math.round(e.point.x * 2) / 2, Math.round(e.point.z * 2) / 2);
        }}
      >
        <cylinderGeometry args={[7.8, 7.35, 0.5, 48]} />
        <meshStandardMaterial color={groundColor} roughness={0.82} />
      </mesh>
      {/* 島嶼邊緣可愛圓石圍邊 */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.72, 0.14, 10, 48]} />
        <meshStandardMaterial color="#F7E6C4" roughness={0.75} />
      </mesh>

      {/* 玩家專屬可愛夢想城堡小屋（呼應參考圖白牆藍頂塔尖與金色裝飾風格） */}
      <group position={[0, 0, -2.5]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 2.7, 3.1]} />
          <meshStandardMaterial color={layout.houseWallColor} roughness={0.62} />
        </mesh>
        <mesh position={[0, 3.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.2, 2.0, 4]} />
          <meshStandardMaterial color={layout.houseRoofColor} roughness={0.4} />
        </mesh>
        {/* 右側精靈鐘樓小尖塔 */}
        <group position={[2.25, 0, -0.35]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.82, 3.7, 16]} />
            <meshStandardMaterial color={layout.houseWallColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 4.3, 0]} castShadow>
            <coneGeometry args={[0.98, 1.65, 16]} />
            <meshStandardMaterial color={layout.houseRoofColor} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.22, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#FFE154" emissive="#FFA800" emissiveIntensity={0.45} />
          </mesh>
        </group>
        {/* 金框夢幻拱門與發光圓窗 */}
        <mesh position={[0, 0.88, 1.57]}>
          <capsuleGeometry args={[0.52, 0.85, 8, 14]} />
          <meshStandardMaterial color="#A86932" />
        </mesh>
        <mesh position={[0, 2.95, 1.05]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#FFE354" emissive="#FFA800" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-1.12, 1.5, 1.57]}>
          <circleGeometry args={[0.36, 16]} />
          <meshStandardMaterial color="#FFE98A" emissive="#FFBA26" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[1.12, 1.5, 1.57]}>
          <circleGeometry args={[0.36, 16]} />
          <meshStandardMaterial color="#FFE98A" emissive="#FFBA26" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* 島嶼周圍粉櫻花樹、翠綠大樹、藍水晶路燈與天空夢幻瀑布島嶼 */}
      <SakuraTree3D position={[-5.6, 0, -3.2]} scale={0.72} />
      <FairyOakTree3D position={[5.6, 0, -3.2]} scale={0.72} />
      <CrystalGardenLamp3D position={[-3.4, 0, 1.8]} />
      <CrystalGardenLamp3D position={[3.4, 0, 1.8]} />
      <WaterfallSkyIsland3D position={[-13.5, 3.6, -12.5]} scale={0.78} phase={0.8} withTower />
      <WaterfallSkyIsland3D position={[13.5, 4.2, -11.5]} scale={0.74} phase={2.4} withTower={false} />
      <CandyAirship3D position={[9.2, 6.8, -11.5]} scale={0.68} />

      {/* 玩家角色在自家門前歡迎 */}
      <ChibiBeanMascot appearance={appearance} position={[0, 0, 0.4]} scale={0.92} isBouncing />

      {/* 已放置的家具與學習成就獎盃 */}
      {layout.placedItems.map((item) => (
        <IslandItemMesh
          key={item.instanceId}
          item={item}
          selected={selectedInstanceId === item.instanceId}
          onSelect={() => onSelectInstance(item.instanceId)}
        />
      ))}
    </group>
  );
};

export const DreamIsland3D: React.FC<{
  layout: IslandLayout;
  appearance: CharacterAppearance;
  selectedInstanceId: string | null;
  onSelectInstance: (id: string) => void;
  onPlaceOrMoveTo: (x: number, z: number) => void;
}> = (props) => {
  return (
    <Canvas shadows camera={{ position: [0, 6.2, 11.5], fov: 46 }}>
      <color attach="background" args={['#7EC8FF']} />
      <ambientLight intensity={0.62} color="#FFFDF5" />
      <hemisphereLight args={['#FFFDF0', '#96D48A', 1.0]} />
      <directionalLight position={[9, 15, 10]} intensity={1.25} castShadow shadow-bias={-0.0008} />
      <Suspense fallback={null}>
        <IslandStage {...props} />
        <OrbitControls enablePan={false} minDistance={6.5} maxDistance={18} maxPolarAngle={Math.PI * 0.46} />
      </Suspense>
    </Canvas>
  );
};
