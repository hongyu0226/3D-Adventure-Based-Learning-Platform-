import React from 'react';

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

          case 'acc_dragon_orb':
            // 星辰神龍戰甲：赤金龍珠權杖
            return (
              <group rotation={[0.42, 0, -0.18]}>
                <mesh position={[0, 0.18, 0]} castShadow>
                  <cylinderGeometry args={[0.028, 0.024, 0.56, 10]} />
                  <meshStandardMaterial color="#B45309" metalness={0.65} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.5, 0]}>
                  <sphereGeometry args={[0.11, 14, 14]} />
                  <meshStandardMaterial color="#FDE047" emissive="#F97316" emissiveIntensity={0.75} roughness={0.15} />
                </mesh>
                <mesh position={[0, 0.5, 0]} rotation={[0.4, 0.5, 0]}>
                  <torusGeometry args={[0.15, 0.02, 8, 20]} />
                  <meshStandardMaterial color="#F59E0B" metalness={0.75} roughness={0.2} />
                </mesh>
              </group>
            );

          case 'acc_mermaid_trident':
            // 極光人魚公主：星海藍晶三叉戟
            return (
              <group rotation={[0.4, 0, -0.2]}>
                <mesh position={[0, 0.18, 0]} castShadow>
                  <cylinderGeometry args={[0.024, 0.024, 0.54, 10]} />
                  <meshStandardMaterial color="#FBBF24" metalness={0.65} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.46, 0]}>
                  <boxGeometry args={[0.24, 0.04, 0.04]} />
                  <meshStandardMaterial color="#FBBF24" metalness={0.65} roughness={0.22} />
                </mesh>
                {[-0.1, 0, 0.1].map((x, idx) => (
                  <mesh key={idx} position={[x, idx === 1 ? 0.58 : 0.54, 0]}>
                    <coneGeometry args={[0.032, idx === 1 ? 0.22 : 0.16, 8]} />
                    <meshStandardMaterial color="#67E8F9" emissive="#06B6D4" emissiveIntensity={0.55} />
                  </mesh>
                ))}
              </group>
            );

          case 'acc_steampunk_compass':
            // 蒸汽龐克發明家：發光黃銅懷錶能量羅盤
            return (
              <group position={[0.04, 0.06, 0.14]} rotation={[0.3, 0, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.14, 0.06, 18]} />
                  <meshStandardMaterial color="#D97706" metalness={0.7} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.105, 0.105, 0.02, 16]} />
                  <meshStandardMaterial color="#FFFBEB" emissive="#38BDF8" emissiveIntensity={0.4} />
                </mesh>
                <mesh position={[0, 0.16, 0]}>
                  <torusGeometry args={[0.042, 0.012, 8, 14]} />
                  <meshStandardMaterial color="#F59E0B" metalness={0.75} />
                </mesh>
              </group>
            );

          case 'acc_vampire_lantern':
            // 幻月吸血鬼伯爵：血月水晶手提古燈
            return (
              <group position={[0.04, 0.02, 0.12]}>
                <mesh position={[0, 0.14, 0]}>
                  <torusGeometry args={[0.06, 0.014, 8, 14]} />
                  <meshStandardMaterial color="#18181B" metalness={0.6} />
                </mesh>
                <mesh position={[0, 0.04, 0]} castShadow>
                  <cylinderGeometry args={[0.09, 0.08, 0.18, 8]} />
                  <meshStandardMaterial color="#F43F5E" emissive="#E11D48" emissiveIntensity={0.75} transparent opacity={0.88} />
                </mesh>
                <mesh position={[0, 0.13, 0]}>
                  <coneGeometry args={[0.11, 0.08, 8]} />
                  <meshStandardMaterial color="#27272A" metalness={0.6} />
                </mesh>
                <mesh position={[0, -0.06, 0]}>
                  <cylinderGeometry args={[0.1, 0.1, 0.04, 8]} />
                  <meshStandardMaterial color="#27272A" metalness={0.6} />
                </mesh>
              </group>
            );

          case 'acc_nectar_wand':
            // 幻蝶花仙子：盛開粉蓮水晶魔法棒
            return (
              <group position={[0, -0.16, 0.16]} rotation={[0.45, 0, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.025, 0.028, 0.54, 10]} />
                  <meshStandardMaterial color="#34D399" roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.3, 0]}>
                  <octahedronGeometry args={[0.11, 0]} />
                  <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.85} />
                </mesh>
                {[0, 1, 2, 3].map((idx) => {
                  const a = (idx / 4) * Math.PI * 2;
                  return (
                    <mesh key={idx} position={[Math.cos(a) * 0.1, 0.27, Math.sin(a) * 0.1]}>
                      <sphereGeometry args={[0.055, 8, 8]} />
                      <meshStandardMaterial color="#F9A8D4" emissive="#F472B6" emissiveIntensity={0.4} />
                    </mesh>
                  );
                })}
              </group>
            );

          case 'acc_sakura_fan':
            // 櫻花狐仙：粉紅金邊和風折扇
            return (
              <group position={[0, -0.18, 0.18]} rotation={[0.3, 0, -0.2]}>
                <mesh>
                  <circleGeometry args={[0.26, 16, 0, Math.PI]} />
                  <meshStandardMaterial color="#F9A8D4" emissive="#F472B6" emissiveIntensity={0.25} side={2} />
                </mesh>
                <mesh position={[0, -0.02, 0]}>
                  <boxGeometry args={[0.05, 0.12, 0.03]} />
                  <meshStandardMaterial color="#B45309" />
                </mesh>
              </group>
            );

          case 'acc_rainbow_wand':
            // 獨角獸星夢：彩虹星光仙女棒
            return (
              <group position={[0, -0.15, 0.16]} rotation={[0.5, 0, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.028, 0.028, 0.56, 10]} />
                  <meshStandardMaterial color="#E9D5FF" />
                </mesh>
                <mesh position={[0, 0.32, 0]}>
                  <octahedronGeometry args={[0.12, 0]} />
                  <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.85} />
                </mesh>
              </group>
            );

          case 'acc_ankh_staff':
            // 黃金法老王：生命之鑰黃金權杖
            return (
              <group position={[0, -0.12, 0.16]} rotation={[0.4, 0, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.032, 0.032, 0.66, 10]} />
                  <meshStandardMaterial color="#FACC15" metalness={0.75} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.26, 0]}>
                  <boxGeometry args={[0.24, 0.045, 0.045]} />
                  <meshStandardMaterial color="#FACC15" metalness={0.75} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.38, 0]}>
                  <torusGeometry args={[0.095, 0.028, 8, 18]} />
                  <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.75} />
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
