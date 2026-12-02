import React from 'react';
import { CharacterAppearance } from '../../types/learniverse';

/** 取得目前服裝對應的袖子顏色（未穿外套或特定無袖裝則維持膚色／主體色） */
export function getOutfitSleeveColor(
  outfitId: string | undefined,
  bodyColor: string,
  isLabCoat?: boolean
): string {
  if (isLabCoat) return '#F5F7FC';
  switch (outfitId) {
    case 'outfit_red_yellow':
      return '#F04848';
    case 'outfit_pink_pleated':
      return '#FF9EC2';
    case 'outfit_blue_khaki':
      return '#3B70E0';
    case 'outfit_yellow_flower':
      return '#FFE054';
    case 'outfit_duck_romper':
      return '#FFF09E';
    case 'outfit_safari_explorer':
      return '#D9B25F';
    case 'outfit_pink_pastry':
      return '#FFA5C8';
    case 'outfit_ice_crystal':
      return '#4888E0';
    case 'outfit_archmage_star':
      return '#7552C8';
    case 'outfit_forest_ranger':
      return '#52AD5B';
    case 'outfit_paladin_gold':
      return '#DF4444';
    case 'outfit_angel_robe':
      return '#FFFDF7';
    case 'outfit_space_suit':
      return '#EAF3FF';
    case 'outfit_idol_stage':
      return '#EAD8FF';
    case 'outfit_alchemist_coat':
      return '#F5F8F6';
    case 'outfit_dark_monarch':
      return '#2C2B38';
    case 'outfit_diver_aqua':
      return '#52C4E8';
    case 'outfit_ninja_shadow':
      return '#273054';
    case 'outfit_panda_kungfu':
      return '#2E8B57';
    case 'outfit_pirate_captain':
      return '#B91C1C';
    case 'outfit_cyber_mech':
      return '#DCE5F2';
    case 'outfit_dino_onsie':
      return '#4ADE80';
    case 'outfit_chef_double':
      return '#FFFFFF';
    default:
      return bodyColor;
  }
}

/** 取得鞋子主色與鞋底／襪飾配色（預設採經典蛋仔藍條紋白襪小白鞋） */
export function getShoePalette(shoesId: string): {
  main: string;
  sole: string;
  accent: string;
  sock: string;
  stripe: string;
} {
  switch (shoesId) {
    case 'shoes_gold_boots':
      return { main: '#FFBE2E', sole: '#D98E1A', accent: '#FFF2A6', sock: '#FFFFFF', stripe: '#E09A1B' };
    case 'shoes_blue_sneaker':
      return { main: '#417AE0', sole: '#FFFFFF', accent: '#FFFFFF', sock: '#FFFFFF', stripe: '#26447D' };
    case 'shoes_brown_loafers':
      return { main: '#7B4B2E', sole: '#FAF6F0', accent: '#D8B384', sock: '#FFFFFF', stripe: '#5E3A23' };
    case 'shoes_pink_ribbon':
      return { main: '#FF98BC', sole: '#FFFFFF', accent: '#FF5C94', sock: '#FFFFFF', stripe: '#FF6B9E' };
    case 'shoes_duck_slippers':
      return { main: '#FFE26A', sole: '#FFFDF5', accent: '#78C850', sock: '#FFFFFF', stripe: '#F5B82E' };
    case 'shoes_knight_greaves':
      return { main: '#454D5E', sole: '#2A2F3D', accent: '#FFD24A', sock: '#D9E0EC', stripe: '#D9A83B' };
    case 'shoes_ninja_tabi':
      return { main: '#1E2542', sole: '#12162A', accent: '#EF4444', sock: '#E2E8F0', stripe: '#EF4444' };
    case 'shoes_kungfu_slip':
      return { main: '#24292E', sole: '#FFFFFF', accent: '#2E8B57', sock: '#FFFFFF', stripe: '#DC2626' };
    case 'shoes_cyber_boots':
      return { main: '#334155', sole: '#22D3EE', accent: '#38BDF8', sock: '#E2E8F0', stripe: '#06B6D4' };
    case 'shoes_dino_claw':
      return { main: '#4ADE80', sole: '#16A34A', accent: '#FEF08A', sock: '#FFFFFF', stripe: '#F97316' };
    default:
      return { main: '#F9F5F7', sole: '#E8DFE4', accent: '#FFFFFF', sock: '#F8FAFC', stripe: '#223659' };
  }
}

/** 貼合蛋仔粉嫩圓形臉盤的七種可愛臉部表情（座標已對齊 [0, 0.99, 0.59] 與傾角 -0.17） */
export const MascotExpressionFace: React.FC<{
  expressionId: CharacterAppearance['expressionId'];
}> = ({ expressionId }) => {
  return (
    <group position={[0, 0.99, 0.585]} rotation={[-0.17, 0, 0]}>
      {/* 雙側粉嫩臉頰紅暈 */}
      <mesh position={[-0.27, -0.05, -0.035]} scale={[1.25, 0.78, 0.45]}>
        <sphereGeometry args={[0.062, 12, 12]} />
        <meshBasicMaterial color="#FF7F99" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0.27, -0.05, -0.035]} scale={[1.25, 0.78, 0.45]}>
        <sphereGeometry args={[0.062, 12, 12]} />
        <meshBasicMaterial color="#FF7F99" transparent opacity={0.72} />
      </mesh>

      {/* --- 眼睛變化 --- */}
      {expressionId === 'joy' && (
        <>
          <mesh position={[-0.165, 0.055, 0.01]} rotation={[0, 0, 0.08]}>
            <torusGeometry args={[0.068, 0.018, 8, 16, Math.PI * 0.85]} />
            <meshStandardMaterial color="#2D190E" roughness={0.25} />
          </mesh>
          <mesh position={[0.165, 0.055, 0.01]} rotation={[0, 0, -0.08]}>
            <torusGeometry args={[0.068, 0.018, 8, 16, Math.PI * 0.85]} />
            <meshStandardMaterial color="#2D190E" roughness={0.25} />
          </mesh>
        </>
      )}

      {(expressionId === 'determined' || expressionId === 'cry') && (
        <>
          <mesh position={[-0.165, 0.095, 0.015]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.115, 0.026, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
          <mesh position={[-0.165, 0.04, 0.015]} rotation={[0, 0, 0.45]}>
            <boxGeometry args={[0.115, 0.026, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
          <mesh position={[0.165, 0.095, 0.015]} rotation={[0, 0, 0.45]}>
            <boxGeometry args={[0.115, 0.026, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
          <mesh position={[0.165, 0.04, 0.015]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.115, 0.026, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
        </>
      )}

      {expressionId === 'sleepy' && (
        <>
          <mesh position={[-0.165, 0.065, 0.015]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.115, 0.024, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
          <mesh position={[0.165, 0.065, 0.015]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.115, 0.024, 0.025]} />
            <meshStandardMaterial color="#2D190E" />
          </mesh>
        </>
      )}

      {expressionId === 'sparkle' && (
        <>
          <mesh position={[-0.165, 0.065, 0]} scale={[1.05, 1.22, 0.6]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#2D190E" roughness={0.18} />
          </mesh>
          <mesh position={[-0.165, 0.072, 0.045]} scale={[1, 1, 0.35]}>
            <octahedronGeometry args={[0.044, 0]} />
            <meshBasicMaterial color="#FFE94F" />
          </mesh>
          <mesh position={[0.165, 0.065, 0]} scale={[1.05, 1.22, 0.6]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#2D190E" roughness={0.18} />
          </mesh>
          <mesh position={[0.165, 0.072, 0.045]} scale={[1, 1, 0.35]}>
            <octahedronGeometry args={[0.044, 0]} />
            <meshBasicMaterial color="#FFE94F" />
          </mesh>
        </>
      )}

      {(expressionId === 'happy' ||
        expressionId === 'surprised' ||
        expressionId === 'curious' ||
        expressionId === 'cool') && (
        <>
          <mesh position={[-0.165, 0.065, 0]} scale={[1, 1.18, 0.6]}>
            <sphereGeometry args={[0.074, 16, 16]} />
            <meshStandardMaterial color="#2D190E" roughness={0.18} />
          </mesh>
          <mesh position={[-0.182, 0.1, 0.042]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.165, 0.065, 0]} scale={[1, 1.18, 0.6]}>
            <sphereGeometry args={[0.074, 16, 16]} />
            <meshStandardMaterial color="#2D190E" roughness={0.18} />
          </mesh>
          <mesh position={[0.148, 0.1, 0.042]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          {(expressionId === 'surprised' || expressionId === 'curious') && (
            <>
              <mesh position={[-0.165, 0.185, 0.015]} rotation={[0, 0, 0.15]}>
                <boxGeometry args={[0.09, 0.016, 0.02]} />
                <meshStandardMaterial color="#4E2A14" />
              </mesh>
              <mesh position={[0.165, 0.185, 0.015]} rotation={[0, 0, -0.15]}>
                <boxGeometry args={[0.09, 0.016, 0.02]} />
                <meshStandardMaterial color="#4E2A14" />
              </mesh>
            </>
          )}
        </>
      )}

      {/* 大哭兩條冰藍水瀑眼淚 */}
      {expressionId === 'cry' && (
        <>
          <mesh position={[-0.18, -0.045, 0.02]} rotation={[0, 0, -0.14]} scale={[1, 2.0, 0.5]}>
            <capsuleGeometry args={[0.04, 0.07, 6, 10]} />
            <meshStandardMaterial color="#8CE2FF" emissive="#42C0FF" emissiveIntensity={0.25} transparent opacity={0.88} />
          </mesh>
          <mesh position={[0.18, -0.045, 0.02]} rotation={[0, 0, 0.14]} scale={[1, 2.0, 0.5]}>
            <capsuleGeometry args={[0.04, 0.07, 6, 10]} />
            <meshStandardMaterial color="#8CE2FF" emissive="#42C0FF" emissiveIntensity={0.25} transparent opacity={0.88} />
          </mesh>
        </>
      )}

      {/* --- 嘴巴變化 --- */}
      {expressionId === 'surprised' || expressionId === 'sleepy' ? (
        <mesh position={[0, -0.075, 0.015]} scale={expressionId === 'sleepy' ? [0.9, 0.62, 0.45] : [0.82, 1.0, 0.45]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color="#9E2A33" />
        </mesh>
      ) : expressionId === 'determined' || expressionId === 'cry' || expressionId === 'sparkle' ? (
        <>
          <mesh position={[0, -0.08, 0.012]} scale={[1.05, 1.18, 0.45]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshBasicMaterial color="#8F222C" />
          </mesh>
          <mesh position={[0, -0.115, 0.03]} scale={[0.92, 0.48, 0.38]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshBasicMaterial color="#FF7A96" />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, -0.06, 0.012]} rotation={[0.1, 0, 0]} scale={[1.1, 0.82, 0.45]}>
            <sphereGeometry args={[0.072, 14, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.5]} />
            <meshBasicMaterial color="#9E2A33" />
          </mesh>
          <mesh position={[0, -0.088, 0.025]} scale={[0.96, 0.52, 0.36]}>
            <sphereGeometry args={[0.044, 10, 10]} />
            <meshBasicMaterial color="#FF7E9A" />
          </mesh>
        </>
      )}
    </group>
  );
};

/** 五大精選 3D 髮型（已配合蛋仔新身形上移至 y ≈ 1.24 貼合額頭與頭頂） */
export const MascotHairLayer: React.FC<{ hairId?: string }> = ({ hairId }) => {
  if (!hairId || hairId === 'hair_none') return null;

  if (hairId === 'hair_wavy_brown') {
    return (
      <group position={[0, 1.21, -0.02]}>
        <mesh position={[0, 0.06, -0.06]} scale={[1.08, 0.85, 1.02]}>
          <sphereGeometry args={[0.58, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#8C5230" roughness={0.62} />
        </mesh>
        {[-0.22, -0.1, 0.1, 0.22].map((x, idx) => (
          <mesh
            key={x}
            position={[x, 0.08 - (idx === 1 || idx === 2 ? 0.02 : 0.06), 0.47]}
            rotation={[0.25, 0, x * -0.9]}
            scale={[1, 1.6, 0.7]}
          >
            <capsuleGeometry args={[0.065, 0.14, 6, 10]} />
            <meshStandardMaterial color="#8C5230" roughness={0.6} />
          </mesh>
        ))}
        {[-0.6, -0.56, 0.56, 0.6].map((x, idx) => (
          <mesh
            key={`side_${idx}`}
            position={[x, -0.16 - (idx % 2) * 0.08, 0.02]}
            rotation={[0, 0, x < 0 ? 0.35 : -0.35]}
          >
            <capsuleGeometry args={[0.09, 0.22, 6, 10]} />
            <meshStandardMaterial color="#7C4527" roughness={0.62} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_curly_short') {
    const curls: [number, number, number][] = [
      [0, 0.34, 0.15],
      [-0.2, 0.31, 0.22],
      [0.2, 0.31, 0.22],
      [-0.39, 0.22, 0.18],
      [0.39, 0.22, 0.18],
      [-0.52, 0.08, 0.1],
      [0.52, 0.08, 0.1],
      [-0.25, 0.24, -0.15],
      [0.25, 0.24, -0.15],
      [0, 0.28, -0.25],
    ];
    return (
      <group position={[0, 1.21, 0]}>
        {curls.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[0.165, 14, 14]} />
            <meshStandardMaterial color="#5C3624" roughness={0.75} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_pigtails') {
    return (
      <group position={[0, 1.21, 0]}>
        <mesh position={[0, 0.05, -0.05]} scale={[1.07, 0.8, 1]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#B85C30" roughness={0.55} />
        </mesh>
        {[-0.22, 0, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.06, 0.49]} rotation={[0.3, 0, -x * 0.6]}>
            <capsuleGeometry args={[0.055, 0.12, 6, 8]} />
            <meshStandardMaterial color="#B85C30" roughness={0.55} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} position={[dir * 0.58, 0.12, -0.04]} rotation={[0, 0, -dir * 0.45]}>
            <mesh position={[0, 0, 0.08]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial color="#FFD83B" emissive="#FFA800" emissiveIntensity={0.2} />
            </mesh>
            <mesh position={[dir * 0.15, -0.1, 0]} rotation={[0, 0, -dir * 0.55]} scale={[1, 1.5, 0.9]}>
              <coneGeometry args={[0.16, 0.36, 12]} />
              <meshStandardMaterial color="#B85C30" roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_baby_curl') {
    return (
      <group position={[0, 1.46, 0.12]}>
        <mesh position={[0, -0.24, -0.12]}>
          <torusGeometry args={[0.56, 0.032, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#FFE169" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.08, 0.18]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.11, 0.055, 12, 20]} />
          <meshStandardMaterial color="#D4783C" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.08, 0.22]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#D4783C" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (hairId === 'hair_idol_gradient') {
    return (
      <group position={[0, 1.19, -0.02]}>
        <mesh position={[0, 0.05, -0.06]} scale={[1.09, 0.85, 1.03]}>
          <sphereGeometry args={[0.58, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#B682FF" roughness={0.45} />
        </mesh>
        {[-0.25, 0.05, 0.28].map((x) => (
          <mesh key={x} position={[x, 0.07, 0.48]} rotation={[0.25, 0, -x * 0.7]}>
            <capsuleGeometry args={[0.06, 0.13, 6, 10]} />
            <meshStandardMaterial color="#EA9CFF" roughness={0.4} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <mesh key={dir} position={[dir * 0.58, -0.2, 0.06]} rotation={[0, 0, -dir * 0.25]}>
            <capsuleGeometry args={[0.105, 0.34, 8, 12]} />
            <meshStandardMaterial color="#DC8FFF" roughness={0.4} />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_neon_spiky') {
    return (
      <group position={[0, 1.24, 0]}>
        <mesh position={[0, 0.06, -0.05]} scale={[1.08, 0.85, 1.02]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
        {[
          [0, 0.42, 0.2, -0.25, 0],
          [-0.24, 0.38, 0.24, -0.2, 0.35],
          [0.24, 0.38, 0.24, -0.2, -0.35],
          [-0.45, 0.22, 0.14, 0, 0.7],
          [0.45, 0.22, 0.14, 0, -0.7],
          [0, 0.34, -0.28, 0.45, 0],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
            <coneGeometry args={[0.13, 0.38, 8]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22D3EE' : '#38BDF8'}
              emissive="#0891B2"
              emissiveIntensity={0.35}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (hairId === 'hair_panda_buns') {
    return (
      <group position={[0, 1.22, -0.02]}>
        <mesh position={[0, 0.05, -0.05]} scale={[1.07, 0.82, 1.0]}>
          <sphereGeometry args={[0.57, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#27272A" roughness={0.55} />
        </mesh>
        {[-0.18, 0, 0.18].map((x) => (
          <mesh key={x} position={[x, 0.06, 0.48]} rotation={[0.3, 0, -x * 0.6]}>
            <capsuleGeometry args={[0.058, 0.12, 6, 8]} />
            <meshStandardMaterial color="#27272A" roughness={0.55} />
          </mesh>
        ))}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} position={[dir * 0.46, 0.34, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.19, 14, 14]} />
              <meshStandardMaterial color="#27272A" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.17, 0.032, 8, 18]} />
              <meshStandardMaterial color="#EF4444" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  return null;
};

/** 全身服裝層（貼合蛋仔 [0, 0.90, 0] 與 [1.06, 1.0, 0.96] 身形，領緣避開圓形粉嫩臉盤！） */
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
