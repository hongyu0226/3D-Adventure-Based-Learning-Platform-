import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { EggyDecorTheme, EggyPalette } from '../../data/eggyStageMatrix';

/** 蛋仔派對風旋轉巨大糖果齒輪 */
export const SpinningToyGear: React.FC<{
  position: [number, number, number];
  color: string;
  radius?: number;
  speed?: number;
  axis?: 'y' | 'z';
}> = ({ position, color, radius = 1.6, speed = 0.8, axis = 'z' }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (axis === 'y') ref.current.rotation.y = clock.getElapsedTime() * speed;
    else ref.current.rotation.z = clock.getElapsedTime() * speed;
  });

  return (
    <group ref={ref} position={position}>
      <mesh rotation={axis === 'y' ? [0, 0, 0] : [Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, 0.36, 18]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh rotation={axis === 'y' ? [0, 0, 0] : [Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.42, radius * 0.42, 0.44, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        const pos: [number, number, number] =
          axis === 'y'
            ? [Math.cos(a) * radius * 1.05, 0, Math.sin(a) * radius * 1.05]
            : [Math.cos(a) * radius * 1.05, Math.sin(a) * radius * 1.05, 0];
        return (
          <mesh key={i} position={pos} rotation={axis === 'y' ? [0, -a, 0] : [0, 0, a]}>
            <boxGeometry args={[0.38, 0.38, 0.38]} />
            <meshStandardMaterial color={color} roughness={0.38} />
          </mesh>
        );
      })}
    </group>
  );
};

/** 空中漂浮彩色熱氣球派對裝飾 */
export const FloatingPartyBalloon: React.FC<{
  position: [number, number, number];
  color: string;
  phase?: number;
}> = ({ position, color, phase = 0 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime() + phase;
      ref.current.position.y = position[1] + Math.sin(t * 1.6) * 0.35;
      ref.current.rotation.z = Math.sin(t * 1.1) * 0.06;
    }
  });

  return (
    <group ref={ref} position={position}>
      <mesh castShadow>
        <sphereGeometry args={[0.92, 18, 18]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[0.42, 0.28, 0.36, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.42, 0]}>
        <boxGeometry args={[0.42, 0.36, 0.42]} />
        <meshStandardMaterial color="#B87A40" roughness={0.7} />
      </mesh>
    </group>
  );
};

/** 粉彩條紋彈珠撞撞柱（糖果派對彈力圓柱） */
export const CandyBumperPillar: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#FF6FA8' }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 4.5 + position[2]) * 0.06;
      ringRef.current.scale.set(s, 1, s);
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.54, 1.1, 18]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.1, 10, 20]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFA800" emissiveIntensity={0.28} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
    </group>
  );
};

/** Ｑ彈果凍彈跳床（踩上去會高高彈飛！） */
export const EggyBouncePad: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#FF78B4' }) => {
  const capRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (capRef.current) {
      capRef.current.scale.y = 0.38 + Math.sin(clock.getElapsedTime() * 5) * 0.05;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.16, 0.16, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh ref={capRef} position={[0, 0.24, 0]} scale={[1, 0.38, 1]}>
        <sphereGeometry args={[0.92, 22, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.06, 10, 24]} />
        <meshStandardMaterial color="#FFF380" emissive="#FFD024" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

/** 蛋仔加速輸送帶墊（依推進方向動態流動霓虹箭頭條紋） */
export const EggyConveyorStrip: React.FC<{
  position: [number, number, number];
  width?: number;
  length?: number;
  dirZ?: number;
  accentColor?: string;
}> = ({ position, width = 3.2, length = 4.6, dirZ = -1, accentColor = '#55E0FF' }) => {
  const arrowGroupRef = useRef<THREE.Group>(null);
  const sign = dirZ <= 0 ? -1 : 1;
  useFrame(({ clock }) => {
    if (arrowGroupRef.current) {
      const offset = (clock.getElapsedTime() * 2.5) % 1.25;
      arrowGroupRef.current.position.z = sign * offset;
    }
  });

  const beltColor = dirZ <= 0 ? '#32487A' : '#5E3868';
  const arrowColor = dirZ <= 0 ? accentColor : '#FF78A8';

  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[width, 0.1, length]} />
        <meshStandardMaterial color={beltColor} roughness={0.48} />
      </mesh>
      <mesh position={[-width / 2 - 0.12, 0.07, 0]}>
        <boxGeometry args={[0.22, 0.16, length]} />
        <meshStandardMaterial color="#FFD23F" roughness={0.35} />
      </mesh>
      <mesh position={[width / 2 + 0.12, 0.07, 0]}>
        <boxGeometry args={[0.22, 0.16, length]} />
        <meshStandardMaterial color="#FFD23F" roughness={0.35} />
      </mesh>
      <group ref={arrowGroupRef}>
        {[-1.5, -0.25, 1.0, 2.25].map((zOff, i) => (
          <mesh key={i} position={[0, 0.11, zOff]} rotation={[0, sign < 0 ? Math.PI : 0, 0]}>
            <coneGeometry args={[width * 0.25, 0.55, 3]} />
            <meshStandardMaterial color={arrowColor} emissive={arrowColor} emissiveIntensity={0.68} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** 蛋仔生存旋轉大擺錘可視本體（圓潤無傷害感、糖果條紋防撞桿） */
export const EggySweeperBar: React.FC<{
  pivot: [number, number, number];
  radius: number;
  speed: number;
  phase?: number;
  barColor?: string;
}> = ({ pivot, radius, speed, phase = 0, barColor = '#FF5E7E' }) => {
  const armRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (armRef.current) {
      armRef.current.rotation.y = clock.getElapsedTime() * speed + phase;
    }
  });

  return (
    <group position={pivot}>
      {/* 中心黃色安全支點底座 */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.52, 0.65, 0.84, 18]} />
        <meshStandardMaterial color="#FFD13F" roughness={0.35} />
      </mesh>
      <group ref={armRef} position={[0, 0.52, 0]}>
        <mesh position={[radius / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.22, Math.max(0.5, radius - 0.5), 8, 14]} />
          <meshStandardMaterial color={barColor} roughness={0.35} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.32, 14, 14]} />
          <meshStandardMaterial color="#FFE14D" emissive="#FFA600" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
};

/** 蛋仔派對經典起跑線地墊與兩側派對氣柱 */
export const EggyStartLine: React.FC<{
  position: [number, number, number];
  palette: EggyPalette;
}> = ({ position, palette }) => {
  return (
    <group position={position}>
      {[-2.25, -1.35, -0.45, 0.45, 1.35, 2.25].map((x, ix) =>
        [-0.4, 0.4].map((z, iz) => (
          <mesh key={`start_${ix}_${iz}`} position={[x, 0.03, z]} receiveShadow>
            <boxGeometry args={[0.9, 0.04, 0.8]} />
            <meshStandardMaterial color={(ix + iz) % 2 === 0 ? '#FFFFFF' : '#324168'} />
          </mesh>
        ))
      )}
      {([-3.1, 3.1] as const).map((px) => (
        <group key={`post_${px}`} position={[px, 0, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 1.5, 12]} />
            <meshStandardMaterial color={palette.accent} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <sphereGeometry args={[0.32, 14, 14]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 蛋仔競速發光加速能量門環（穿過時給予歡樂往前加速衝刺） */
export const EggyBoostArch: React.FC<{
  position: [number, number, number];
  accentColor?: string;
}> = ({ position, accentColor = '#46E8FF' }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 1.8;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.08, 1.4]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.65, 0]}>
        <torusGeometry args={[1.55, 0.16, 12, 28]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.65, 0]}>
        <torusGeometry args={[1.28, 0.07, 10, 24]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFB800" emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
};

/** 黑白格紋起／終點派對彩旗大拱門 */
export const EggyFinishArch: React.FC<{
  position: [number, number, number];
  palette: EggyPalette;
  isBoss?: boolean;
}> = ({ position, palette, isBoss }) => {
  return (
    <group position={position}>
      {/* 終點棋盤黑白格子地墊 */}
      {[-1.5, -0.5, 0.5, 1.5].map((x, ix) =>
        [-0.5, 0.5].map((z, iz) => (
          <mesh key={`${ix}_${iz}`} position={[x, 0.04, z]} receiveShadow>
            <boxGeometry args={[1, 0.06, 1]} />
            <meshStandardMaterial color={(ix + iz) % 2 === 0 ? '#FFFFFF' : '#263459'} />
          </mesh>
        ))
      )}

      {/* 左／右糖果條紋立柱 */}
      <mesh position={[-2.6, 1.9, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.36, 3.8, 16]} />
        <meshStandardMaterial color={palette.floorAlt} roughness={0.35} />
      </mesh>
      <mesh position={[2.6, 1.9, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.36, 3.8, 16]} />
        <meshStandardMaterial color={palette.floorAlt} roughness={0.35} />
      </mesh>

      {/* 頂部彩虹發光拱門 */}
      <mesh position={[0, 3.7, 0]}>
        <torusGeometry args={[2.6, 0.28, 12, 32, Math.PI]} />
        <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.35} />
      </mesh>

      {/* 頂端閃亮大皇冠或大星星 */}
      <mesh position={[0, 6.55, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#FFE34F" emissive="#FFA600" emissiveIntensity={0.5} />
      </mesh>
      <Sparkles count={isBoss ? 36 : 22} scale={[6, 4, 2]} size={4.5} color="#FFE96B" position={[0, 3.5, 0]} />
    </group>
  );
};

/** 依 30 種章節／魔王主題動態產生兩旁與空中的大型蛋仔派對造景群 */
export const EggyThemeScenery: React.FC<{
  decorTheme: EggyDecorTheme;
  palette: EggyPalette;
  spanLength: number;
  isArena?: boolean;
}> = ({ decorTheme, palette, spanLength, isArena = false }) => {
  const count = Math.max(3, Math.min(6, Math.round(spanLength / 15)));
  const sideOffset = isArena ? 15.8 : 7.8;

  // 空中旋轉風車葉片元件
  const WindTurbine: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
    const bladeRef = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
      if (bladeRef.current) bladeRef.current.rotation.z = clock.getElapsedTime() * 1.4;
    });
    return (
      <group position={pos}>
        <mesh position={[0, 2.5, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.32, 5, 12]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <group ref={bladeRef} position={[0, 4.9, 0.25]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0]}>
              <boxGeometry args={[0.32, 2.3, 0.08]} />
              <meshStandardMaterial color="#75EAFF" />
            </mesh>
          ))}
        </group>
      </group>
    );
  };

  return (
    <group>
      {/* 高空派對熱氣球點綴（拉高與外移避免遮擋賽道視線） */}
      <FloatingPartyBalloon position={[-sideOffset - 4.2, 10.6, -6]} color={palette.accent} phase={0} />
      <FloatingPartyBalloon position={[sideOffset + 4.4, 11.4, -spanLength * 0.5]} color={palette.trimNeon} phase={2} />
      <FloatingPartyBalloon position={[-sideOffset - 3.6, 10.8, -spanLength + 4]} color="#FF8AB8" phase={4} />

      {/* 依章節主題對稱寬距排列大型立體造景，完全退開主賽道邊界 */}
      {Array.from({ length: count }).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const z = isArena
          ? Math.sin((i / count) * Math.PI * 2) * 15.6 - 0.5
          : -3 - i * (spanLength / Math.max(2, count));
        const x = isArena ? Math.cos((i / count) * Math.PI * 2) * 15.6 : side * sideOffset;

        if (decorTheme === 'windTurbine') {
          return <WindTurbine key={i} pos={[x, 0, z]} />;
        }

        if (decorTheme === 'gears' || decorTheme === 'coil' || decorTheme === 'coins') {
          return (
            <SpinningToyGear
              key={i}
              position={[x, 2.2 + (i % 2) * 0.8, z]}
              color={i % 2 === 0 ? palette.floorAlt : palette.trimNeon}
              radius={1.5}
              speed={i % 2 === 0 ? 0.85 : -0.85}
            />
          );
        }

        if (decorTheme === 'music') {
          return (
            <group key={i} position={[x, 1.5, z]}>
              <mesh position={[0, 0.6, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 1.8, 10]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#FF70A6' : '#FFD93D'} />
              </mesh>
              <mesh position={[-0.22, -0.2, 0]} scale={[1.2, 0.9, 0.8]}>
                <sphereGeometry args={[0.35, 12, 12]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#FF70A6' : '#FFD93D'} />
              </mesh>
              <mesh position={[0.25, 1.3, 0]} rotation={[0, 0, -0.35]}>
                <boxGeometry args={[0.6, 0.25, 0.12]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>
            </group>
          );
        }

        if (decorTheme === 'sweets' || decorTheme === 'burgers') {
          return (
            <group key={i} position={[x, 1.4, z]} rotation={[0.25, i * 0.5, 0]}>
              <mesh>
                <torusGeometry args={[0.95, 0.36, 14, 24]} />
                <meshStandardMaterial color="#F2B872" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <torusGeometry args={[0.94, 0.31, 12, 24]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#FF88B8' : '#78D8FF'} roughness={0.28} />
              </mesh>
            </group>
          );
        }

        if (decorTheme === 'sectors' || decorTheme === 'piDiscs') {
          return (
            <group key={i} position={[x, 1.2, z]} rotation={[0.35, i, 0]}>
              <mesh>
                <cylinderGeometry args={[1.35, 1.35, 0.34, 24, 1, false, 0, Math.PI * (decorTheme === 'sectors' ? 0.65 : 2)]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#FF8B3D' : '#FFD243'} roughness={0.35} />
              </mesh>
            </group>
          );
        }

        if (decorTheme === 'iceFire') {
          const isIce = side < 0;
          return (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 1.4, 0]} castShadow>
                <coneGeometry args={[0.85, 2.8, isIce ? 6 : 12]} />
                <meshStandardMaterial
                  color={isIce ? '#75DEFF' : '#FF7B42'}
                  emissive={isIce ? '#32B8FF' : '#FF4F1A'}
                  emissiveIntensity={0.3}
                />
              </mesh>
            </group>
          );
        }

        if (decorTheme === 'lanterns' || decorTheme === 'books' || decorTheme === 'frames') {
          return (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 1.6, 0]} castShadow>
                <boxGeometry args={[1.2, 3.2, 0.85]} />
                <meshStandardMaterial color={i % 2 === 0 ? palette.floorAlt : palette.trimNeon} roughness={0.4} />
              </mesh>
              <mesh position={[0, 3.55, 0]}>
                <sphereGeometry args={[0.45, 14, 14]} />
                <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.4} />
              </mesh>
            </group>
          );
        }

        // 通用精緻蛋仔棒棒糖與水晶立柱造景（花草／海底／城堡／太空／皇冠擂台）
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 1.4, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.34, 2.8, 12]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
            </mesh>
            <mesh position={[0, 3.1, 0]}>
              <sphereGeometry args={[0.78, 16, 16]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? palette.floorAlt : palette.accent}
                emissive={i % 2 === 0 ? palette.floorAlt : palette.trimNeon}
                emissiveIntensity={0.22}
                roughness={0.3}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
