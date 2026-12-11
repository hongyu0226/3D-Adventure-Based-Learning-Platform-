import React from 'react';

/** 帽子與頭飾 3D 元件（已對齊蛋仔新頭頂高度 y ≈ 1.42） */
export const MascotHatLayer: React.FC<{ hatId: string }> = ({ hatId }) => {
  if (!hatId || hatId === 'hat_none') return null;

  return (
    <group position={[0, 0.08, 0]}>
      {(() => {
        switch (hatId) {
    case 'hat_explorer_blue':
      return (
        <group position={[0, 1.35, 0]} rotation={[-0.08, 0, 0]}>
          <mesh scale={[1.1, 0.16, 1.1]} castShadow>
            <cylinderGeometry args={[0.62, 0.66, 0.4, 28]} />
            <meshStandardMaterial color="#3F7FE0" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.45, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#5898F5" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.44, 0.032, 10, 28]} />
            <meshStandardMaterial color="#FFD645" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, 0.43]}>
            <octahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial color="#FFE659" emissive="#FFB300" emissiveIntensity={0.3} />
          </mesh>
        </group>
      );

    case 'hat_wizard_star':
      return (
        <group position={[0, 1.33, 0]} rotation={[-0.1, 0, 0.06]}>
          <mesh scale={[1.15, 0.14, 1.15]} castShadow>
            <cylinderGeometry args={[0.65, 0.68, 0.35, 28]} />
            <meshStandardMaterial color="#4A63CA" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.36, -0.02]} rotation={[-0.12, 0, 0]} castShadow>
            <coneGeometry args={[0.42, 0.72, 24]} />
            <meshStandardMaterial color="#5D77E5" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.41, 0.03, 10, 24]} />
            <meshStandardMaterial color="#FFD74B" />
          </mesh>
        </group>
      );

    case 'hat_math_crown':
      return (
        <group position={[0, 1.4, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.24, 0.22, 6]} />
            <meshStandardMaterial color="#FFD236" metalness={0.4} roughness={0.25} emissive="#FFA600" emissiveIntensity={0.2} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(ang) * 0.26, 0.15, Math.sin(ang) * 0.26]}>
                <coneGeometry args={[0.06, 0.16, 8]} />
                <meshStandardMaterial color="#FFE666" metalness={0.45} roughness={0.2} />
              </mesh>
            );
          })}
        </group>
      );

    case 'hat_pink_bow':
      return (
        <group position={[0, 1.05, 0]}>
          <mesh>
            <torusGeometry args={[0.6, 0.055, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#FF6388" roughness={0.35} />
          </mesh>
          <mesh position={[-0.6, -0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 16]} />
            <meshStandardMaterial color="#FF4E78" />
          </mesh>
          <mesh position={[0.6, -0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 16]} />
            <meshStandardMaterial color="#FF4E78" />
          </mesh>
          <mesh position={[-0.17, 0.56, 0.06]} rotation={[0, 0, -Math.PI / 2 - 0.2]}>
            <coneGeometry args={[0.14, 0.24, 14]} />
            <meshStandardMaterial color="#FF7DA0" roughness={0.45} />
          </mesh>
          <mesh position={[0.17, 0.56, 0.06]} rotation={[0, 0, Math.PI / 2 + 0.2]}>
            <coneGeometry args={[0.14, 0.24, 14]} />
            <meshStandardMaterial color="#FF7DA0" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.57, 0.07]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color="#FF5C88" roughness={0.4} />
          </mesh>
        </group>
      );

    case 'hat_english_headphones':
      return (
        <group position={[0, 1.02, 0]}>
          <mesh>
            <torusGeometry args={[0.62, 0.06, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#4D8FE8" roughness={0.3} />
          </mesh>
          <mesh position={[-0.62, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.13, 18]} />
            <meshStandardMaterial color="#3873C9" />
          </mesh>
          <mesh position={[0.62, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.13, 18]} />
            <meshStandardMaterial color="#3873C9" />
          </mesh>
        </group>
      );

    case 'hat_science_goggles':
      return (
        <group position={[0, 1.24, 0.36]} rotation={[-0.35, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.04, 10, 24]} />
            <meshStandardMaterial color="#6748B5" />
          </mesh>
          <mesh position={[-0.17, 0.04, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.09, 16]} />
            <meshStandardMaterial color="#D8EEFF" roughness={0.1} metalness={0.2} />
          </mesh>
          <mesh position={[0.17, 0.04, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.09, 16]} />
            <meshStandardMaterial color="#D8EEFF" roughness={0.1} metalness={0.2} />
          </mesh>
        </group>
      );

    case 'hat_shiro_ears':
      return (
        <group position={[0, 1.08, 0]}>
          {/* 白色髮箍主帶 */}
          <mesh>
            <torusGeometry args={[0.58, 0.055, 12, 26, Math.PI]} />
            <meshStandardMaterial color="#FFFDFB" roughness={0.5} />
          </mesh>
          {/* 左／右軟萌垂垂白耳朵 */}
          <mesh position={[-0.62, 0.05, 0]} rotation={[0, 0, 0.45]} scale={[0.9, 1.55, 0.7]}>
            <capsuleGeometry args={[0.12, 0.22, 8, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
          <mesh position={[0.62, 0.05, 0]} rotation={[0, 0, -0.45]} scale={[0.9, 1.55, 0.7]}>
            <capsuleGeometry args={[0.12, 0.22, 8, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
        </group>
      );

    case 'hat_kindergarten_blue':
      return (
        <group position={[0, 1.32, 0.02]} rotation={[-0.12, 0, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.49, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#4580EE" roughness={0.45} />
          </mesh>
          {/* 前方鴨舌帽檐 */}
          <mesh position={[0, 0.02, 0.34]} rotation={[0.15, 0, 0]} scale={[1.1, 0.22, 0.9]}>
            <cylinderGeometry args={[0.36, 0.42, 0.14, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9]} />
            <meshStandardMaterial color="#386FD4" roughness={0.45} />
          </mesh>
          {/* 正面金黃圓鈕釦 */}
          <mesh position={[0, 0.22, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.05, 16]} />
            <meshStandardMaterial color="#FFD53D" roughness={0.25} />
          </mesh>
        </group>
      );

    case 'hat_straw_red':
      return (
        <group position={[0, 1.36, 0]} rotation={[-0.08, 0, 0]}>
          <mesh scale={[1.18, 0.12, 1.18]} castShadow>
            <cylinderGeometry args={[0.66, 0.7, 0.32, 28]} />
            <meshStandardMaterial color="#F5D05B" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.39, 0.45, 0.26, 24]} />
            <meshStandardMaterial color="#F7D76B" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.44, 0.045, 10, 26]} />
            <meshStandardMaterial color="#E63B48" roughness={0.4} />
          </mesh>
        </group>
      );

    case 'hat_safari_explorer':
      return (
        <group position={[0, 1.36, 0]} rotation={[-0.08, 0, 0]}>
          <mesh scale={[1.15, 0.16, 1.15]} castShadow>
            <cylinderGeometry args={[0.66, 0.7, 0.34, 28]} />
            <meshStandardMaterial color="#DFC072" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.46, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#EAD189" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.45, 0.036, 10, 26]} />
            <meshStandardMaterial color="#8A5830" roughness={0.55} />
          </mesh>
          {/* 雙金星裝飾 */}
          <mesh position={[-0.14, 0.24, 0.41]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#FFE14A" emissive="#FFA600" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0.14, 0.24, 0.41]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#FFE14A" emissive="#FFA600" emissiveIntensity={0.25} />
          </mesh>
        </group>
      );

    case 'hat_pink_beret':
      return (
        <group position={[0.04, 1.39, -0.02]} rotation={[-0.08, 0, -0.15]}>
          <mesh scale={[1.2, 0.55, 1.2]} castShadow>
            <sphereGeometry args={[0.46, 24, 18]} />
            <meshStandardMaterial color="#FF98BE" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.1, 8]} />
            <meshStandardMaterial color="#FF689B" />
          </mesh>
          {/* 側邊粉色小蝴蝶結 */}
          <mesh position={[0.4, 0.04, 0.22]} rotation={[0, 0.4, 0.2]}>
            <boxGeometry args={[0.18, 0.1, 0.06]} />
            <meshStandardMaterial color="#FF5C93" />
          </mesh>
        </group>
      );

    case 'hat_ice_crown':
      return (
        <group position={[0, 1.38, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.045, 10, 24]} />
            <meshStandardMaterial color="#8CD6FF" metalness={0.35} roughness={0.2} />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (i / 8) * Math.PI * 2;
            const isFront = i === 2 || i === 6;
            const h = i === 2 ? 0.34 : isFront ? 0.26 : 0.2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 0.36, h * 0.45, Math.sin(ang) * 0.36]}
              >
                <coneGeometry args={[0.065, h, 6]} />
                <meshStandardMaterial
                  color="#B8EDFF"
                  emissive="#58C4FF"
                  emissiveIntensity={0.35}
                  transparent
                  opacity={0.92}
                />
              </mesh>
            );
          })}
        </group>
      );

    case 'hat_archmage_moon':
      return (
        <group position={[0, 1.34, 0]} rotation={[-0.1, 0, 0.06]}>
          <mesh scale={[1.2, 0.14, 1.2]} castShadow>
            <cylinderGeometry args={[0.68, 0.72, 0.34, 28]} />
            <meshStandardMaterial color="#6746C4" roughness={0.45} />
          </mesh>
          <mesh position={[-0.04, 0.38, -0.02]} rotation={[-0.14, 0, 0.12]} castShadow>
            <coneGeometry args={[0.42, 0.78, 24]} />
            <meshStandardMaterial color="#7B56DE" roughness={0.45} />
          </mesh>
          {/* 前方金色新月與星星 */}
          <mesh position={[0, 0.25, 0.36]} rotation={[0, 0, -0.4]}>
            <torusGeometry args={[0.1, 0.03, 8, 16, Math.PI * 1.3]} />
            <meshStandardMaterial color="#FFE154" emissive="#FFA800" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.14, 0.32, 0.35]}>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#FFE866" emissive="#FFB300" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );

    case 'hat_forest_hood':
      return (
        <group position={[0, 1.15, -0.04]}>
          {/* 翠綠樹葉兜帽 */}
          <mesh position={[0, 0.12, 0]} scale={[1.08, 0.92, 1.08]} castShadow>
            <sphereGeometry args={[0.64, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#4EAD58" roughness={0.55} />
          </mesh>
          {/* 可愛樹枝與黃色小蝴蝶 */}
          <mesh position={[0.48, 0.45, 0.1]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.028, 0.04, 0.34, 8]} />
            <meshStandardMaterial color="#7C5230" roughness={0.75} />
          </mesh>
          <mesh position={[0.25, 0.62, 0.32]} rotation={[0.2, 0.3, -0.2]} scale={[1.4, 0.9, 0.3]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#FFEB54" emissive="#FFD024" emissiveIntensity={0.25} />
          </mesh>
        </group>
      );

    case 'hat_knight_plume':
      return (
        <group position={[0, 1.24, 0]}>
          {/* 精鋼頭盔本體 */}
          <mesh position={[0, 0.06, -0.02]} castShadow>
            <sphereGeometry args={[0.6, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#BAC4D4" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* 金色頭盔飾帶 */}
          <mesh position={[0, 0.08, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.58, 0.038, 10, 26]} />
            <meshStandardMaterial color="#FFD048" metalness={0.45} roughness={0.25} />
          </mesh>
          {/* 頭頂鮮紅羽毛冠翎 */}
          <mesh position={[0, 0.52, -0.06]} rotation={[0.35, 0, 0]} scale={[0.5, 1, 1.7]}>
            <sphereGeometry args={[0.2, 14, 14]} />
            <meshStandardMaterial color="#E63C44" roughness={0.45} />
          </mesh>
        </group>
      );

    case 'hat_angel_halo':
      return (
        <group position={[0, 1.66, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.35, 0.045, 14, 32]} />
            <meshStandardMaterial color="#FFE36E" emissive="#FFB800" emissiveIntensity={0.65} />
          </mesh>
        </group>
      );

    case 'hat_space_helmet':
      return (
        <group position={[0, 1.06, 0.02]}>
          {/* 開放式白色太空頭盔後殼與頭頂護罩（完全不遮擋可愛五官！） */}
          <mesh position={[0, 0.06, -0.04]} rotation={[-0.25, 0, 0]} castShadow>
            <sphereGeometry args={[0.68, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.26} metalness={0.14} />
          </mesh>
          {/* 頭盔前緣亮藍描邊框 */}
          <mesh position={[0, 0.25, 0.24]} rotation={[0.45, 0, 0]}>
            <torusGeometry args={[0.58, 0.042, 10, 28, Math.PI]} />
            <meshStandardMaterial color="#3B82F6" roughness={0.25} metalness={0.35} />
          </mesh>
          {/* 上掀式晶藍星際護目鏡（翻開於額頭上方，酷炫又不擋臉） */}
          <mesh position={[0, 0.44, 0.36]} rotation={[-0.45, 0, 0]} scale={[1.15, 0.48, 0.65]}>
            <sphereGeometry args={[0.38, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0EA5E9"
              emissiveIntensity={0.45}
              transparent
              opacity={0.78}
              roughness={0.1}
              metalness={0.3}
              depthWrite={false}
            />
          </mesh>
          {/* 兩側星際通訊耳罩與發光指示燈 */}
          {([-1, 1] as const).map((dir) => (
            <group key={dir} position={[dir * 0.66, 0.02, -0.02]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.17, 0.17, 0.12, 16]} />
                <meshStandardMaterial color="#2563EB" roughness={0.3} metalness={0.35} />
              </mesh>
              <mesh position={[dir * 0.07, 0, 0]}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.8} />
              </mesh>
            </group>
          ))}
          {/* 頭頂星際接收天線 */}
          <mesh position={[0.24, 0.72, -0.06]} rotation={[0, 0, -0.2]}>
            <cylinderGeometry args={[0.022, 0.028, 0.32, 8]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.65} />
          </mesh>
          <mesh position={[0.28, 0.9, -0.06]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.95} />
          </mesh>
        </group>
      );

    case 'hat_idol_headphones':
      return (
        <group position={[0, 1.04, 0]}>
          <mesh>
            <torusGeometry args={[0.63, 0.06, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#A874FF" roughness={0.3} />
          </mesh>
          <mesh position={[-0.63, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.21, 0.14, 18]} />
            <meshStandardMaterial color="#8E56F0" />
          </mesh>
          <mesh position={[0.63, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.21, 0.14, 18]} />
            <meshStandardMaterial color="#8E56F0" />
          </mesh>
          {/* 側耳機星星亮燈 */}
          <mesh position={[-0.71, -0.08, 0]}>
            <octahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color="#FFE354" emissive="#FFBA00" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.71, -0.08, 0]}>
            <octahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color="#FFE354" emissive="#FFBA00" emissiveIntensity={0.45} />
          </mesh>
        </group>
      );

    case 'hat_alchemist_goggles':
      return (
        <group position={[0, 1.34, 0]}>
          {/* 草綠色貝雷帽 */}
          <mesh scale={[1.18, 0.52, 1.18]} castShadow>
            <sphereGeometry args={[0.48, 24, 16]} />
            <meshStandardMaterial color="#64A858" roughness={0.55} />
          </mesh>
          {/* 額前大藍光煉金護目鏡 */}
          <group position={[0, -0.06, 0.42]} rotation={[-0.25, 0, 0]}>
            <mesh position={[-0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.1, 18]} />
              <meshStandardMaterial color="#58D4FF" emissive="#2BB8FF" emissiveIntensity={0.35} roughness={0.1} />
            </mesh>
            <mesh position={[0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.1, 18]} />
              <meshStandardMaterial color="#58D4FF" emissive="#2BB8FF" emissiveIntensity={0.35} roughness={0.1} />
            </mesh>
          </group>
        </group>
      );

    case 'hat_dark_monarch':
      return (
        <group position={[0, 1.16, -0.02]}>
          {/* 黑金熊耳兜帽 */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <sphereGeometry args={[0.62, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#2C2B3B" roughness={0.5} />
          </mesh>
          {/* 雙熊耳朵 */}
          <mesh position={[-0.44, 0.45, 0]}>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshStandardMaterial color="#2C2B3B" roughness={0.5} />
          </mesh>
          <mesh position={[0.44, 0.45, 0]}>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshStandardMaterial color="#2C2B3B" roughness={0.5} />
          </mesh>
          {/* 頂部迷你黃金皇冠 */}
          <mesh position={[0, 0.56, 0.05]}>
            <cylinderGeometry args={[0.21, 0.16, 0.16, 6]} />
            <meshStandardMaterial color="#FFD236" metalness={0.45} roughness={0.22} />
          </mesh>
        </group>
      );

    case 'hat_diver_goggles':
      return (
        <group position={[0, 1.3, 0]}>
          {/* 海洋潛水藍色帽兜 */}
          <mesh position={[0, -0.04, -0.02]} castShadow>
            <sphereGeometry args={[0.56, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#4BC5E8" roughness={0.4} />
          </mesh>
          {/* 額前雙眼蛙鏡＋粉色扇貝裝飾 */}
          <group position={[0, 0.02, 0.44]} rotation={[-0.25, 0, 0]}>
            <mesh position={[-0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.09, 16]} />
              <meshStandardMaterial color="#A8F0FF" roughness={0.1} />
            </mesh>
            <mesh position={[0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.09, 16]} />
              <meshStandardMaterial color="#A8F0FF" roughness={0.1} />
            </mesh>
          </group>
          <mesh position={[0.42, 0.12, 0.25]} rotation={[0, 0.3, -0.3]} scale={[1.1, 1, 0.4]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#FFB8C8" roughness={0.4} />
          </mesh>
        </group>
      );

        case 'hat_ninja_headband':
          // 隱密忍者暗影：深靛青護額頭帶＋銀色徽章護片＋雙條緋紅飄帶
          return (
            <group>
              <mesh position={[0, 1.07, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.625, 0.055, 10, 32]} />
                <meshStandardMaterial color="#1F2847" roughness={0.55} />
              </mesh>
              <mesh position={[0, 1.09, 0.635]} castShadow>
                <boxGeometry args={[0.34, 0.14, 0.04]} />
                <meshStandardMaterial color="#CFD8E3" metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh position={[0, 1.09, 0.66]}>
                <octahedronGeometry args={[0.042, 0]} />
                <meshStandardMaterial color="#E63946" emissive="#B91C1C" emissiveIntensity={0.3} />
              </mesh>
              {/* 背後飄動緋紅頭帶緞尾 */}
              <mesh position={[-0.12, 1.01, -0.68]} rotation={[-0.42, -0.25, 0.28]} castShadow>
                <boxGeometry args={[0.08, 0.36, 0.025]} />
                <meshStandardMaterial color="#E63946" roughness={0.5} />
              </mesh>
              <mesh position={[0.12, 0.98, -0.69]} rotation={[-0.52, 0.25, -0.32]} castShadow>
                <boxGeometry args={[0.08, 0.42, 0.025]} />
                <meshStandardMaterial color="#E63946" roughness={0.5} />
              </mesh>
            </group>
          );

        case 'hat_panda_ears':
          // 祥瑞功夫熊貓：圓滾滾炭黑絨毛熊貓耳＋斜戴青翠竹葉髮夾
          return (
            <group>
              {([-0.44, 0.44] as const).map((x, idx) => (
                <group key={x} position={[x, 1.32, 0.04]} rotation={[0, 0, idx === 0 ? 0.28 : -0.28]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.185, 14, 14]} />
                    <meshStandardMaterial color="#23272F" roughness={0.75} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.13]} scale={[0.9, 0.9, 0.4]}>
                    <sphereGeometry args={[0.1, 10, 10]} />
                    <meshStandardMaterial color="#FAD4DE" roughness={0.65} />
                  </mesh>
                </group>
              ))}
              {/* 頭頂翡翠竹葉裝飾 */}
              <group position={[0.24, 1.36, 0.22]} rotation={[0.2, 0.3, -0.45]}>
                <mesh scale={[0.42, 1.35, 0.16]} castShadow>
                  <sphereGeometry args={[0.12, 10, 10]} />
                  <meshStandardMaterial color="#43B96E" roughness={0.42} />
                </mesh>
                <mesh position={[-0.08, -0.04, 0]} rotation={[0, 0, 0.55]} scale={[0.35, 1.05, 0.14]}>
                  <sphereGeometry args={[0.1, 10, 10]} />
                  <meshStandardMaterial color="#2D9C56" roughness={0.45} />
                </mesh>
              </group>
            </group>
          );

        case 'hat_pirate_captain':
          // 黃金海盜船長：黑金鑲邊船長帽＋緋紅飾帶＋金色徽章＋紅羽裝飾
          return (
            <group position={[0, 1.24, 0.01]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.74, 0.72, 0.06, 20]} />
                <meshStandardMaterial color="#1E202B" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.032, 0]}>
                <torusGeometry args={[0.73, 0.025, 8, 28]} />
                <meshStandardMaterial color="#F2C14E" metalness={0.65} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.17, -0.02]} castShadow>
                <cylinderGeometry args={[0.4, 0.48, 0.28, 18]} />
                <meshStandardMaterial color="#252836" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.08, -0.02]}>
                <cylinderGeometry args={[0.48, 0.49, 0.075, 18]} />
                <meshStandardMaterial color="#D93848" roughness={0.45} />
              </mesh>
              {/* 金色船徽 */}
              <mesh position={[0, 0.18, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.035, 12]} />
                <meshStandardMaterial color="#FFD166" metalness={0.72} roughness={0.24} />
              </mesh>
              {/* 左側緋紅長羽飾 */}
              <mesh position={[-0.46, 0.25, -0.06]} rotation={[-0.25, 0.2, 0.58]} scale={[0.32, 1.35, 0.14]} castShadow>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial color="#EF476F" roughness={0.45} />
              </mesh>
            </group>
          );

        case 'hat_cyber_visor':
          // 未來霓虹機甲：鈦金電競貓耳頭戴＋半透明青藍全息發光護目鏡
          return (
            <group>
              {/* 頭頂鈦銀弧形頭箍 */}
              <mesh position={[0, 0.88, 0.02]} castShadow>
                <torusGeometry args={[0.66, 0.042, 10, 24, Math.PI]} />
                <meshStandardMaterial color="#2A324B" metalness={0.7} roughness={0.25} />
              </mesh>
              {/* 雙側電競耳罩 */}
              {([-0.63, 0.63] as const).map((x) => (
                <group key={x} position={[x, 0.96, 0.02]}>
                  <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.15, 0.15, 0.08, 14]} />
                    <meshStandardMaterial color="#1E2438" metalness={0.65} roughness={0.3} />
                  </mesh>
                  <mesh position={[x > 0 ? 0.045 : -0.045, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <torusGeometry args={[0.09, 0.02, 8, 18]} />
                    <meshStandardMaterial color="#00F5FF" emissive="#00E5FF" emissiveIntensity={0.9} />
                  </mesh>
                </group>
              ))}
              {/* 全息發光機械貓耳 */}
              {([-0.38, 0.38] as const).map((x, idx) => (
                <group key={x} position={[x, 1.38, 0.04]} rotation={[0, 0, idx === 0 ? 0.35 : -0.35]}>
                  <mesh castShadow>
                    <coneGeometry args={[0.12, 0.24, 4]} />
                    <meshStandardMaterial color="#262E45" metalness={0.75} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.05]}>
                    <coneGeometry args={[0.065, 0.16, 4]} />
                    <meshStandardMaterial color="#00F5FF" emissive="#00D9FF" emissiveIntensity={0.8} />
                  </mesh>
                </group>
              ))}
              {/* 弧形半透明電光藍護目鏡 */}
              <mesh position={[0, 0.97, 0.12]} rotation={[0.08, 0, 0]}>
                <cylinderGeometry args={[0.58, 0.58, 0.19, 24, 1, true, -0.82, 1.64]} />
                <meshStandardMaterial
                  color="#38F2FF"
                  emissive="#00E5FF"
                  emissiveIntensity={0.65}
                  transparent
                  opacity={0.58}
                  roughness={0.12}
                  side={2}
                />
              </mesh>
            </group>
          );

        case 'hat_dino_crest':
          // 萌萌侏羅紀恐龍：頭頂柔絨三連發橙橘恐龍背鰭角棘＋側臉小鰭
          return (
            <group>
              {[
                { y: 1.36, z: 0.32, rx: 0.38, s: 0.9 },
                { y: 1.43, z: -0.02, rx: 0.05, s: 1.08 },
                { y: 1.34, z: -0.36, rx: -0.38, s: 0.95 },
              ].map((sp, idx) => (
                <group key={idx} position={[0, sp.y, sp.z]} rotation={[sp.rx, 0, 0]} scale={sp.s}>
                  <mesh castShadow>
                    <coneGeometry args={[0.13, 0.28, 10]} />
                    <meshStandardMaterial color="#FF8E3C" roughness={0.45} />
                  </mesh>
                  <mesh position={[0, 0.1, 0]}>
                    <sphereGeometry args={[0.048, 8, 8]} />
                    <meshStandardMaterial color="#FFF3CC" roughness={0.5} />
                  </mesh>
                </group>
              ))}
              {/* 可愛小綠頭巾邊緣 */}
              <mesh position={[0, 1.18, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.56, 0.045, 8, 24]} />
                <meshStandardMaterial color="#52C472" roughness={0.6} />
              </mesh>
            </group>
          );

        case 'hat_chef_tall':
          // 五星甜點大主廚：挺拔褶皺高筒白色主廚帽＋紅白滾邊帽箍
          return (
            <group position={[0, 1.24, 0.01]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.45, 0.48, 0.2, 20]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.08, 0]}>
                <torusGeometry args={[0.48, 0.022, 8, 24]} />
                <meshStandardMaterial color="#E63946" roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.53, 0.45, 0.26, 18]} />
                <meshStandardMaterial color="#FAFAFA" roughness={0.5} />
              </mesh>
              {/* 蓬鬆雲朵主廚帽頂 */}
              {[
                [0, 0.38, 0, 0.34],
                [-0.24, 0.33, 0.16, 0.24],
                [0.24, 0.33, 0.16, 0.24],
                [-0.22, 0.33, -0.18, 0.24],
                [0.22, 0.33, -0.18, 0.24],
              ].map(([x, y, z, r], idx) => (
                <mesh key={idx} position={[x, y, z]} castShadow>
                  <sphereGeometry args={[r, 12, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
                </mesh>
              ))}
            </group>
          );

        case 'hat_dragon_horns':
          // 星辰神龍戰甲：赤金雙龍角＋中央熾炎龍冠額飾
          return (
            <group position={[0, 1.24, 0.02]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.5, 0.055, 10, 28]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.22} />
              </mesh>
              {([-1, 1] as const).map((dir) => (
                <group key={dir} position={[dir * 0.38, 0.18, -0.02]} rotation={[0.15, 0, -dir * 0.52]}>
                  <mesh castShadow>
                    <coneGeometry args={[0.1, 0.46, 10]} />
                    <meshStandardMaterial color="#FBBF24" metalness={0.58} roughness={0.25} />
                  </mesh>
                  <mesh position={[dir * 0.06, 0.16, 0]} rotation={[0, 0, -dir * 0.6]}>
                    <coneGeometry args={[0.045, 0.18, 8]} />
                    <meshStandardMaterial color="#FEF08A" metalness={0.5} roughness={0.25} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.14, 0.48]}>
                <octahedronGeometry args={[0.1, 0]} />
                <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.65} roughness={0.18} />
              </mesh>
            </group>
          );

        case 'hat_mermaid_crown':
          // 極光人魚公主：海藍珍珠珊瑚小王冠
          return (
            <group position={[0, 1.32, 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.38, 0.04, 10, 24]} />
                <meshStandardMaterial color="#67E8F9" metalness={0.45} roughness={0.2} />
              </mesh>
              {[-0.22, 0, 0.22].map((x, idx) => (
                <group key={idx} position={[x, idx === 1 ? 0.17 : 0.11, 0.24 - Math.abs(x) * 0.5]}>
                  <mesh castShadow>
                    <coneGeometry args={[0.06, idx === 1 ? 0.28 : 0.2, 8]} />
                    <meshStandardMaterial color={idx === 1 ? '#F472B6' : '#38BDF8'} emissive={idx === 1 ? '#EC4899' : '#0284C7'} emissiveIntensity={0.35} />
                  </mesh>
                  <mesh position={[0, idx === 1 ? 0.16 : 0.11, 0]}>
                    <sphereGeometry args={[0.042, 10, 10]} />
                    <meshStandardMaterial color="#FFFDF9" roughness={0.18} />
                  </mesh>
                </group>
              ))}
            </group>
          );

        case 'hat_steampunk_tophat':
          // 蒸汽龐克發明家：棕皮黃銅高禮帽＋雙鏡片護目鏡與小齒輪
          return (
            <group position={[0, 1.24, 0.02]}>
              <mesh position={[0, 0, 0]} castShadow>
                <cylinderGeometry args={[0.64, 0.64, 0.06, 24]} />
                <meshStandardMaterial color="#5C3317" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.26, 0]} castShadow>
                <cylinderGeometry args={[0.45, 0.42, 0.48, 22]} />
                <meshStandardMaterial color="#78350F" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.43, 0.04, 8, 24]} />
                <meshStandardMaterial color="#D97706" metalness={0.65} roughness={0.25} />
              </mesh>
              {/* 前額雙鏡片黃銅護目鏡 */}
              {([-0.14, 0.14] as const).map((x, idx) => (
                <group key={idx} position={[x, 0.14, 0.42]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.1, 0.1, 0.07, 16]} />
                    <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.072, 0.072, 0.02, 14]} />
                    <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.45} />
                  </mesh>
                </group>
              ))}
            </group>
          );

        case 'hat_vampire_crown':
          // 幻月吸血鬼伯爵：暗紫蝙蝠翼高冠禮帽＋血月紅寶石
          return (
            <group position={[0, 1.28, 0.02]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.56, 0.56, 0.05, 22]} />
                <meshStandardMaterial color="#1E1B2E" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.18, 0]} castShadow>
                <cylinderGeometry args={[0.38, 0.34, 0.34, 20]} />
                <meshStandardMaterial color="#2E1065" roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.36, 0.035, 8, 22]} />
                <meshStandardMaterial color="#DC2626" roughness={0.35} />
              </mesh>
              {/* 雙側立體小蝙蝠翼飾 */}
              {([-1, 1] as const).map((dir) => (
                <mesh key={dir} position={[dir * 0.46, 0.18, 0.06]} rotation={[0.1, 0, -dir * 0.45]} castShadow>
                  <boxGeometry args={[0.24, 0.16, 0.04]} />
                  <meshStandardMaterial color="#18181B" roughness={0.45} />
                </mesh>
              ))}
              <mesh position={[0, 0.14, 0.38]}>
                <octahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial color="#EF4444" emissive="#B91C1C" emissiveIntensity={0.6} />
              </mesh>
            </group>
          );

        case 'hat_butterfly_crown':
          // 幻蝶花仙子：粉綠精靈花環＋金色卷曲蝶觸角
          return (
            <group position={[0, 1.32, 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.42, 0.055, 10, 28]} />
                <meshStandardMaterial color="#34D399" roughness={0.35} />
              </mesh>
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const a = (idx / 6) * Math.PI * 2;
                return (
                  <mesh key={idx} position={[Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42]}>
                    <sphereGeometry args={[0.075, 10, 10]} />
                    <meshStandardMaterial color={idx % 2 === 0 ? '#F472B6' : '#FDE047'} roughness={0.3} />
                  </mesh>
                );
              })}
              {([-1, 1] as const).map((dir) => (
                <group key={dir} position={[dir * 0.16, 0.18, 0.12]} rotation={[0.25, 0, -dir * 0.3]}>
                  <mesh>
                    <cylinderGeometry args={[0.018, 0.018, 0.34, 8]} />
                    <meshStandardMaterial color="#FACC15" metalness={0.65} />
                  </mesh>
                  <mesh position={[0, 0.2, 0]}>
                    <sphereGeometry args={[0.052, 10, 10]} />
                    <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.65} />
                  </mesh>
                </group>
              ))}
            </group>
          );

        case 'hat_kitsune_ears':
          // 櫻花狐仙：雙立體白粉狐狸耳＋額頭櫻花金飾
          return (
            <group position={[0, 1.32, 0.04]}>
              {([-1, 1] as const).map((dir) => (
                <group key={dir} position={[dir * 0.34, 0.14, 0]} rotation={[0.08, 0, -dir * 0.28]}>
                  <mesh castShadow>
                    <coneGeometry args={[0.17, 0.44, 6]} />
                    <meshStandardMaterial color="#FFFDF7" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.06]}>
                    <coneGeometry args={[0.1, 0.28, 6]} />
                    <meshStandardMaterial color="#F9A8D4" roughness={0.4} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.06, 0.36]}>
                <octahedronGeometry args={[0.085, 0]} />
                <meshStandardMaterial color="#F43F5E" emissive="#FB7185" emissiveIntensity={0.55} />
              </mesh>
            </group>
          );

        case 'hat_unicorn_horn':
          // 獨角獸星夢：螺旋黃金獨角＋粉紫雙耳＋雲朵小冠
          return (
            <group position={[0, 1.32, 0.08]}>
              <mesh position={[0, 0.28, 0.1]} rotation={[0.25, 0, 0]} castShadow>
                <coneGeometry args={[0.095, 0.56, 12]} />
                <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.45} metalness={0.6} roughness={0.2} />
              </mesh>
              {([-1, 1] as const).map((dir) => (
                <mesh key={dir} position={[dir * 0.32, 0.12, -0.04]} rotation={[0.1, 0, -dir * 0.32]} castShadow>
                  <coneGeometry args={[0.13, 0.32, 8]} />
                  <meshStandardMaterial color="#E9D5FF" roughness={0.35} />
                </mesh>
              ))}
              {[-0.14, 0, 0.14].map((x, idx) => (
                <mesh key={idx} position={[x, 0.02, 0.24]}>
                  <sphereGeometry args={[0.07, 10, 10]} />
                  <meshStandardMaterial color={idx === 1 ? '#67E8F9' : '#F472B6'} />
                </mesh>
              ))}
            </group>
          );

        case 'hat_pharaoh_nemes':
          // 黃金法老王：金藍條紋法老頭巾＋聖蛇金冠
          return (
            <group position={[0, 1.25, 0]}>
              <mesh position={[0, 0.12, -0.04]} castShadow>
                <cylinderGeometry args={[0.52, 0.62, 0.38, 16]} />
                <meshStandardMaterial color="#FACC15" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.14, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.54, 0.045, 8, 24]} />
                <meshStandardMaterial color="#0284C7" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.22, 0.44]}>
                <octahedronGeometry args={[0.11, 0]} />
                <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.8} />
              </mesh>
            </group>
          );

        default:
          return null;
      }
      })()}
    </group>
  );
};
