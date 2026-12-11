import React from 'react';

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

          case 'bag_dragon_wings':
            // 星辰神龍戰甲：赤紅金骨雙龍翼
            return (
              <group position={[0, 0.78, -0.56]}>
                {([-1, 1] as const).map((dir) => (
                  <group key={dir} position={[dir * 0.24, 0.08, -0.06]} rotation={[0.15, dir * 0.32, -dir * 0.22]}>
                    <mesh position={[dir * 0.24, 0.1, 0]} castShadow>
                      <boxGeometry args={[0.52, 0.34, 0.05]} />
                      <meshStandardMaterial color="#B91C1C" roughness={0.42} />
                    </mesh>
                    <mesh position={[dir * 0.24, 0.27, 0.02]}>
                      <boxGeometry args={[0.56, 0.055, 0.06]} />
                      <meshStandardMaterial color="#F59E0B" metalness={0.68} roughness={0.22} />
                    </mesh>
                    <mesh position={[dir * 0.46, 0.32, 0.02]} rotation={[0, 0, -dir * 0.55]}>
                      <coneGeometry args={[0.05, 0.16, 6]} />
                      <meshStandardMaterial color="#FDE047" metalness={0.65} roughness={0.2} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_mermaid_fin':
            // 極光人魚公主：半透明極光水母幻彩雙鰭披風
            return (
              <group position={[0, 0.68, -0.56]}>
                <mesh position={[0, -0.06, -0.06]} rotation={[0.18, 0, 0]} castShadow>
                  <coneGeometry args={[0.42, 0.72, 14]} />
                  <meshStandardMaterial color="#67E8F9" emissive="#38BDF8" emissiveIntensity={0.35} transparent opacity={0.82} roughness={0.2} />
                </mesh>
                {([-1, 1] as const).map((dir) => (
                  <mesh key={dir} position={[dir * 0.26, 0.04, -0.1]} rotation={[0.2, dir * 0.3, -dir * 0.45]}>
                    <coneGeometry args={[0.14, 0.42, 8]} />
                    <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.3} transparent opacity={0.8} roughness={0.22} />
                  </mesh>
                ))}
              </group>
            );

          case 'bag_steampunk_pack':
            // 蒸汽龐克發明家：黃銅雙汽缸能量推進背包＋旋轉大齒輪
            return (
              <group position={[0, 0.72, -0.58]}>
                {([-0.16, 0.16] as const).map((x, idx) => (
                  <group key={idx} position={[x, 0, 0]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.11, 0.11, 0.48, 16]} />
                      <meshStandardMaterial color="#B45309" metalness={0.65} roughness={0.28} />
                    </mesh>
                    <mesh position={[0, 0.26, 0]}>
                      <sphereGeometry args={[0.11, 12, 12]} />
                      <meshStandardMaterial color="#F59E0B" metalness={0.72} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, -0.27, 0]}>
                      <coneGeometry args={[0.075, 0.14, 10]} />
                      <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.7} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[0, 0.04, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.16, 0.036, 8, 12]} />
                  <meshStandardMaterial color="#FBBF24" metalness={0.75} roughness={0.2} />
                </mesh>
              </group>
            );

          case 'bag_vampire_cape':
            // 幻月吸血鬼伯爵：黑外紅裡高領蝙蝠披風
            return (
              <group position={[0, 0.68, -0.54]}>
                <mesh position={[0, -0.08, -0.08]} rotation={[0.2, 0, 0]} castShadow>
                  <coneGeometry args={[0.48, 0.86, 12]} />
                  <meshStandardMaterial color="#18181B" roughness={0.48} />
                </mesh>
                <mesh position={[0, -0.08, -0.05]} rotation={[0.2, 0, 0]}>
                  <coneGeometry args={[0.42, 0.82, 12]} />
                  <meshStandardMaterial color="#991B1B" roughness={0.45} />
                </mesh>
                {/* 貴族高立領 */}
                <mesh position={[0, 0.34, 0.04]} rotation={[-0.25, 0, 0]}>
                  <cylinderGeometry args={[0.36, 0.28, 0.24, 14, 1, true, Math.PI * 0.65, Math.PI * 1.7]} />
                  <meshStandardMaterial color="#7F1D1D" side={2} roughness={0.42} />
                </mesh>
              </group>
            );

          case 'bag_butterfly_wings':
            // 幻蝶花仙子：四片漸層霓虹彩蝶琉璃大翅膀
            return (
              <group position={[0, 0.78, -0.54]}>
                {([-1, 1] as const).map((dir) => (
                  <group key={dir} position={[dir * 0.24, 0, 0]} rotation={[0.08, dir * 0.35, 0]}>
                    {/* 上翅 */}
                    <mesh position={[dir * 0.28, 0.2, 0]} rotation={[0, 0, dir * 0.35]} scale={[1.35, 0.95, 0.14]} castShadow>
                      <sphereGeometry args={[0.26, 16, 14]} />
                      <meshStandardMaterial color="#2DD4BF" emissive="#14B8A6" emissiveIntensity={0.45} transparent opacity={0.88} roughness={0.18} />
                    </mesh>
                    {/* 下翅 */}
                    <mesh position={[dir * 0.22, -0.14, 0]} rotation={[0, 0, -dir * 0.28]} scale={[1.1, 0.85, 0.14]} castShadow>
                      <sphereGeometry args={[0.21, 14, 12]} />
                      <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.45} transparent opacity={0.88} roughness={0.18} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_kitsune_tails':
            // 櫻花狐仙：三尾蓬鬆白粉發光狐尾
            return (
              <group position={[0, 0.42, -0.58]}>
                {([-0.45, 0, 0.45] as const).map((rotZ, idx) => (
                  <group key={idx} rotation={[0.45, 0, rotZ]}>
                    <mesh position={[0, 0.26, -0.14]} castShadow>
                      <capsuleGeometry args={[0.14, 0.42, 8, 12]} />
                      <meshStandardMaterial color="#FFFDF7" roughness={0.38} />
                    </mesh>
                    <mesh position={[0, 0.54, -0.2]}>
                      <sphereGeometry args={[0.14, 12, 12]} />
                      <meshStandardMaterial color="#F9A8D4" emissive="#F472B6" emissiveIntensity={0.35} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_rainbow_wings':
            // 獨角獸星夢：粉紫水藍幻彩雙翼
            return (
              <group position={[0, 0.76, -0.54]}>
                {([-1, 1] as const).map((dir) => (
                  <group key={dir} position={[dir * 0.28, 0.08, 0]} rotation={[0.1, dir * 0.35, -dir * 0.25]}>
                    <mesh position={[dir * 0.22, 0.12, 0]} castShadow>
                      <boxGeometry args={[0.48, 0.22, 0.05]} />
                      <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.35} />
                    </mesh>
                    <mesh position={[dir * 0.16, -0.08, 0]} castShadow>
                      <boxGeometry args={[0.38, 0.18, 0.05]} />
                      <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={0.4} />
                    </mesh>
                  </group>
                ))}
              </group>
            );

          case 'bag_sun_disc':
            // 黃金法老王：背後懸浮太陽神金輪光盤
            return (
              <group position={[0, 0.88, -0.6]}>
                <mesh>
                  <torusGeometry args={[0.52, 0.065, 10, 28]} />
                  <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.65} metalness={0.75} roughness={0.2} />
                </mesh>
                <mesh>
                  <circleGeometry args={[0.32, 24]} />
                  <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.55} side={2} />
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
