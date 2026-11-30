import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

/** 粉紅夢幻櫻花樹（還原參考圖右上與廣場旁的浪漫櫻花樹造型） */
export const SakuraTree3D: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.38, 2.2, 10]} />
        <meshStandardMaterial color="#8A563C" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.85, 0]} castShadow>
        <sphereGeometry args={[1.45, 16, 14]} />
        <meshStandardMaterial color="#FFA8CE" roughness={0.78} />
      </mesh>
      <mesh position={[-1.0, 2.35, 0.45]} castShadow>
        <sphereGeometry args={[1.05, 14, 12]} />
        <meshStandardMaterial color="#FF92C2" roughness={0.78} />
      </mesh>
      <mesh position={[1.05, 2.45, -0.3]} castShadow>
        <sphereGeometry args={[1.1, 14, 12]} />
        <meshStandardMaterial color="#FFB8D8" roughness={0.78} />
      </mesh>
      <mesh position={[0.15, 3.55, 0.4]} castShadow>
        <sphereGeometry args={[0.92, 12, 12]} />
        <meshStandardMaterial color="#FFC7E2" roughness={0.78} />
      </mesh>
    </group>
  );
};

/** 圓潤翠綠魔法大樹（呼應參考圖青翠綠樹） */
export const FairyOakTree3D: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.36, 2.1, 10]} />
        <meshStandardMaterial color="#8A5736" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <sphereGeometry args={[1.42, 16, 14]} />
        <meshStandardMaterial color="#58BA68" roughness={0.8} />
      </mesh>
      <mesh position={[-0.95, 2.25, 0.35]} castShadow>
        <sphereGeometry args={[0.98, 12, 12]} />
        <meshStandardMaterial color="#4CA95C" roughness={0.8} />
      </mesh>
      <mesh position={[0.95, 2.3, -0.2]} castShadow>
        <sphereGeometry args={[1.02, 12, 12]} />
        <meshStandardMaterial color="#6FD07A" roughness={0.8} />
      </mesh>
    </group>
  );
};

/** 歐風藍水晶華麗路燈（呼應參考圖右下角的藍紫色發光玻璃路燈） */
export const CrystalGardenLamp3D: React.FC<{
  position: [number, number, number];
}> = ({ position }) => {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.72, 0.8, 0.72]} />
        <meshStandardMaterial color="#EADCCF" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 1.85, 12]} />
        <meshStandardMaterial color="#4B5B84" metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.7, 0]}>
        <boxGeometry args={[0.5, 0.56, 0.5]} />
        <meshStandardMaterial color="#D6F1FF" emissive="#6AC2FF" emissiveIntensity={1.25} />
      </mesh>
      <mesh position={[0, 3.12, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.42, 0.38, 4]} />
        <meshStandardMaterial color="#4A64C2" roughness={0.35} />
      </mesh>
    </group>
  );
};

/** 瀑布浮空奇蹟島（還原參考圖兩側帶瀑布流水的空中島嶼） */
export const WaterfallSkyIsland3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  phase?: number;
  withTower?: boolean;
}> = ({ position, scale = 1, phase = 0, withTower = true }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.6 + phase) * 0.35;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* 下方倒錐浮空岩石（頂面壓低在草坪下緣避免閃爍） */}
      <mesh position={[0, -2.4, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[3.4, 4.6, 12]} />
        <meshStandardMaterial color="#9A88A8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[3.65, 3.35, 0.72, 16]} />
        <meshStandardMaterial color="#6BC878" roughness={0.82} />
      </mesh>
      {/* 垂落到底的夢幻天藍瀑布 */}
      <mesh position={[0.4, -2.1, 3.05]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[1.05, 4.6, 0.28]} />
        <meshStandardMaterial color="#80D8FF" emissive="#4CB8FF" emissiveIntensity={0.38} transparent opacity={0.88} />
      </mesh>
      <mesh position={[0.4, 0.38, 2.2]}>
        <boxGeometry args={[1.08, 0.16, 1.8]} />
        <meshStandardMaterial color="#8CE2FF" emissive="#4CB8FF" emissiveIntensity={0.35} />
      </mesh>

      {/* 島上小城堡尖塔與樹木 */}
      {withTower ? (
        <group position={[-0.6, 0.36, -0.4]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.92, 1.05, 2.4, 14]} />
            <meshStandardMaterial color="#FAF2FC" />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <coneGeometry args={[1.25, 1.65, 14]} />
            <meshStandardMaterial color="#5A8DF5" />
          </mesh>
          <mesh position={[0, 3.95, 0]}>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#FFD54A" />
          </mesh>
        </group>
      ) : null}
      <FairyOakTree3D position={[1.4, 0.35, -0.6]} scale={0.75} />
      <SakuraTree3D position={[-1.6, 0.35, 0.8]} scale={0.65} />
    </group>
  );
};

/** 夢幻粉彩星願飛空艇（還原參考圖右上角粉藍條紋飛艇） */
export const CandyAirship3D: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(t * 0.75) * 0.48;
      ref.current.position.x = position[0] + Math.cos(t * 0.35) * 0.8;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh scale={[1.65, 1, 1]}>
        <sphereGeometry args={[1.65, 24, 18]} />
        <meshStandardMaterial color="#FF86AD" roughness={0.42} />
      </mesh>
      <mesh scale={[1.67, 0.45, 1.02]}>
        <sphereGeometry args={[1.65, 24, 14]} />
        <meshStandardMaterial color="#FFF4D8" roughness={0.45} />
      </mesh>
      <mesh position={[-2.6, 0.45, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.9, 1.1, 0.14]} />
        <meshStandardMaterial color="#64A8FF" />
      </mesh>
      <mesh position={[-2.6, -0.45, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.9, 1.1, 0.14]} />
        <meshStandardMaterial color="#64A8FF" />
      </mesh>
      <mesh position={[0, -2.2, 0]}>
        <boxGeometry args={[1.5, 0.68, 0.82]} />
        <meshStandardMaterial color="#B57A45" roughness={0.7} />
      </mesh>
    </group>
  );
};

/** 黃金星願夢幻主城堡（一比一重現參考圖頂端大星星拱門＋雙側瀑布＋藍紫圓頂城堡群） */
export const GrandStarCastle3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, -19.5], scale = 1 }) => {
  return (
    <group position={position} scale={scale}>
      {/* 高聳城堡岩壁平台底座 */}
      <mesh position={[0, 1.4, 1.2]} receiveShadow>
        <boxGeometry args={[28, 2.8, 8.5]} />
        <meshStandardMaterial color="#EFE3EC" roughness={0.72} />
      </mesh>
      <mesh position={[0, 2.9, 1.2]} receiveShadow>
        <boxGeometry args={[29, 0.35, 8.8]} />
        <meshStandardMaterial color="#78CE76" roughness={0.82} />
      </mesh>

      {/* 前方寬敞黃金王國大階梯 */}
      {[0, 1, 2, 3, 4].map((step) => (
        <mesh key={step} position={[0, 0.25 + step * 0.48, 6.8 - step * 0.72]} receiveShadow>
          <boxGeometry args={[9.2 - step * 0.4, 0.5, 1.1]} />
          <meshStandardMaterial color={step % 2 === 0 ? '#F9EFE4' : '#EFE0CE'} roughness={0.68} />
        </mesh>
      ))}

      {/* 階梯頂部最吸睛的「金色大星星發光拱門」 */}
      <group position={[0, 3.0, 5.2]}>
        <mesh position={[-2.6, 1.8, 0]} castShadow>
          <boxGeometry args={[1.1, 3.8, 1.1]} />
          <meshStandardMaterial color="#FFF6EE" />
        </mesh>
        <mesh position={[2.6, 1.8, 0]} castShadow>
          <boxGeometry args={[1.1, 3.8, 1.1]} />
          <meshStandardMaterial color="#FFF6EE" />
        </mesh>
        <mesh position={[0, 3.6, 0]}>
          <torusGeometry args={[2.6, 0.55, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#FFE29A" roughness={0.35} />
        </mesh>
        {/* 發光藍星魔法光幕＋正中央超大金色五角星星 */}
        <mesh position={[0, 2.2, -0.15]}>
          <circleGeometry args={[2.1, 24]} />
          <meshBasicMaterial color="#7AC6FF" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 2.35, 0.2]} scale={[1.25, 1.25, 0.45]}>
          <octahedronGeometry args={[1.4, 0]} />
          <meshStandardMaterial color="#FFE04D" emissive="#FFA800" emissiveIntensity={0.65} metalness={0.25} roughness={0.2} />
        </mesh>
        <Sparkles count={28} scale={[5.5, 4.5, 2]} size={4.5} color="#FFF08A" position={[0, 2.5, 0.5]} />
      </group>

      {/* 雙側夢幻天藍飛瀑與白色石拱橋 */}
      {([-8.5, 8.5] as const).map((sideX) => (
        <group key={`wf_${sideX}`} position={[sideX, 0, 5.1]}>
          <mesh position={[0, 1.45, 0.15]}>
            <boxGeometry args={[2.9, 3.0, 0.35]} />
            <meshStandardMaterial color="#75D4FF" emissive="#3FB4FF" emissiveIntensity={0.38} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.12, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.3, 20]} />
            <meshStandardMaterial color="#8CE2FF" emissive="#48B8FF" emissiveIntensity={0.3} />
          </mesh>
          {/* 石拱水橋 */}
          <mesh position={[sideX < 0 ? -3.4 : 3.4, 1.6, -0.3]} castShadow>
            <boxGeometry args={[4.4, 0.65, 1.6]} />
            <meshStandardMaterial color="#FAF2FC" />
          </mesh>
        </group>
      ))}

      {/* 主城堡核心雙層殿堂＋星光藍紫天文大圓頂 */}
      <group position={[0, 3.0, 0]}>
        <mesh position={[0, 2.4, 0]} castShadow>
          <cylinderGeometry args={[3.9, 4.3, 4.8, 28]} />
          <meshStandardMaterial color="#FFF8FC" roughness={0.55} />
        </mesh>
        <mesh position={[0, 5.2, 0]} castShadow>
          <sphereGeometry args={[4.0, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#5885F2" roughness={0.32} />
        </mesh>
        {/* 穹頂黃金腰帶 */}
        <mesh position={[0, 4.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.98, 0.22, 10, 32]} />
          <meshStandardMaterial color="#FFD554" metalness={0.3} roughness={0.28} />
        </mesh>
        <mesh position={[0, 9.7, 0]}>
          <coneGeometry args={[0.5, 1.8, 16]} />
          <meshStandardMaterial color="#FFD54D" metalness={0.3} roughness={0.25} />
        </mesh>
        <mesh position={[0, 10.9, 0]}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#FFE96B" emissive="#FFA800" emissiveIntensity={0.45} />
        </mesh>

        {/* 對稱六座高矮錯落藍紫尖頂塔樓 */}
        {[
          { x: -5.4, z: 1.0, h: 5.6, r: 1.7, c: '#658CF5' },
          { x: 5.4, z: 1.0, h: 5.6, r: 1.7, c: '#658CF5' },
          { x: -9.8, z: 1.8, h: 4.5, r: 1.45, c: '#7D95F8' },
          { x: 9.8, z: 1.8, h: 4.5, r: 1.45, c: '#7D95F8' },
          { x: -13.2, z: 2.2, h: 3.6, r: 1.25, c: '#8B9DF8' },
          { x: 13.2, z: 2.2, h: 3.6, r: 1.25, c: '#8B9DF8' },
        ].map((t, idx) => (
          <group key={idx} position={[t.x, 0, t.z]}>
            <mesh position={[0, t.h / 2, 0]} castShadow>
              <cylinderGeometry args={[t.r * 0.9, t.r, t.h, 18]} />
              <meshStandardMaterial color="#FCF6FD" roughness={0.55} />
            </mesh>
            <mesh position={[0, t.h + 1.4, 0]} castShadow>
              <coneGeometry args={[t.r * 1.25, 3.0, 20]} />
              <meshStandardMaterial color={t.c} roughness={0.35} />
            </mesh>
            <mesh position={[0, t.h + 3.05, 0]}>
              <sphereGeometry args={[0.24, 10, 10]} />
              <meshStandardMaterial color="#FFD248" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** 圖右上#3：巨型書本魔法學院（適合國語圖書館世界與主大廳左側） */
export const BookAcademyBuilding3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
}> = ({ position = [0, 0, 0], scale = 1, rotationY = 0 }) => {
  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      {/* 主校舍建築本體 */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 3.8, 4.2]} />
        <meshStandardMaterial color="#FFF6FA" roughness={0.55} />
      </mesh>
      {/* 雙層藍紫學院屋頂 */}
      <mesh position={[0, 4.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.4, 2.4, 4]} />
        <meshStandardMaterial color="#5880EB" roughness={0.38} />
      </mesh>
      {/* 屋頂正中央的巨大立體翻開書本！（完全還原參考圖右上書本建築） */}
      <group position={[0, 6.2, 0.2]} rotation={[0.28, 0, 0]}>
        <mesh position={[-0.75, 0, 0]} rotation={[0, 0, 0.25]} castShadow>
          <boxGeometry args={[1.55, 0.22, 1.85]} />
          <meshStandardMaterial color="#FFFDF5" />
        </mesh>
        <mesh position={[0.75, 0, 0]} rotation={[0, 0, -0.25]} castShadow>
          <boxGeometry args={[1.55, 0.22, 1.85]} />
          <meshStandardMaterial color="#FFFDF5" />
        </mesh>
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[3.15, 0.16, 1.95]} />
          <meshStandardMaterial color="#D98B42" />
        </mesh>
      </group>
      {/* 拱形木門與亮黃窗戶 */}
      <mesh position={[0, 1.15, 2.14]}>
        <capsuleGeometry args={[0.72, 1.1, 8, 14]} />
        <meshStandardMaterial color="#A86632" />
      </mesh>
      {[-2.2, 2.2].map((wx) => (
        <mesh key={wx} position={[wx, 2.2, 2.14]}>
          <boxGeometry args={[0.95, 1.4, 0.12]} />
          <meshStandardMaterial color="#FFE78F" emissive="#FFB836" emissiveIntensity={0.38} />
        </mesh>
      ))}
    </group>
  );
};

/** 圖右上#2：星空望遠鏡圓頂天文台（適合自然科學實驗島與主大廳右側） */
export const ObservatoryDomeBuilding3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
}> = ({ position = [0, 0, 0], scale = 1, rotationY = 0 }) => {
  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.1, 3.4, 4.0, 28]} />
        <meshStandardMaterial color="#FBF4FC" roughness={0.55} />
      </mesh>
      <mesh position={[0, 3.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.22, 0.22, 10, 28]} />
        <meshStandardMaterial color="#FFD35C" />
      </mesh>
      {/* 星光藍天文大圓頂 */}
      <mesh position={[0, 4.1, 0]} castShadow>
        <sphereGeometry args={[3.15, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#547AE8" roughness={0.32} />
      </mesh>
      {/* 伸向天際的大型黃銅星象望遠鏡 */}
      <group position={[1.3, 6.1, 0.4]} rotation={[0.2, 0.3, -0.58]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.58, 3.2, 16]} />
          <meshStandardMaterial color="#D9A84E" metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.5, 0.46, 0.42, 16]} />
          <meshStandardMaterial color="#75D8FF" emissive="#45B8FF" emissiveIntensity={0.4} />
        </mesh>
      </group>
      {/* 正面入口拱門 */}
      <mesh position={[0, 1.1, 3.35]}>
        <capsuleGeometry args={[0.75, 1.0, 8, 14]} />
        <meshStandardMaterial color="#9E6234" />
      </mesh>
    </group>
  );
};

/** 圖右上#4：夢幻星辰鐘樓城堡（適合英文冒險小鎮與數字廣場側翼） */
export const ClocktowerBuilding3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
}> = ({ position = [0, 0, 0], scale = 1, rotationY = 0 }) => {
  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 5.6, 3.6]} />
        <meshStandardMaterial color="#FCF6FA" roughness={0.55} />
      </mesh>
      <mesh position={[0, 7.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.8, 3.4, 4]} />
        <meshStandardMaterial color="#5C85F2" roughness={0.36} />
      </mesh>
      <mesh position={[0, 9.0, 0]}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFA800" emissiveIntensity={0.45} />
      </mesh>
      {/* 正面大時鐘盤與金框 */}
      <group position={[0, 4.3, 1.85]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.08, 1.08, 0.14, 24]} />
          <meshStandardMaterial color="#FFD554" />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.12, 24]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.25, 0.14]}>
          <boxGeometry args={[0.09, 0.55, 0.06]} />
          <meshStandardMaterial color="#3B4F8A" />
        </mesh>
        <mesh position={[0.25, 0, 0.14]}>
          <boxGeometry args={[0.45, 0.09, 0.06]} />
          <meshStandardMaterial color="#3B4F8A" />
        </mesh>
      </group>
      {/* 底部溪水小拱門與底座水池 */}
      <mesh position={[0, 0.12, 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.2, 20]} />
        <meshStandardMaterial color="#78D8FF" emissive="#45B8FF" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};
