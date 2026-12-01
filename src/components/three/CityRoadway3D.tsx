import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BookAcademyBuilding3D,
  ClocktowerBuilding3D,
  CrystalGardenLamp3D,
  FairyOakTree3D,
  ObservatoryDomeBuilding3D,
  SakuraTree3D,
} from './FairytaleBuildings3D';

/** 糖果夢幻城鎮街道雙層商店屋（搭配條紋遮雨棚與暖光櫥窗） */
const CandyCityShop3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallColor?: string;
  roofColor?: string;
  awningColor?: string;
}> = ({
  position,
  rotationY = 0,
  wallColor = '#FFF6EE',
  roofColor = '#FF7FA8',
  awningColor = '#66BEFF',
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 3.7, 3.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.4, 1.8, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.42} />
      </mesh>
      {/* 一樓條紋小遮雨棚 */}
      <mesh position={[0, 2.0, 2.15]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[3.8, 0.2, 1.0]} />
        <meshStandardMaterial color={awningColor} roughness={0.4} />
      </mesh>
      {/* 明亮櫥窗與門口 */}
      <mesh position={[-1.0, 1.0, 1.84]}>
        <boxGeometry args={[1.35, 1.25, 0.1]} />
        <meshStandardMaterial color="#FFE78C" emissive="#FFBA26" emissiveIntensity={0.38} />
      </mesh>
      <mesh position={[1.1, 0.9, 1.84]}>
        <boxGeometry args={[1.05, 1.75, 0.1]} />
        <meshStandardMaterial color="#9E6334" />
      </mesh>
      <mesh position={[0, 3.05, 1.84]}>
        <boxGeometry args={[2.6, 0.72, 0.1]} />
        <meshStandardMaterial color="#D8F3FF" emissive="#7DD3FC" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

/** 城市路口可愛紅綠燈號誌柱（定時自動變燈） */
const CityTrafficLight: React.FC<{
  position: [number, number, number];
  phase?: number;
}> = ({ position, phase = 0 }) => {
  const redRef = useRef<THREE.MeshStandardMaterial>(null);
  const greenRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const cycle = (clock.getElapsedTime() + phase) % 6;
    const isGreen = cycle < 3.6;
    if (greenRef.current) greenRef.current.emissiveIntensity = isGreen ? 1.5 : 0.1;
    if (redRef.current) redRef.current.emissiveIntensity = !isGreen ? 1.5 : 0.1;
  });

  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.13, 3.0, 10]} />
        <meshStandardMaterial color="#4B5B82" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.1, 0]} castShadow>
        <boxGeometry args={[0.48, 1.05, 0.42]} />
        <meshStandardMaterial color="#27324A" roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.35, 0.22]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial ref={redRef} color="#FF4F64" emissive="#FF2E4C" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 2.85, 0.22]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial ref={greenRef} color="#3FE07D" emissive="#22C55E" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
};

/** 沿著城市外側車道行駛的卡通巴士／糖果小車（營造生動都市街道感，絕不阻擋中央賽道） */
const CruisingCityVehicle: React.FC<{
  laneX: number;
  minZ: number;
  maxZ: number;
  speed: number;
  phase: number;
  color: string;
}> = ({ laneX, minZ, maxZ, speed, phase, color }) => {
  const ref = useRef<THREE.Group>(null);
  const span = Math.max(8, maxZ - minZ);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const raw = (clock.getElapsedTime() * Math.abs(speed) + phase) % span;
    const z = speed >= 0 ? minZ + raw : maxZ - raw;
    ref.current.position.set(laneX, -2.18, z);
    ref.current.rotation.y = speed >= 0 ? 0 : Math.PI;
  });

  return (
    <group ref={ref} position={[laneX, -2.18, 0]}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.55, 1.1, 2.7]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.32, -0.15]}>
        <boxGeometry args={[1.4, 0.55, 2.1]} />
        <meshStandardMaterial color="#FFFDF5" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.25, 0.92]}>
        <boxGeometry args={[1.25, 0.42, 0.08]} />
        <meshStandardMaterial color="#8CE2FF" emissive="#48B8FF" emissiveIntensity={0.25} />
      </mesh>
      {[
        [-0.75, 0.22, 0.8],
        [0.75, 0.22, 0.8],
        [-0.75, 0.22, -0.8],
        [0.75, 0.22, -0.8],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.2, 12]} />
          <meshStandardMaterial color="#252D40" />
        </mesh>
      ))}
    </group>
  );
};

/** 關卡專屬城市馬路、斑馬線、人行道與精靈城鎮建築群（直線大道或圓環廣場兩種配置） */
export const CityBoulevard3D: React.FC<{
  minZ: number;
  spanLength: number;
  isArena: boolean;
}> = ({ minZ, isArena }) => {
  const centerZ = (5 + minZ) / 2;
  const roadLen = Math.max(36, Math.abs(minZ) + 42);
  const blockCount = Math.max(2, Math.min(6, Math.round(roadLen / 18)));
  const sidewalkX = isArena ? 23.5 : 17.8;
  const buildingX = isArena ? 27.8 : 22.0;
  const treeX = isArena ? 21.4 : 15.8;
  const laneOuterX = isArena ? 15.8 : 11.2;

  return (
    <group>
      {/* 下沉式綠意公園草坪底盤，讓中央蛋仔賽道浮於其上、層次清晰不擁擠 */}
      <mesh position={[0, -2.65, isArena ? -0.5 : centerZ]} receiveShadow>
        <boxGeometry args={[108, 0.5, roadLen + 56]} />
        <meshStandardMaterial color="#8BD982" roughness={0.88} />
      </mesh>

      {/* 寬敞整潔的城市柏油景觀大道（y = -2.35） */}
      <mesh position={[0, -2.35, isArena ? -0.5 : centerZ]} receiveShadow>
        <boxGeometry args={[isArena ? 42 : 30.5, 0.16, roadLen + 28]} />
        <meshStandardMaterial color="#4C5B78" roughness={0.82} />
      </mesh>

      {/* 圓形大轉盤廣場下方的橫向延伸十字大道 */}
      {isArena && (
        <mesh position={[0, -2.345, -0.5]} receiveShadow>
          <boxGeometry args={[68, 0.16, 24]} />
          <meshStandardMaterial color="#4C5B78" roughness={0.82} />
        </mesh>
      )}

      {/* 雙側寬距高起奶油紅磚人行道（完全閃開中央蛋仔賽道） */}
      {([-sidewalkX, sidewalkX] as const).map((sideX) => (
        <group key={`sidewalk_${sideX}`}>
          <mesh position={[sideX, -2.14, isArena ? -0.5 : centerZ]} receiveShadow>
            <boxGeometry args={[5.2, 0.4, roadLen + 30]} />
            <meshStandardMaterial color="#F7E4C8" roughness={0.78} />
          </mesh>
          <mesh position={[sideX > 0 ? sideX - 2.48 : sideX + 2.48, -2.12, isArena ? -0.5 : centerZ]}>
            <boxGeometry args={[0.28, 0.44, roadLen + 30]} />
            <meshStandardMaterial color="#E58B7B" roughness={0.72} />
          </mesh>
        </group>
      ))}

      {/* 馬路外側車道雙黃虛線（拉大間距使視覺俐落乾淨） */}
      {Array.from({ length: Math.max(4, Math.min(10, Math.round(roadLen / 9))) }).map((_, idx) => {
        const z = 10 - idx * 9;
        return (
          <group key={`road_mark_${idx}`}>
            <mesh position={[-laneOuterX + 2.4, -2.26, z]}>
              <boxGeometry args={[0.22, 0.04, 3.4]} />
              <meshStandardMaterial color="#FFD54A" />
            </mesh>
            <mesh position={[laneOuterX - 2.4, -2.26, z]}>
              <boxGeometry args={[0.22, 0.04, 3.4]} />
              <meshStandardMaterial color="#FFD54A" />
            </mesh>

            {idx % 3 === 0 && !isArena && (
              <group position={[0, -2.25, z]}>
                {[-12.2, -10.8, 10.8, 12.2].map((zx) => (
                  <mesh key={zx} position={[zx, 0, 0]}>
                    <boxGeometry args={[0.78, 0.04, 2.8]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                ))}
                <CityTrafficLight position={[-14.6, -0.05, 1.6]} phase={idx} />
                <CityTrafficLight position={[14.6, -0.05, -1.6]} phase={idx + 3} />
              </group>
            )}
          </group>
        );
      })}

      {/* 圓環轉盤外圈遠距離十字路口斑馬線與號誌燈 */}
      {isArena && (
        <group position={[0, -2.25, -0.5]}>
          {[-17.5, 17.5].map((zx, i) => (
            <group key={zx} position={[0, 0, zx]}>
              {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((xx) => (
                <mesh key={xx} position={[xx, 0, 0]}>
                  <boxGeometry args={[0.72, 0.04, 2.6]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
              ))}
              <CityTrafficLight position={[-7.5, -0.05, 0]} phase={i * 2} />
              <CityTrafficLight position={[7.5, -0.05, 0]} phase={i * 2 + 3} />
            </group>
          ))}
        </group>
      )}

      {/* 兩側對稱寬距排列的童話街區建築、甜點商店與櫻花行道樹（間隔 18 單位，舒適不重疊） */}
      {Array.from({ length: blockCount }).map((_, i) => {
        const z = 5 - i * 18;
        return (
          <group key={`block_${i}`}>
            {i % 3 === 0 ? (
              <BookAcademyBuilding3D position={[-buildingX, -1.95, z]} scale={0.78} rotationY={Math.PI / 2} />
            ) : i % 3 === 1 ? (
              <ClocktowerBuilding3D position={[-buildingX, -1.95, z]} scale={0.78} rotationY={Math.PI / 2} />
            ) : (
              <CandyCityShop3D
                position={[-buildingX + 0.8, -1.95, z]}
                rotationY={Math.PI / 2}
                roofColor="#FF7EA8"
                awningColor="#68D8FF"
              />
            )}

            {i % 3 === 0 ? (
              <ObservatoryDomeBuilding3D position={[buildingX, -1.95, z]} scale={0.76} rotationY={-Math.PI / 2} />
            ) : i % 3 === 1 ? (
              <CandyCityShop3D
                position={[buildingX - 0.8, -1.95, z]}
                rotationY={-Math.PI / 2}
                roofColor="#5A8DF5"
                awningColor="#FFD14D"
              />
            ) : (
              <BookAcademyBuilding3D position={[buildingX, -1.95, z]} scale={0.78} rotationY={-Math.PI / 2} />
            )}

            <CrystalGardenLamp3D position={[-treeX, -1.95, z + 5.2]} />
            <CrystalGardenLamp3D position={[treeX, -1.95, z - 5.2]} />
            {i % 2 === 0 ? (
              <SakuraTree3D position={[-treeX, -1.95, z - 5.2]} scale={0.74} />
            ) : (
              <FairyOakTree3D position={[-treeX, -1.95, z - 5.2]} scale={0.74} />
            )}
            {i % 2 === 0 ? (
              <FairyOakTree3D position={[treeX, -1.95, z + 5.2]} scale={0.74} />
            ) : (
              <SakuraTree3D position={[treeX, -1.95, z + 5.2]} scale={0.74} />
            )}
          </group>
        );
      })}

      {/* 外側寬敞車道巡航糖果雙層巴士，與主賽道完全分離不重疊 */}
      <CruisingCityVehicle
        laneX={-laneOuterX}
        minZ={minZ - 14}
        maxZ={15}
        speed={4.2}
        phase={0}
        color="#FF7DA8"
      />
      <CruisingCityVehicle
        laneX={laneOuterX}
        minZ={minZ - 14}
        maxZ={15}
        speed={-4.6}
        phase={7}
        color="#FFD140"
      />
    </group>
  );
};
