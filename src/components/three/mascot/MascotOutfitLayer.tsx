import React from 'react';

export const MascotOutfitLayer: React.FC<{
  outfitId?: string;
  isLabCoat?: boolean;
}> = ({ outfitId, isLabCoat }) => {
  const effectiveId =
    isLabCoat && (!outfitId || outfitId === 'outfit_none') ? 'outfit_alchemist_coat' : outfitId;

  if (!effectiveId || effectiveId === 'outfit_none') return null;

  // 全面升級重繪兩件式基礎剪裁：絲緞光澤、立體領口滾邊、雕金腰帶扣與雙層下擺，讓所有兩件式造型全面升級
  const renderTwoPiece = (topColor: string, bottomColor: string, beltColor?: string) => (
    <>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.646, 32, 20, 0, Math.PI * 2, Math.PI * 0.635, Math.PI * 0.145]} />
        <meshStandardMaterial color={topColor} roughness={0.36} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.64, 32, 20, 0, Math.PI * 2, Math.PI * 0.77, Math.PI * 0.215]} />
        <meshStandardMaterial color={bottomColor} roughness={0.42} metalness={0.05} />
      </mesh>
      {beltColor && (
        <group>
          <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 0.96, 1]}>
            <torusGeometry args={[0.535, 0.04, 12, 32]} />
            <meshStandardMaterial color={beltColor} roughness={0.3} metalness={0.28} />
          </mesh>
          {/* 前方雕金立體腰帶扣環 */}
          <mesh position={[0, 0.51, 0.535]}>
            <boxGeometry args={[0.14, 0.1, 0.055]} />
            <meshStandardMaterial color="#FACC15" metalness={0.72} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.51, 0.568]}>
            <octahedronGeometry args={[0.036, 0]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FEF08A" emissiveIntensity={0.45} />
          </mesh>
        </group>
      )}
    </>
  );

  // 全面升級重繪連身裙／禮服基礎剪裁：絲緞光澤、腰際鍛帶與寶石結、雙層波浪裙襬與珍珠蕾絲滾邊
  const renderDress = (topColor: string, skirtColor: string, trimColor?: string) => (
    <>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.646, 32, 20, 0, Math.PI * 2, Math.PI * 0.635, Math.PI * 0.155]} />
        <meshStandardMaterial color={topColor} roughness={0.35} metalness={0.08} />
      </mesh>
      {/* 腰際立體絲帶與中央星鑽扣 */}
      <mesh position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.96, 1]}>
        <torusGeometry args={[0.545, 0.032, 10, 32]} />
        <meshStandardMaterial color={trimColor || '#FDE68A'} roughness={0.28} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.61, 0.545]}>
        <octahedronGeometry args={[0.048, 0]} />
        <meshStandardMaterial color="#FFFDF5" emissive={trimColor || '#FDE047'} emissiveIntensity={0.45} />
      </mesh>
      {/* 澎澎立體主裙襬 */}
      <mesh position={[0, 0.45, 0]} scale={[1.06, 1, 0.97]} castShadow>
        <cylinderGeometry args={[0.525, 0.71, 0.35, 32]} />
        <meshStandardMaterial color={skirtColor} roughness={0.38} metalness={0.06} />
      </mesh>
      {/* 內層蕾絲襯裙與外層滾邊 */}
      <mesh position={[0, 0.275, 0]} scale={[1.07, 1, 0.98]}>
        <cylinderGeometry args={[0.68, 0.73, 0.055, 28]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.42} />
      </mesh>
      {trimColor && (
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 0.97, 1]}>
          <torusGeometry args={[0.695, 0.032, 12, 32]} />
          <meshStandardMaterial color={trimColor} roughness={0.28} metalness={0.3} />
        </mesh>
      )}
    </>
  );

  // 升級重繪立體圓角娃娃領與領結
  const renderWhiteCollar = (color = '#FFFFFF') => (
    <group position={[0, 0.67, 0.12]}>
      <mesh position={[-0.15, 0, 0.43]} rotation={[0.42, 0, -0.35]} scale={[1.1, 0.65, 0.7]}>
        <sphereGeometry args={[0.11, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0.15, 0, 0.43]} rotation={[0.42, 0, 0.35]} scale={[1.1, 0.65, 0.7]}>
        <sphereGeometry args={[0.11, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.02, 0.47]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial color="#FACC15" metalness={0.5} roughness={0.25} />
      </mesh>
    </group>
  );

  switch (effectiveId) {
    case 'outfit_red_yellow':
      return renderTwoPiece('#F04848', '#FFD23F');

    case 'outfit_pink_pleated':
      return (
        <group>
          {renderDress('#FF94B8', '#5B88E6', '#8DB0FA')}
          {renderWhiteCollar('#FFFFFF')}
        </group>
      );

    case 'outfit_blue_khaki':
      return (
        <group>
          {renderTwoPiece('#3B70E0', '#DFC8A2')}
          {renderWhiteCollar('#FFFFFF')}
        </group>
      );

    case 'outfit_yellow_flower':
      return (
        <group>
          {renderDress('#FFE054', '#FFE054', '#FFF3B0')}
          {renderWhiteCollar('#FFF8E6')}
          <mesh position={[0, 0.6, 0.59]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#FF6FA5" />
          </mesh>
        </group>
      );

    case 'outfit_duck_romper':
      return (
        <group>
          {renderTwoPiece('#FFF09E', '#FFF09E')}
          <mesh position={[0, 0.58, 0.57]} scale={[1.2, 0.95, 0.35]}>
            <sphereGeometry args={[0.17, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.57, 0.625]}>
            <sphereGeometry args={[0.046, 10, 10]} />
            <meshStandardMaterial color="#7EC850" />
          </mesh>
        </group>
      );

    case 'outfit_safari_explorer':
      return (
        <group>
          {renderTwoPiece('#D9B25F', '#B89552', '#754C28')}
          <mesh position={[-0.22, 0.57, 0.55]}>
            <boxGeometry args={[0.14, 0.13, 0.06]} />
            <meshStandardMaterial color="#C89E4A" roughness={0.55} />
          </mesh>
          <mesh position={[0.22, 0.57, 0.55]}>
            <boxGeometry args={[0.14, 0.13, 0.06]} />
            <meshStandardMaterial color="#C89E4A" roughness={0.55} />
          </mesh>
        </group>
      );

    case 'outfit_pink_pastry':
      return (
        <group>
          {renderDress('#FFA5C8', '#FF94BE', '#FFFFFF')}
          <mesh position={[0, 0.48, 0.6]} scale={[1.1, 1, 0.25]}>
            <cylinderGeometry args={[0.22, 0.27, 0.24, 16]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.61, 0.59]}>
            <boxGeometry args={[0.2, 0.08, 0.06]} />
            <meshStandardMaterial color="#FF689D" />
          </mesh>
          <mesh position={[0.26, 0.42, 0.56]} rotation={[0.2, 0.4, 0]}>
            <torusGeometry args={[0.065, 0.028, 10, 18]} />
            <meshStandardMaterial color="#F2B880" />
          </mesh>
        </group>
      );

    case 'outfit_ice_crystal':
      return (
        <group>
          {renderDress('#56A8F5', '#2F65BA', '#AEE5FF')}
          <mesh position={[0, 0.61, 0.59]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#8CE2FF" emissive="#4EC3FF" emissiveIntensity={0.45} metalness={0.2} roughness={0.15} />
          </mesh>
        </group>
      );

    case 'outfit_archmage_star':
      return (
        <group>
          {renderDress('#7552C8', '#5638A8', '#FFD75A')}
          <mesh position={[0, 0.61, 0.59]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#FFE35A" emissive="#FFA800" emissiveIntensity={0.45} />
          </mesh>
        </group>
      );

    case 'outfit_forest_ranger':
      return (
        <group>
          {renderDress('#58B862', '#3F8E49', '#A8E074')}
          <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 0.96, 1]}>
            <torusGeometry args={[0.53, 0.036, 10, 26]} />
            <meshStandardMaterial color="#7D502E" />
          </mesh>
          <mesh position={[0.24, 0.49, 0.54]}>
            <boxGeometry args={[0.14, 0.13, 0.08]} />
            <meshStandardMaterial color="#96613A" />
          </mesh>
        </group>
      );

    case 'outfit_paladin_gold':
      return (
        <group>
          {renderTwoPiece('#DF4444', '#C63535', '#734525')}
          <mesh position={[-0.58, 0.84, 0.05]} scale={[1, 0.72, 1]}>
            <sphereGeometry args={[0.18, 14, 14]} />
            <meshStandardMaterial color="#FFD24A" metalness={0.5} roughness={0.25} />
          </mesh>
          <mesh position={[0.58, 0.84, 0.05]} scale={[1, 0.72, 1]}>
            <sphereGeometry args={[0.18, 14, 14]} />
            <meshStandardMaterial color="#FFD24A" metalness={0.5} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.61, 0.59]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#FFE35A" metalness={0.5} roughness={0.25} />
          </mesh>
        </group>
      );

    case 'outfit_angel_robe':
      return (
        <group>
          {renderDress('#FFFFFF', '#FFF8EC', '#FFD766')}
          <mesh position={[0, 0.61, 0.59]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#FFD858" emissive="#FFC233" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );

    case 'outfit_space_suit':
      return (
        <group>
          {renderTwoPiece('#F2F7FF', '#E2EEFF', '#3B7DE0')}
          <mesh position={[0, 0.58, 0.57]}>
            <boxGeometry args={[0.23, 0.13, 0.06]} />
            <meshStandardMaterial color="#58D5FF" emissive="#2BB8FF" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.24, 0.63, 0.52]}>
            <octahedronGeometry args={[0.052, 0]} />
            <meshStandardMaterial color="#FFE154" />
          </mesh>
        </group>
      );

    case 'outfit_idol_stage':
      return (
        <group>
          {renderDress('#F4ECFF', '#A86CF6', '#FFFFFF')}
          <mesh position={[0, 0.61, 0.58]}>
            <octahedronGeometry args={[0.072, 0]} />
            <meshStandardMaterial color="#FFE35A" emissive="#FFC133" emissiveIntensity={0.35} />
          </mesh>
        </group>
      );

    case 'outfit_alchemist_coat':
      return (
        <group>
          {renderTwoPiece('#F4F8FA', '#538E58', '#6B4828')}
          <mesh position={[0, 0.63, 0.5]} rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.21, 0.042, 8, 18]} />
            <meshStandardMaterial color="#4BB856" roughness={0.45} />
          </mesh>
          <mesh position={[0.24, 0.49, 0.55]}>
            <cylinderGeometry args={[0.032, 0.042, 0.12, 10]} />
            <meshStandardMaterial color="#78F05C" emissive="#4CE638" emissiveIntensity={0.4} />
          </mesh>
        </group>
      );

    case 'outfit_dark_monarch':
      return (
        <group>
          {renderTwoPiece('#2B2A38', '#1F1E2A', '#D9A83B')}
          <mesh position={[-0.57, 0.84, 0.05]} scale={[1.1, 0.7, 1]}>
            <sphereGeometry args={[0.17, 14, 14]} />
            <meshStandardMaterial color="#FFD04D" metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[0.57, 0.84, 0.05]} scale={[1.1, 0.7, 1]}>
            <sphereGeometry args={[0.17, 14, 14]} />
            <meshStandardMaterial color="#FFD04D" metalness={0.45} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.61, 0.59]}>
            <octahedronGeometry args={[0.072, 0]} />
            <meshStandardMaterial color="#FFE15A" />
          </mesh>
        </group>
      );

    case 'outfit_diver_aqua':
      return (
        <group>
          {renderTwoPiece('#52C4E8', '#389AC4', '#3870B8')}
          <mesh position={[-0.14, 0.57, 0.58]}>
            <octahedronGeometry args={[0.052, 0]} />
            <meshStandardMaterial color="#FFE052" />
          </mesh>
          <mesh position={[0.14, 0.57, 0.58]}>
            <octahedronGeometry args={[0.052, 0]} />
            <meshStandardMaterial color="#FFE052" />
          </mesh>
        </group>
      );

    case 'outfit_ninja_shadow':
      return (
        <group>
          {renderTwoPiece('#273054', '#1B213B', '#DC2626')}
          {/* 緋紅忍者斜肩胸帶與金星苦無胸徽 */}
          <mesh position={[0, 0.62, 0.02]} rotation={[0.45, 0, 0.58]} scale={[1.02, 0.94, 0.96]}>
            <torusGeometry args={[0.56, 0.038, 10, 28]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.61, 0.6]}>
            <octahedronGeometry args={[0.072, 0]} />
            <meshStandardMaterial color="#FFD23F" metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      );

    case 'outfit_panda_kungfu':
      return (
        <group>
          {renderTwoPiece('#2E8B57', '#1E293B', '#EF4444')}
          {/* 傳統太極唐裝白色領邊與金色盤扣 */}
          <mesh position={[0, 0.66, 0.45]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.09, 0.22, 0.08]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
          {[0.65, 0.58, 0.51].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.59 - idx * 0.015]}>
              <boxGeometry args={[0.12, 0.025, 0.04]} />
              <meshStandardMaterial color="#FFD23F" metalness={0.35} />
            </mesh>
          ))}
        </group>
      );

    case 'outfit_pirate_captain':
      return (
        <group>
          {renderTwoPiece('#B91C1C', '#1E293B', '#D97706')}
          {/* 船長荷葉白襯領＋金扣斜掛披風帶 */}
          {renderWhiteCollar('#FFFBEB')}
          <mesh position={[0, 0.63, 0.02]} rotation={[0.45, 0, -0.52]} scale={[1.02, 0.94, 0.96]}>
            <torusGeometry args={[0.56, 0.036, 10, 28]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0.18, 0.59, 0.58]}>
            <cylinderGeometry args={[0.055, 0.055, 0.04, 14]} />
            <meshStandardMaterial color="#FFE14D" metalness={0.5} />
          </mesh>
        </group>
      );

    case 'outfit_cyber_mech':
      return (
        <group>
          {renderTwoPiece('#DCE5F2', '#2A3656', '#06B6D4')}
          {/* 胸口霓虹青發光三角能量反應爐核心＋雙科技翼肩甲 */}
          <mesh position={[0, 0.6, 0.585]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.11, 0.14, 3]} />
            <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[-0.6, 0.85, 0.04]} rotation={[0, 0, 0.25]} scale={[1.15, 0.55, 0.9]}>
            <boxGeometry args={[0.28, 0.2, 0.26]} />
            <meshStandardMaterial color="#38BDF8" metalness={0.4} roughness={0.25} />
          </mesh>
          <mesh position={[0.6, 0.85, 0.04]} rotation={[0, 0, -0.25]} scale={[1.15, 0.55, 0.9]}>
            <boxGeometry args={[0.28, 0.2, 0.26]} />
            <meshStandardMaterial color="#38BDF8" metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      );

    case 'outfit_dino_onsie':
      return (
        <group>
          {renderTwoPiece('#4ADE80', '#22C55E')}
          {/* 可愛恐龍奶油黃圓圓大肚皮貼片與條紋 */}
          <mesh position={[0, 0.52, 0.52]} scale={[1.05, 1.35, 0.36]}>
            <sphereGeometry args={[0.25, 18, 16]} />
            <meshStandardMaterial color="#FEF08A" roughness={0.55} />
          </mesh>
          {[0.46, 0.54, 0.62].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.61]}>
              <boxGeometry args={[0.28 - idx * 0.03, 0.024, 0.03]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.5} />
            </mesh>
          ))}
        </group>
      );

    case 'outfit_chef_double':
      return (
        <group>
          {renderDress('#FFFFFF', '#EF4444', '#FFFFFF')}
          {/* 五星主廚雙排黃金鈕扣與紅白點綴圍裙帶 */}
          {[0.57, 0.65].map((y, idx) => (
            <group key={idx}>
              <mesh position={[-0.1, y, 0.59]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshStandardMaterial color="#FBBF24" metalness={0.45} />
              </mesh>
              <mesh position={[0.1, y, 0.59]}>
                <sphereGeometry args={[0.032, 10, 10]} />
                <meshStandardMaterial color="#FBBF24" metalness={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'outfit_dragon_emperor':
      return (
        <group>
          {renderTwoPiece('#991B1B', '#7F1D1D', '#F59E0B')}
          {/* 鎏金龍鱗胸甲與赤炎龍玉核心 */}
          <mesh position={[0, 0.59, 0.57]} castShadow>
            <boxGeometry args={[0.38, 0.22, 0.08]} />
            <meshStandardMaterial color="#D97706" metalness={0.62} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.6, 0.62]}>
            <octahedronGeometry args={[0.085, 0]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.6} roughness={0.18} />
          </mesh>
          {/* 雙側金甲肩飾 */}
          {([-1, 1] as const).map((dir) => (
            <mesh key={dir} position={[dir * 0.48, 0.72, 0.04]} rotation={[0, 0, -dir * 0.4]} castShadow>
              <coneGeometry args={[0.13, 0.22, 6]} />
              <meshStandardMaterial color="#FBBF24" metalness={0.65} roughness={0.22} />
            </mesh>
          ))}
        </group>
      );

    case 'outfit_mermaid_aurora':
      return (
        <group>
          {renderDress('#38BDF8', '#A855F7', '#F472B6')}
          {/* 夢幻貝殼胸飾與珍珠項鍊 */}
          {[-0.16, -0.08, 0, 0.08, 0.16].map((x, idx) => (
            <mesh key={idx} position={[x, 0.71 - Math.abs(x) * 0.18, 0.57]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#FFF7FB" emissive="#FBCFE8" emissiveIntensity={0.25} roughness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 0.56, 0.59]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={0.5} roughness={0.15} />
          </mesh>
        </group>
      );

    case 'outfit_steampunk_coat':
      return (
        <group>
          {renderTwoPiece('#78350F', '#451A03', '#D97706')}
          {/* 黃銅斜背皮革帶與發光蒸汽壓力錶 */}
          <mesh position={[0, 0.58, 0.57]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.52, 0.075, 0.05]} />
            <meshStandardMaterial color="#B45309" roughness={0.48} />
          </mesh>
          <mesh position={[0.14, 0.62, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.04, 16]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0.14, 0.62, 0.625]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.02, 14]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#38BDF8" emissiveIntensity={0.35} />
          </mesh>
        </group>
      );

    case 'outfit_vampire_coat':
      return (
        <group>
          {renderTwoPiece('#1E1B2E', '#0F0D1A', '#DC2626')}
          {/* 血紅蕾絲領巾與紅寶石領針 */}
          <mesh position={[0, 0.63, 0.57]}>
            <coneGeometry args={[0.12, 0.24, 6]} />
            <meshStandardMaterial color="#FFF1F2" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.68, 0.61]}>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.55} roughness={0.18} />
          </mesh>
          {[-0.12, 0.12].map((x, idx) => (
            <mesh key={idx} position={[x, 0.52, 0.58]}>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshStandardMaterial color="#FBBF24" metalness={0.6} roughness={0.25} />
            </mesh>
          ))}
        </group>
      );

    case 'outfit_butterfly_fairy':
      return (
        <group>
          {renderDress('#6EE7B7', '#F9A8D4', '#FDE047')}
          {/* 胸前露珠花瓣精靈胸針 */}
          <mesh position={[0, 0.64, 0.59]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={0.65} />
          </mesh>
          {[-0.1, 0.1].map((x, idx) => (
            <mesh key={idx} position={[x, 0.64, 0.57]} rotation={[0, 0, idx === 0 ? 0.5 : -0.5]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#F472B6" roughness={0.3} />
            </mesh>
          ))}
        </group>
      );

    case 'outfit_kitsune_kimono':
      return (
        <group>
          {renderDress('#FFF1F5', '#F472B6', '#FACC15')}
          {/* 櫻花和服紅金腰帶結與金鈴鐺 */}
          <mesh position={[0, 0.52, 0.57]}>
            <boxGeometry args={[0.42, 0.14, 0.06]} />
            <meshStandardMaterial color="#E11D48" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.52, 0.61]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.35} metalness={0.65} />
          </mesh>
        </group>
      );

    case 'outfit_unicorn_robe':
      return (
        <group>
          {renderDress('#F3E8FF', '#C084FC', '#67E8F9')}
          {/* 胸前彩虹星雲晶鑽徽章 */}
          <mesh position={[0, 0.62, 0.59]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, 0.62, 0.57]} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.12, 0.022, 8, 18]} />
            <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.45} />
          </mesh>
        </group>
      );

    case 'outfit_pharaoh_robe':
      return (
        <group>
          {renderDress('#FFFBEB', '#F59E0B', '#06B6D4')}
          {/* 埃及法老黃金藍松石寬領飾 */}
          <mesh position={[0, 0.72, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.048, 8, 22, Math.PI]} />
            <meshStandardMaterial color="#FACC15" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.64, 0.58]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.6} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
};
