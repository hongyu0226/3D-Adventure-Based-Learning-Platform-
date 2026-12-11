import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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
  const rotation: [number, number, number] = axis === 'y' ? [0, speed * 0.35, 0] : [0, 0, speed * 0.35];
  return (
    <group position={position} rotation={rotation}>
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
  return (
    <group position={position} rotation={[0, phase * 0.08, 0]}>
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

/** 星光糖果彈力碰碰柱（重繪：雕金底座＋雙層發光霓虹圈＋浮空星冠） */
export const CandyBumperPillar: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#FF6FA8' }) => {
  return (
    <group position={position}>
      {/* 雕金防滑底座 */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.7, 0.24, 20]} />
        <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.06, 8, 24]} />
        <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} />
      </mesh>
      {/* 主彈力柱體 */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.54, 0.96, 20]} />
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.12} />
      </mesh>
      {/* 雙層發光彈力環 */}
      <mesh position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.085, 10, 24]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFA800" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.065, 10, 24]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#93C5FD" emissiveIntensity={0.4} />
      </mesh>
      {/* 圓潤珍珠頂蓋＋浮空水晶星 */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.45, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
};

/** Ｑ彈星光果凍彈跳床（重繪：金屬金邊基座＋晶透發光果凍穹頂＋四角星晶＋浮空躍升環） */
export const EggyBouncePad: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({ position, color = '#FF78B4' }) => {
  return (
    <group position={position}>
      {/* 金屬深藍八角基座 */}
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <cylinderGeometry args={[1.12, 1.26, 0.18, 24]} />
        <meshStandardMaterial color="#1E3A6E" roughness={0.35} metalness={0.42} />
      </mesh>
      {/* 鎏金外框環 */}
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.075, 10, 28]} />
        <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} />
      </mesh>
      {/* 晶透Ｑ彈果凍彈墊（底座以上完整包覆不穿底） */}
      <mesh position={[0, 0.31, 0]} scale={[1, 0.31, 1]}>
        <sphereGeometry args={[0.94, 24, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.48} roughness={0.16} metalness={0.1} />
      </mesh>
      {/* 內部發光彈簧星圈 */}
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.055, 10, 24]} />
        <meshStandardMaterial color="#FFF380" emissive="#FFD024" emissiveIntensity={0.75} />
      </mesh>
      {/* 四角微型能量寶石柱 */}
      {[0, 1, 2, 3].map((idx) => {
        const a = (idx / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={`pad_gem_${idx}`} position={[Math.cos(a) * 1.12, 0.28, Math.sin(a) * 1.12]}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.75} />
          </mesh>
        );
      })}
    </group>
  );
};

/** 蛋仔星速輸送帶（重繪：金屬光軌護欄＋兩側信標燈柱＋動態流動雙層霓虹箭頭） */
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
      const offset = (clock.getElapsedTime() * 2.6) % 1.25;
      arrowGroupRef.current.position.z = sign * offset;
    }
  });

  const beltColor = dirZ <= 0 ? '#1E3461' : '#4C245C';
  const arrowColor = dirZ <= 0 ? accentColor : '#FF78A8';

  return (
    <group position={position}>
      {/* 輸送帶主軌道 */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[width, 0.1, length]} />
        <meshStandardMaterial color={beltColor} roughness={0.38} metalness={0.28} />
      </mesh>
      {/* 兩側雕金與霓虹護欄 */}
      {([-1, 1] as const).map((side) => (
        <group key={`rail_${side}`} position={[side * (width / 2 + 0.14), 0, 0]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.24, 0.18, length + 0.1]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.55} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <boxGeometry args={[0.1, 0.05, length]} />
            <meshStandardMaterial color={arrowColor} emissive={arrowColor} emissiveIntensity={0.75} />
          </mesh>
          {[-length * 0.42, length * 0.42].map((zEnd, zi) => (
            <mesh key={`post_${zi}`} position={[0, 0.28, zEnd]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.65} />
            </mesh>
          ))}
        </group>
      ))}
      {/* 流動雙箭頭光紋 */}
      <group ref={arrowGroupRef}>
        {[-1.5, -0.25, 1.0, 2.25].map((zOff, i) => (
          <group key={i} position={[0, 0.11, zOff]} rotation={[0, sign < 0 ? Math.PI : 0, 0]}>
            <mesh>
              <coneGeometry args={[width * 0.24, 0.56, 3]} />
              <meshStandardMaterial color={arrowColor} emissive={arrowColor} emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[0, 0.01, -0.18]} scale={[0.55, 1, 0.55]}>
              <coneGeometry args={[width * 0.24, 0.42, 3]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** 夢幻機械旋轉大擺錘（重繪：暗金齒輪塔座＋發光能量環防撞桿＋星晶末端球） */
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
      {/* 雙層暗金齒輪轉軸底座 */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.84, 0.32, 20]} />
        <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.48} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.58, 0.58, 18]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.28} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.8} />
      </mesh>
      <group ref={armRef} position={[0, 0.56, 0]}>
        <mesh position={[radius / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.22, Math.max(0.5, radius - 0.5), 8, 16]} />
          <meshStandardMaterial color={barColor} roughness={0.28} />
        </mesh>
        {/* 橫桿發光警戒金環 */}
        {[0.32, 0.66].map((ratio, ri) => (
          <mesh key={`band_${ri}`} position={[radius * ratio, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.25, 0.05, 8, 18]} />
            <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={0.65} />
          </mesh>
        ))}
        {/* 尾端星光球 */}
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshStandardMaterial color="#FFE14D" emissive="#FFA600" emissiveIntensity={0.55} metalness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/** 冒險啟程起跑線（重繪：鑲金格紋跑道＋雙側星光燈柱＋發光水晶冠） */
export const EggyStartLine: React.FC<{
  position: [number, number, number];
  palette: EggyPalette;
  size?: [number, number];
  rotationY?: number;
  isArena?: boolean;
}> = ({ position, palette, size = [7.2, 4.8], rotationY = 0 }) => {
  const [width, depth] = size;
  const tileWidth = width / 8;
  const stripeDepth = Math.min(0.46, depth * 0.1);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 鑲金邊框起跑線棋盤帶 */}
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[width + 0.18, 0.024, stripeDepth + 0.16]} />
        <meshStandardMaterial color="#FACC15" metalness={0.55} roughness={0.26} />
      </mesh>
      {Array.from({ length: 8 }, (_, ix) => (
        <mesh key={`start_${ix}`} position={[-width / 2 + tileWidth * (ix + 0.5), 0.025, 0]} receiveShadow>
          <boxGeometry args={[tileWidth + 0.008, 0.03, stripeDepth]} />
          <meshStandardMaterial color={ix % 2 === 0 ? '#FFFFFF' : '#26355E'} roughness={0.42} />
        </mesh>
      ))}
      {/* 兩側星光燈籠立柱 */}
      {([-1, 1] as const).map((side) => (
        <group key={`post_${side}`} position={[side * (width / 2 - 0.36), 0, -depth * 0.28]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.32, 0.32, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.17, 1.4, 14]} />
            <meshStandardMaterial color={palette.accent} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.66, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.16, 12]} />
            <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.98, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 星門加速光環（重繪：雙側能量塔柱＋雙層逆向旋轉星光環＋底板能量墊） */
export const EggyBoostArch: React.FC<{
  position: [number, number, number];
  accentColor?: string;
}> = ({ position, accentColor = '#46E8FF' }) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 1.9;
    if (innerRingRef.current) innerRingRef.current.rotation.z = -t * 2.6;
  });

  return (
    <group position={position}>
      {/* 發光起跳底墊 */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[3.6, 0.09, 1.45]} />
        <meshStandardMaterial color="#1E3A6E" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <boxGeometry args={[3.1, 0.03, 1.05]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
      </mesh>
      {/* 左右能量支柱 */}
      {([-1.72, 1.72] as const).map((xPos, idx) => (
        <group key={`boost_pylon_${idx}`} position={[xPos, 0, 0]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 1.8, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.92, 0]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.75} />
          </mesh>
        </group>
      ))}
      {/* 雙層逆轉星門光環 */}
      <mesh ref={outerRingRef} position={[0, 1.75, 0]}>
        <torusGeometry args={[1.6, 0.14, 12, 32]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.8} roughness={0.18} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 1.75, 0]}>
        <torusGeometry args={[1.28, 0.07, 10, 6]} />
        <meshStandardMaterial color="#FFE14D" emissive="#FFB800" emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
};

/** 凱旋榮耀終點大拱門（重繪：雙層格紋台階＋雕金立柱＋雙層星虹拱門＋旋轉金色榮耀星晶） */
export const EggyFinishArch: React.FC<{
  position: [number, number, number];
  palette: EggyPalette;
}> = ({ position, palette }) => {
  const starRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (starRef.current) {
      starRef.current.rotation.y = clock.getElapsedTime() * 1.4;
      starRef.current.position.y = 6.75 + Math.sin(clock.getElapsedTime() * 2.4) * 0.14;
    }
  });

  return (
    <group position={position}>
      {/* 終點鑲金台座＋棋盤格地墊 */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.1, 2.3]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.28} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x, ix) =>
        [-0.5, 0.5].map((z, iz) => (
          <mesh key={`${ix}_${iz}`} position={[x, 0.13, z]} receiveShadow>
            <boxGeometry args={[0.98, 0.06, 0.98]} />
            <meshStandardMaterial color={(ix + iz) % 2 === 0 ? '#FFFFFF' : '#1E2F5A'} roughness={0.35} />
          </mesh>
        ))
      )}

      {/* 左／右雕金象牙凱旋立柱 */}
      {([-2.65, 2.65] as const).map((xPos, idx) => (
        <group key={`finish_col_${idx}`} position={[xPos, 0, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.48, 0.56, 0.56, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.36, 3.3, 16]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.06, 8, 20]} />
            <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.06, 8, 20]} />
            <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0, 3.85, 0]} castShadow>
            <cylinderGeometry args={[0.5, 0.36, 0.34, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* 頂部雙層星光凱旋大拱門 */}
      <mesh position={[0, 3.85, 0]}>
        <torusGeometry args={[2.65, 0.28, 12, 36, Math.PI]} />
        <meshStandardMaterial color={palette.trimNeon} emissive={palette.trimNeon} emissiveIntensity={0.48} roughness={0.22} />
      </mesh>
      <mesh position={[0, 3.85, 0]}>
        <torusGeometry args={[2.22, 0.11, 10, 32, Math.PI]} />
        <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={0.6} metalness={0.55} />
      </mesh>

      {/* 頂端旋轉金色榮耀大星晶 */}
      <mesh ref={starRef} position={[0, 6.75, 0]}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshStandardMaterial color="#FFE34F" emissive="#FFA600" emissiveIntensity={0.8} metalness={0.45} roughness={0.18} />
      </mesh>
    </group>
  );
};

/** 完整封閉的立體扇形圓盤（補強切面不破面） */
const SolidSectorDisc: React.FC<{ radius: number; height: number; thetaLength: number; color: string }> = ({
  radius,
  height,
  thetaLength,
  color,
}) => {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, radius, 0, thetaLength, false);
    shape.closePath();
    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 24,
    });
    extruded.rotateX(Math.PI / 2);
    extruded.center();
    return extruded;
  }, [radius, height, thetaLength]);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.35} />
    </mesh>
  );
};

/** 浮空造景石岩雲台底座，讓兩側立柱與雕塑在非平地處也有完整飽滿的下方造型 */
const FloatingSceneryBase: React.FC<{ color: string; radius?: number }> = ({ color, radius = 1.18 }) => (
  <group>
    <mesh position={[0, -0.08, 0]} receiveShadow>
      <cylinderGeometry args={[radius, radius * 0.88, 0.22, 14]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <mesh position={[0, -0.62, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[radius * 0.86, 0.92, 10]} />
      <meshStandardMaterial color="#786A7E" roughness={0.86} />
    </mesh>
  </group>
);

/** 依 30 種章節／魔王主題動態產生兩旁與空中的大型蛋仔派對造景群 */
export const EggyThemeScenery: React.FC<{
  decorTheme: EggyDecorTheme;
  palette: EggyPalette;
  spanLength: number;
  isArena?: boolean;
}> = ({ decorTheme, palette, spanLength, isArena = false }) => {
  const count = Math.max(2, Math.min(4, Math.round(spanLength / 25)));
  const sideOffset = isArena ? 16.8 : 10.2;

  // 空中旋轉風車葉片元件
  const WindTurbine: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
    return (
      <group position={pos}>
        <FloatingSceneryBase color={palette.floorMain} radius={1.15} />
        <mesh position={[0, 2.5, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.32, 5, 12]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <group position={[0, 4.9, 0.25]} rotation={[0, 0, 0.22]}>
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
      {/* 依章節主題在道路兩側稀疏、對稱地配置大型靜態布景；道路中線與跳躍區保持淨空。 */}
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
              {decorTheme === 'sectors' ? (
                <SolidSectorDisc radius={1.35} height={0.34} thetaLength={Math.PI * 0.65} color={i % 2 === 0 ? '#FF8B3D' : '#FFD243'} />
              ) : (
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[1.35, 1.35, 0.34, 24]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#FF8B3D' : '#FFD243'} roughness={0.35} />
                </mesh>
              )}
            </group>
          );
        }

        if (decorTheme === 'iceFire') {
          const isIce = side < 0;
          return (
            <group key={i} position={[x, 0, z]}>
              <FloatingSceneryBase color={isIce ? '#E0F7FF' : '#FFE4D6'} radius={1.2} />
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
              <FloatingSceneryBase color={palette.floorMain} radius={1.24} />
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
            <FloatingSceneryBase color={palette.floorMain} radius={1.08} />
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
