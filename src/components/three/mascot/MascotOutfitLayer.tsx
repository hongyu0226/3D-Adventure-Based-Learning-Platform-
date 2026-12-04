import React from 'react';

export const MascotOutfitLayer: React.FC<{
  outfitId?: string;
  isLabCoat?: boolean;
}> = ({ outfitId, isLabCoat }) => {
  const effectiveId =
    isLabCoat && (!outfitId || outfitId === 'outfit_none') ? 'outfit_alchemist_coat' : outfitId;

  if (!effectiveId || effectiveId === 'outfit_none') return null;

  const renderTwoPiece = (topColor: string, bottomColor: string, beltColor?: string) => (
    <>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.642, 28, 18, 0, Math.PI * 2, Math.PI * 0.64, Math.PI * 0.14]} />
        <meshStandardMaterial color={topColor} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.638, 28, 18, 0, Math.PI * 2, Math.PI * 0.77, Math.PI * 0.21]} />
        <meshStandardMaterial color={bottomColor} roughness={0.58} />
      </mesh>
      {beltColor && (
        <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 0.96, 1]}>
          <torusGeometry args={[0.53, 0.036, 10, 28]} />
          <meshStandardMaterial color={beltColor} roughness={0.38} />
        </mesh>
      )}
    </>
  );

  const renderDress = (topColor: string, skirtColor: string, trimColor?: string) => (
    <>
      <mesh position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]} castShadow>
        <sphereGeometry args={[0.642, 28, 18, 0, Math.PI * 2, Math.PI * 0.64, Math.PI * 0.15]} />
        <meshStandardMaterial color={topColor} roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.45, 0]} scale={[1.05, 1, 0.96]} castShadow>
        <cylinderGeometry args={[0.52, 0.69, 0.34, 28]} />
        <meshStandardMaterial color={skirtColor} roughness={0.55} />
      </mesh>
      {trimColor && (
        <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.96, 1]}>
          <torusGeometry args={[0.68, 0.028, 10, 28]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} />
        </mesh>
      )}
    </>
  );

  const renderWhiteCollar = (color = '#FFFFFF') => (
    <group position={[0, 0.66, 0.12]}>
      <mesh position={[-0.14, 0, 0.43]} rotation={[0.45, 0, -0.35]}>
        <boxGeometry args={[0.18, 0.075, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position={[0.14, 0, 0.43]} rotation={[0.45, 0, 0.35]}>
        <boxGeometry args={[0.18, 0.075, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.4} />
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

    default:
      return null;
  }
};
