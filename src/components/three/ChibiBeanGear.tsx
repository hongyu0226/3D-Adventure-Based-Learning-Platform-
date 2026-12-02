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
          {/* 太空衣領金屬圓環 */}
          <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56, 0.065, 12, 28]} />
            <meshStandardMaterial color="#4080E0" roughness={0.3} metalness={0.3} />
          </mesh>
          {/* 全景透明泡泡玻璃罩 */}
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.74, 28, 24]} />
            <meshStandardMaterial
              color="#D8F3FF"
              transparent
              opacity={0.28}
              roughness={0.05}
              metalness={0.15}
            />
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

        default:
          return null;
      }
      })()}
    </group>
  );
};

/** 身體胸前／臉部配件（已配合蛋仔粉嫩臉盤與胸口下緣位置微調） */
export const MascotBodyAccessoryLayer: React.FC<{ accessoryId: string }> = ({ accessoryId }) => {
  switch (accessoryId) {
    case 'acc_round_glasses':
      return (
        <group position={[0, 1.04, 0.61]} rotation={[-0.17, 0, 0]}>
          <mesh position={[-0.165, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 10, 24]} />
            <meshStandardMaterial color="#2E3D2F" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0.165, 0, 0]}>
            <torusGeometry args={[0.11, 0.015, 10, 24]} />
            <meshStandardMaterial color="#2E3D2F" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.12, 0.02, 0.02]} />
            <meshStandardMaterial color="#2E3D2F" />
          </mesh>
        </group>
      );

    case 'acc_star_cheek':
      return (
        <mesh position={[0.31, 0.92, 0.56]} rotation={[0, 0.45, 0]}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshStandardMaterial color="#FFE44D" emissive="#FFA800" emissiveIntensity={0.4} />
        </mesh>
      );

    case 'acc_bell_collar':
      return (
        <group position={[0, 0.65, 0.03]}>
          <mesh rotation={[Math.PI / 2 + 0.1, 0, 0]} scale={[1.05, 0.95, 1]}>
            <torusGeometry args={[0.56, 0.038, 10, 28]} />
            <meshStandardMaterial color="#3C8CE7" roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.07, 0.57]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial color="#FFD538" metalness={0.45} roughness={0.22} />
          </mesh>
        </group>
      );

    case 'acc_flower_pin':
      return (
        <group position={[0.22, 0.62, 0.57]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0]}>
                <sphereGeometry args={[0.038, 10, 10]} />
                <meshStandardMaterial color="#FF7CA8" />
              </mesh>
            );
          })}
          <mesh position={[0, 0, 0.02]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#FFE14F" />
          </mesh>
        </group>
      );

    case 'acc_red_bow':
      return (
        <group position={[0, 0.64, 0.58]}>
          <mesh position={[-0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.075, 0.14, 10]} />
            <meshStandardMaterial color="#EB3B4A" />
          </mesh>
          <mesh position={[0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.075, 0.14, 10]} />
            <meshStandardMaterial color="#EB3B4A" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#D42838" />
          </mesh>
        </group>
      );

    case 'acc_pirate_gear':
      // 黃金海盜船長：左眼金框黑皮獨眼罩＋斜掛綁帶（黃銅望遠鏡另於手持道具層渲染）
      return (
        <group>
          <group position={[-0.17, 1.045, 0.618]} rotation={[-0.17, 0.16, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.028, 16]} />
              <meshStandardMaterial color="#1D1F27" roughness={0.55} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]}>
              <torusGeometry args={[0.092, 0.014, 8, 20]} />
              <meshStandardMaterial color="#F2C14E" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
          <mesh position={[-0.1, 1.13, 0.61]} rotation={[-0.18, 0.08, -0.45]}>
            <boxGeometry args={[0.66, 0.025, 0.022]} />
            <meshStandardMaterial color="#1F222C" roughness={0.6} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
};

/** 手持配件（配合蛋仔垂臂厚實小拳頭位置 y = -0.25 握持） */
export const MascotHeldProp: React.FC<{ accessoryId: string; hand: 'left' | 'right' }> = ({
  accessoryId,
  hand,
}) => {
  if (hand === 'left') {
    if (accessoryId !== 'acc_star_shield') return null;
    return (
      <group position={[-0.14, -0.2, 0.16]} rotation={[0, -0.35, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]}>
          <cylinderGeometry args={[0.25, 0.25, 0.08, 18]} />
          <meshStandardMaterial color="#C83535" roughness={0.4} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.24, 0.035, 10, 22]} />
          <meshStandardMaterial color="#FFD045" metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh position={[-0.05, 0, 0]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#FFE866" emissive="#FFB800" emissiveIntensity={0.3} />
        </mesh>
      </group>
    );
  }

  // 右手手持道具（對齊下垂蛋仔小圓拳）
  return (
    <group position={[0.03, -0.24, 0.12]}>
      {(() => {
        switch (accessoryId) {
          case 'acc_magic_wand':
            return (
              <group position={[0.06, 0.12, 0.12]} rotation={[0.55, 0, -0.25]}>
                <mesh>
                  <cylinderGeometry args={[0.025, 0.032, 0.56, 10]} />
                  <meshStandardMaterial color="#D9A84E" roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.32, 0]}>
                  <sphereGeometry args={[0.1, 14, 14]} />
                  <meshStandardMaterial color="#C994FF" emissive="#A35EFF" emissiveIntensity={0.65} />
                </mesh>
              </group>
            );

          case 'acc_idol_mic':
            return (
              <group position={[0.05, 0.08, 0.1]} rotation={[0.6, 0, -0.2]}>
                <mesh>
                  <cylinderGeometry args={[0.03, 0.024, 0.26, 10]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.16, 0]}>
                  <sphereGeometry args={[0.075, 14, 14]} />
                  <meshStandardMaterial color="#A882FF" metalness={0.3} roughness={0.3} />
                </mesh>
              </group>
            );

          case 'acc_potion_flask':
            return (
              <group position={[0.05, 0.04, 0.1]}>
                <mesh>
                  <sphereGeometry args={[0.11, 14, 14]} />
                  <meshStandardMaterial color="#75F058" emissive="#44E02B" emissiveIntensity={0.5} />
                </mesh>
                <mesh position={[0, 0.12, 0]}>
                  <cylinderGeometry args={[0.035, 0.04, 0.1, 10]} />
                  <meshStandardMaterial color="#E6F8FF" transparent opacity={0.85} />
                </mesh>
              </group>
            );

          case 'acc_crayon_red':
            return (
              <group position={[0.05, 0.08, 0.1]} rotation={[0.55, 0, -0.3]}>
                <mesh>
                  <cylinderGeometry args={[0.042, 0.042, 0.28, 12]} />
                  <meshStandardMaterial color="#EB3B3B" roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.17, 0]}>
                  <coneGeometry args={[0.04, 0.09, 12]} />
                  <meshStandardMaterial color="#EB3B3B" roughness={0.5} />
                </mesh>
              </group>
            );

          case 'acc_duck_toy':
            return (
              <group position={[0.08, 0.05, 0.12]}>
                <mesh scale={[1.1, 0.9, 1.25]}>
                  <sphereGeometry args={[0.095, 12, 12]} />
                  <meshStandardMaterial color="#FFE042" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.1, 0.05]}>
                  <sphereGeometry args={[0.065, 12, 12]} />
                  <meshStandardMaterial color="#FFE042" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.09, 0.12]} scale={[1.2, 0.6, 1]}>
                  <sphereGeometry args={[0.032, 8, 8]} />
                  <meshStandardMaterial color="#FF8E2B" />
                </mesh>
              </group>
            );

          case 'acc_ninja_shuriken':
            // 隱密忍者暗影：右手銀鋼四星飛鏢（手裡劍）
            return (
              <group position={[0.03, 0.02, 0.14]} rotation={[0.35, -0.2, 0.4]}>
                <mesh castShadow>
                  <boxGeometry args={[0.34, 0.075, 0.028]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.18} />
                </mesh>
                <mesh castShadow>
                  <boxGeometry args={[0.075, 0.34, 0.028]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.18} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.015]}>
                  <torusGeometry args={[0.045, 0.016, 8, 16]} />
                  <meshStandardMaterial color="#E63946" metalness={0.5} roughness={0.3} />
                </mesh>
              </group>
            );

          case 'acc_bamboo_staff':
            // 祥瑞功夫熊貓：翠綠帶葉功夫竹杖
            return (
              <group rotation={[0.45, 0, -0.18]}>
                <mesh position={[0, 0.12, 0]} castShadow>
                  <cylinderGeometry args={[0.034, 0.038, 0.92, 10]} />
                  <meshStandardMaterial color="#4BB865" roughness={0.42} />
                </mesh>
                {([-0.22, 0, 0.22, 0.44] as const).map((y) => (
                  <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.04, 0.012, 8, 14]} />
                    <meshStandardMaterial color="#2D8B46" roughness={0.5} />
                  </mesh>
                ))}
                {/* 頂端嫩綠竹葉 */}
                <mesh position={[0.08, 0.56, 0.02]} rotation={[0, 0, -0.6]} scale={[0.35, 1.2, 0.14]}>
                  <sphereGeometry args={[0.08, 8, 8]} />
                  <meshStandardMaterial color="#6CE085" roughness={0.4} />
                </mesh>
                <mesh position={[-0.07, 0.52, -0.02]} rotation={[0, 0, 0.65]} scale={[0.32, 1.0, 0.14]}>
                  <sphereGeometry args={[0.07, 8, 8]} />
                  <meshStandardMaterial color="#389F52" roughness={0.42} />
                </mesh>
              </group>
            );

          case 'acc_pirate_gear':
            // 黃金海盜船長：右手黃金望遠鏡（搭配左眼海盜眼罩）
            return (
              <group rotation={[0.92, 0.1, -0.15]}>
                <mesh position={[0, 0.04, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.045, 0.22, 12]} />
                  <meshStandardMaterial color="#8B4513" roughness={0.52} />
                </mesh>
                <mesh position={[0, 0.18, 0]} castShadow>
                  <cylinderGeometry args={[0.068, 0.056, 0.14, 12]} />
                  <meshStandardMaterial color="#F2C14E" metalness={0.75} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.255, 0]}>
                  <sphereGeometry args={[0.056, 10, 10]} />
                  <meshStandardMaterial color="#7CE8FF" emissive="#22D3EE" emissiveIntensity={0.45} roughness={0.12} />
                </mesh>
              </group>
            );

          case 'acc_laser_blade':
            // 未來霓虹機甲：電光青能源雷射光劍
            return (
              <group rotation={[0.55, 0, -0.2]}>
                <mesh position={[0, 0.02, 0]} castShadow>
                  <cylinderGeometry args={[0.04, 0.044, 0.2, 12]} />
                  <meshStandardMaterial color="#27314A" metalness={0.8} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.13, 0]}>
                  <cylinderGeometry args={[0.052, 0.048, 0.04, 12]} />
                  <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.45, 0]}>
                  <capsuleGeometry args={[0.03, 0.56, 8, 12]} />
                  <meshStandardMaterial color="#E0FFFF" emissive="#00F5FF" emissiveIntensity={1.2} />
                </mesh>
                <mesh position={[0, 0.45, 0]}>
                  <capsuleGeometry args={[0.05, 0.6, 8, 12]} />
                  <meshStandardMaterial color="#00E5FF" emissive="#00D9FF" emissiveIntensity={0.65} transparent opacity={0.35} />
                </mesh>
              </group>
            );

          case 'acc_dino_egg':
            // 萌萌侏羅紀恐龍：懷抱斑點恐龍蛋
            return (
              <group position={[0.04, 0.04, 0.14]} scale={[0.88, 1.15, 0.88]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.14, 14, 14]} />
                  <meshStandardMaterial color="#FFF7E2" roughness={0.48} />
                </mesh>
                <mesh position={[0.09, 0.04, 0.09]}>
                  <sphereGeometry args={[0.036, 8, 8]} />
                  <meshStandardMaterial color="#58C478" roughness={0.5} />
                </mesh>
                <mesh position={[-0.08, -0.04, 0.1]}>
                  <sphereGeometry args={[0.042, 8, 8]} />
                  <meshStandardMaterial color="#FF9547" roughness={0.5} />
                </mesh>
                <mesh position={[0.02, 0.1, -0.09]}>
                  <sphereGeometry args={[0.032, 8, 8]} />
                  <meshStandardMaterial color="#58C478" roughness={0.5} />
                </mesh>
              </group>
            );

          case 'acc_giant_lollipop':
            // 五星甜點大主廚：夢幻彩虹巨大棒棒糖
            return (
              <group rotation={[0.5, 0, -0.2]}>
                <mesh position={[0, 0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.022, 0.022, 0.42, 8]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
                </mesh>
                <group position={[0, 0.44, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.19, 0.19, 0.06, 20]} />
                    <meshStandardMaterial color="#FF7EB6" roughness={0.32} />
                  </mesh>
                  <mesh position={[0, 0, 0.01]}>
                    <torusGeometry args={[0.135, 0.026, 8, 20]} />
                    <meshStandardMaterial color="#FFE169" roughness={0.3} />
                  </mesh>
                  <mesh position={[0, 0, 0.015]}>
                    <torusGeometry args={[0.072, 0.024, 8, 18]} />
                    <meshStandardMaterial color="#72EFDD" roughness={0.3} />
                  </mesh>
                </group>
                {/* 小紅蝴蝶結 */}
                <mesh position={[0, 0.24, 0.02]}>
                  <sphereGeometry args={[0.035, 8, 8]} />
                  <meshStandardMaterial color="#E63946" />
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

/** 背部裝備與披風（整體配合蛋仔圓身稍微上移並略微後移以完美服貼） */
export const MascotBackpackLayer: React.FC<{ backpackId: string }> = ({ backpackId }) => {
  if (!backpackId || backpackId === 'bag_none') return null;

  const renderCape = (outerColor: string, collarColor: string) => (
    <group position={[0, 0.64, -0.46]} rotation={[0.22, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.38, 0.64, 0.72, 18, 1, false, Math.PI * 0.62, Math.PI * 0.76]} />
        <meshStandardMaterial color={outerColor} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.34, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.035, 8, 18, Math.PI]} />
        <meshStandardMaterial color={collarColor} roughness={0.35} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0.1, 0]}>
      {(() => {
        switch (backpackId) {
          case 'bag_leather_star':
            return (
              <group position={[0, 0.74, -0.58]}>
                <mesh scale={[1.1, 1.25, 0.65]} castShadow>
                  <sphereGeometry args={[0.34, 16, 16]} />
                  <meshStandardMaterial color="#9A6038" roughness={0.65} />
                </mesh>
                <mesh position={[-0.34, 0.05, 0.64]}>
                  <octahedronGeometry args={[0.075, 0]} />
                  <meshStandardMaterial color="#FFE361" emissive="#FFA800" emissiveIntensity={0.25} />
                </mesh>
              </group>
            );

          case 'bag_wing_pack':
            return (
              <group position={[0, 0.85, -0.58]}>
                <mesh position={[-0.36, 0.12, 0]} rotation={[0, -0.35, 0.32]} scale={[1.7, 0.9, 0.25]} castShadow>
                  <sphereGeometry args={[0.26, 14, 14]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#D4ECFF" emissiveIntensity={0.25} />
                </mesh>
                <mesh position={[0.36, 0.12, 0]} rotation={[0, 0.35, -0.32]} scale={[1.7, 0.9, 0.25]} castShadow>
                  <sphereGeometry args={[0.26, 14, 14]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#D4ECFF" emissiveIntensity={0.25} />
                </mesh>
              </group>
            );

          case 'bag_lab_pack':
            return (
              <group position={[0, 0.74, -0.57]}>
                <mesh scale={[0.95, 1.15, 0.6]} castShadow>
                  <boxGeometry args={[0.56, 0.55, 0.42]} />
                  <meshStandardMaterial color="#7C5CD8" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.32, 0]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.2, 12]} />
                  <meshStandardMaterial color="#6CE0FF" emissive="#3EC8FF" emissiveIntensity={0.5} />
                </mesh>
              </group>
            );

          case 'bag_pink_flower':
            return (
              <group position={[0, 0.68, -0.58]}>
                <mesh scale={[1, 1, 0.65]} castShadow>
                  <boxGeometry args={[0.44, 0.42, 0.36]} />
                  <meshStandardMaterial color="#FFADC8" roughness={0.48} />
                </mesh>
                <mesh position={[0, 0, -0.13]}>
                  <sphereGeometry args={[0.085, 12, 12]} />
                  <meshStandardMaterial color="#FF689D" />
                </mesh>
                <mesh position={[0, 0, -0.18]}>
                  <sphereGeometry args={[0.04, 10, 10]} />
                  <meshStandardMaterial color="#FFE04D" />
                </mesh>
              </group>
            );

          case 'bag_blue_star':
            return (
              <group position={[0, 0.74, -0.58]}>
                <mesh scale={[1.05, 1.2, 0.65]} castShadow>
                  <boxGeometry args={[0.52, 0.48, 0.36]} />
                  <meshStandardMaterial color="#4588F0" roughness={0.45} />
                </mesh>
                <mesh position={[0, 0, -0.14]}>
                  <octahedronGeometry args={[0.095, 0]} />
                  <meshStandardMaterial color="#FFE14D" />
                </mesh>
              </group>
            );

          case 'bag_ice_cloak':
            return renderCape('#5CB4FF', '#B8EDFF');

          case 'bag_star_cape':
            return renderCape('#744FD9', '#FFD75A');

          case 'bag_red_cape':
            return renderCape('#E04040', '#FFD24A');

          case 'bag_monarch_cape':
            return renderCape('#242330', '#E0B243');

          case 'bag_jetpack':
            return (
              <group position={[0, 0.74, -0.59]}>
                {([-0.17, 0.17] as const).map((x) => (
                  <group key={x} position={[x, 0, 0]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.13, 0.15, 0.46, 14]} />
                      <meshStandardMaterial color="#DAE8FF" roughness={0.3} />
                    </mesh>
                    <mesh position={[0, -0.26, 0]}>
                      <coneGeometry args={[0.1, 0.18, 12]} />
                      <meshStandardMaterial color="#5AD8FF" emissive="#2BB8FF" emissiveIntensity={0.65} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_oxygen_tank':
            return (
              <group position={[0, 0.74, -0.59]}>
                {([-0.14, 0.14] as const).map((x) => (
                  <mesh key={x} position={[x, 0, 0]} castShadow>
                    <capsuleGeometry args={[0.11, 0.34, 8, 12]} />
                    <meshStandardMaterial color="#5CCEE8" roughness={0.32} />
                  </mesh>
                ))}
              </group>
            );

          case 'bag_ninja_scroll':
            // 隱密忍者暗影：背後交叉雙捲軸忍術卷軸
            return (
              <group position={[0, 0.74, -0.58]}>
                {([0.62, -0.62] as const).map((rz, idx) => (
                  <group key={idx} rotation={[0, 0, rz]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.075, 0.075, 0.68, 14]} />
                      <meshStandardMaterial color="#232D4B" roughness={0.55} />
                    </mesh>
                    <mesh position={[0, 0.35, 0]}>
                      <cylinderGeometry args={[0.088, 0.088, 0.06, 14]} />
                      <meshStandardMaterial color="#F2C14E" metalness={0.68} roughness={0.25} />
                    </mesh>
                    <mesh position={[0, -0.35, 0]}>
                      <cylinderGeometry args={[0.088, 0.088, 0.06, 14]} />
                      <meshStandardMaterial color="#F2C14E" metalness={0.68} roughness={0.25} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[0, 0, -0.05]}>
                  <sphereGeometry args={[0.065, 10, 10]} />
                  <meshStandardMaterial color="#E63946" roughness={0.45} />
                </mesh>
              </group>
            );

          case 'bag_bamboo_basket':
            // 祥瑞功夫熊貓：竹編小背簍＋兩根青翠竹節
            return (
              <group position={[0, 0.72, -0.58]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.25, 0.2, 0.36, 14]} />
                  <meshStandardMaterial color="#C89B54" roughness={0.78} />
                </mesh>
                <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.25, 0.028, 8, 18]} />
                  <meshStandardMaterial color="#8F632C" roughness={0.75} />
                </mesh>
                {([-0.08, 0.09] as const).map((x, idx) => (
                  <group key={x} position={[x, 0.25, -0.02]} rotation={[0.12, 0, idx === 0 ? -0.18 : 0.16]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.045, 0.05, 0.42, 10]} />
                      <meshStandardMaterial color="#4BB865" roughness={0.45} />
                    </mesh>
                    <mesh position={[idx === 0 ? -0.08 : 0.08, 0.18, 0]} rotation={[0, 0, idx === 0 ? 0.5 : -0.5]} scale={[0.35, 1.1, 0.15]}>
                      <sphereGeometry args={[0.08, 8, 8]} />
                      <meshStandardMaterial color="#6CE085" roughness={0.42} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_treasure_chest':
            // 黃金海盜船長：滿載閃耀金幣的迷你海盜寶箱背包
            return (
              <group position={[0, 0.73, -0.6]}>
                <mesh castShadow>
                  <boxGeometry args={[0.48, 0.3, 0.26]} />
                  <meshStandardMaterial color="#7C4321" roughness={0.65} />
                </mesh>
                {/* 上方弧形金邊蓋 */}
                <mesh position={[0, 0.18, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.13, 0.13, 0.48, 12, 1, false, 0, Math.PI]} />
                  <meshStandardMaterial color="#8C4E28" roughness={0.62} />
                </mesh>
                {/* 兩道黃金金屬箍條與金鎖 */}
                {([-0.16, 0.16] as const).map((x) => (
                  <mesh key={x} position={[x, 0.02, 0]}>
                    <boxGeometry args={[0.045, 0.34, 0.28]} />
                    <meshStandardMaterial color="#F2C14E" metalness={0.75} roughness={0.22} />
                  </mesh>
                ))}
                {/* 溢出的閃亮金幣 */}
                {([-0.1, 0, 0.1] as const).map((x, idx) => (
                  <mesh key={idx} position={[x, 0.16, 0.04]} rotation={[0.4, idx * 0.4, 0]}>
                    <cylinderGeometry args={[0.065, 0.065, 0.025, 12]} />
                    <meshStandardMaterial color="#FFD166" metalness={0.8} roughness={0.18} />
                  </mesh>
                ))}
              </group>
            );

          case 'bag_mech_wings':
            // 未來霓虹機甲：發光全息能量翼推進器背包
            return (
              <group position={[0, 0.76, -0.58]}>
                <mesh castShadow>
                  <boxGeometry args={[0.3, 0.36, 0.16]} />
                  <meshStandardMaterial color="#252F4A" metalness={0.78} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0, -0.09]}>
                  <sphereGeometry args={[0.085, 12, 12]} />
                  <meshStandardMaterial color="#00F5FF" emissive="#00E5FF" emissiveIntensity={1.0} />
                </mesh>
                {([-1, 1] as const).map((dir) => (
                  <group key={dir} position={[dir * 0.32, 0.06, -0.04]} rotation={[0.1, -dir * 0.28, dir * 0.24]}>
                    <mesh castShadow>
                      <boxGeometry args={[0.48, 0.18, 0.03]} />
                      <meshStandardMaterial color="#3B82F6" emissive="#00E5FF" emissiveIntensity={0.65} transparent opacity={0.78} />
                    </mesh>
                    <mesh position={[dir * -0.04, -0.16, 0]} rotation={[0, 0, -dir * 0.2]}>
                      <boxGeometry args={[0.36, 0.12, 0.025]} />
                      <meshStandardMaterial color="#8B5CF6" emissive="#A855F7" emissiveIntensity={0.6} transparent opacity={0.72} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_dino_tail':
            // 萌萌侏羅紀恐龍：翹起來的Ｑ彈綠色恐龍尾巴＋橙橘小背刺
            return (
              <group position={[0, 0.42, -0.56]}>
                <mesh position={[0, -0.02, -0.14]} rotation={[-1.28, 0, 0]} castShadow>
                  <coneGeometry args={[0.2, 0.54, 12]} />
                  <meshStandardMaterial color="#58C478" roughness={0.55} />
                </mesh>
                {/* 尾巴背脊橙橘小角刺 */}
                {[
                  { y: 0.1, z: -0.08, s: 1 },
                  { y: 0.07, z: -0.22, s: 0.8 },
                  { y: 0.03, z: -0.34, s: 0.62 },
                ].map((sp, idx) => (
                  <mesh key={idx} position={[0, sp.y, sp.z]} rotation={[-0.25, 0, 0]} scale={sp.s} castShadow>
                    <coneGeometry args={[0.065, 0.14, 8]} />
                    <meshStandardMaterial color="#FF8E3C" roughness={0.45} />
                  </mesh>
                ))}
              </group>
            );

          case 'bag_macaron_pack':
            // 五星甜點大主廚：草莓粉＋薄荷綠雙層巨無霸馬卡龍背包
            return (
              <group position={[0, 0.74, -0.59]} rotation={[Math.PI / 2, 0, 0]}>
                {/* 草莓粉外殼 */}
                <mesh position={[0, -0.07, 0]} castShadow>
                  <cylinderGeometry args={[0.27, 0.25, 0.08, 22]} />
                  <meshStandardMaterial color="#FF9EBB" roughness={0.45} />
                </mesh>
                {/* 奶油夾心層 */}
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.28, 0.28, 0.07, 22]} />
                  <meshStandardMaterial color="#FFF6E5" roughness={0.4} />
                </mesh>
                {/* 薄荷綠外殼 */}
                <mesh position={[0, 0.07, 0]} castShadow>
                  <cylinderGeometry args={[0.25, 0.27, 0.08, 22]} />
                  <meshStandardMaterial color="#80ED99" roughness={0.45} />
                </mesh>
                {/* 頂端金色蝴蝶結鈕扣 */}
                <mesh position={[0, 0.115, 0]}>
                  <sphereGeometry args={[0.055, 10, 10]} />
                  <meshStandardMaterial color="#FFD166" metalness={0.5} roughness={0.3} />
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
