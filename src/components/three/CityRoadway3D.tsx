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
    ref.current.position.set(laneX, -0.45, z);
    ref.current.rotation.y = speed >= 0 ? 0 : Math.PI;
  });

  return (
    <group ref={ref} position={[laneX, -0.45, 0]}>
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
}> = ({ minZ, spanLength, isArena }) => {
  const centerZ = (4 + minZ) / 2;
  const roadLen = Math.max(26, Math.abs(minZ) + 28);
  const blockCount = Math.max(3, Math.round(roadLen / 11));

  return (
    <group>
      {/* 城市大片草坪底盤（避開 z-fighting 高度設於 y = -0.85） */}
      <mesh position={[0, -0.88, isArena ? -0.5 : centerZ]} receiveShadow>
        <boxGeometry args={[76, 0.4, roadLen + 42]} />
        <meshStandardMaterial color="#8AD880" roughness={0.88} />
      </mesh>

      {/* 城市主柏油馬路地面（y = -0.62） */}
      <mesh position={[0, -0.62, isArena ? -0.5 : centerZ]} receiveShadow>
        <boxGeometry args={[isArena ? 30 : 21.5, 0.14, roadLen + 20]} />
        <meshStandardMaterial color="#4C5B78" roughness={0.82} />
      </mesh>

      {/* 圓環十字路口的橫向延伸馬路 */}
      {isArena && (
        <mesh position={[0, -0.615, -0.5]} receiveShadow>
          <boxGeometry args={[48, 0.14, 18]} />
          <meshStandardMaterial color="#4C5B78" roughness={0.82} />
        </mesh>
      )}

      {/* 雙側高起奶油紅磚人行道（x = ±12.8） */}
      {([-12.8, 12.8] as const).map((sideX) => (
        <group key={`sidewalk_${sideX}`}>
          <mesh position={[sideX, -0.42, isArena ? -0.5 : centerZ]} receiveShadow>
            <boxGeometry args={[4.4, 0.36, roadLen + 22]} />
            <meshStandardMaterial color="#F7E4C8" roughness={0.78} />
          </mesh>
          <mesh position={[sideX > 0 ? sideX - 2.1 : sideX + 2.1, -0.4, isArena ? -0.5 : centerZ]}>
            <boxGeometry args={[0.25, 0.4, roadLen + 22]} />
            <meshStandardMaterial color="#E58B7B" roughness={0.72} />
          </mesh>
        </group>
      ))}

      {/* 馬路外側車道黃色雙虛線與行人白色斑馬線 */}
      {Array.from({ length: Math.max(4, Math.round(roadLen / 6)) }).map((_, idx) => {
        const z = 7 - idx * 6.5;
        return (
          <group key={`road_mark_${idx}`}>
            {/* 左／右車道黃色分道線 */}
            <mesh position={[-6.8, -0.53, z]}>
              <boxGeometry args={[0.2, 0.04, 2.8]} />
              <meshStandardMaterial color="#FFD54A" />
            </mesh>
            <mesh position={[6.8, -0.53, z]}>
              <boxGeometry args={[0.2, 0.04, 2.8]} />
              <meshStandardMaterial color="#FFD54A" />
            </mesh>

            {/* 每隔一段距離繪製經典白色斑馬線＋交通號誌燈 */}
            {idx % 2 === 0 && !isArena && (
              <group position={[0, -0.52, z]}>
                {[-8.4, -7.2, -6.0, 6.0, 7.2, 8.4].map((zx) => (
                  <mesh key={zx} position={[zx, 0, 0]}>
                    <boxGeometry args={[0.72, 0.04, 2.6]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                ))}
                <CityTrafficLight position={[-10.6, -0.05, 1.4]} phase={idx} />
                <CityTrafficLight position={[10.6, -0.05, -1.4]} phase={idx + 3} />
              </group>
            )}
          </group>
        );
      })}

      {/* 圓環廣場四周斑馬線與號誌燈 */}
      {isArena && (
        <group position={[0, -0.52, -0.5]}>
          {[-11.2, 11.2].map((zx, i) => (
            <group key={zx} position={[0, 0, zx]}>
              {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((xx) => (
                <mesh key={xx} position={[xx, 0, 0]}>
                  <boxGeometry args={[0.7, 0.04, 2.5]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
              ))}
              <CityTrafficLight position={[-6.5, -0.05, 0]} phase={i * 2} />
              <CityTrafficLight position={[6.5, -0.05, 0]} phase={i * 2 + 3} />
            </group>
          ))}
        </group>
      )}

      {/* 兩側街道沿途擺設圖片風格特色建築、甜點商店、櫻花樹與水晶街燈 */}
      {Array.from({ length: blockCount }).map((_, i) => {
        const z = 5 - i * 11;
        return (
          <group key={`block_${i}`}>
            {/* 左側街區交替放：巨型書本學院／鐘樓／糖果商店 */}
            {i % 3 === 0 ? (
              <BookAcademyBuilding3D position={[-15.8, -0.25, z]} scale={0.72} rotationY={Math.PI / 2} />
            ) : i % 3 === 1 ? (
              <ClocktowerBuilding3D position={[-15.5, -0.25, z]} scale={0.75} rotationY={Math.PI / 2} />
            ) : (
              <CandyCityShop3D
                position={[-14.8, -0.25, z]}
                rotationY={Math.PI / 2}
                roofColor="#FF7EA8"
                awningColor="#68D8FF"
              />
            )}

            {/* 右側街區交替放：天文圓頂建築／星願咖啡店／書本學院 */}
            {i % 3 === 0 ? (
              <ObservatoryDomeBuilding3D position={[15.8, -0.25, z]} scale={0.74} rotationY={-Math.PI / 2} />
            ) : i % 3 === 1 ? (
              <CandyCityShop3D
                position={[14.8, -0.25, z]}
                rotationY={-Math.PI / 2}
                roofColor="#5A8DF5"
                awningColor="#FFD14D"
              />
            ) : (
              <BookAcademyBuilding3D position={[15.8, -0.25, z]} scale={0.72} rotationY={-Math.PI / 2} />
            )}

            {/* 行道樹與歐風藍水晶街燈 */}
            <CrystalGardenLamp3D position={[-11.2, -0.25, z + 3.5]} />
            <CrystalGardenLamp3D position={[11.2, -0.25, z - 3.5]} />
            {i % 2 === 0 ? (
              <SakuraTree3D position={[-11.4, -0.25, z - 3.8]} scale={0.76} />
            ) : (
              <FairyOakTree3D position={[-11.4, -0.25, z - 3.8]} scale={0.76} />
            )}
            {i % 2 === 0 ? (
              <FairyOakTree3D position={[11.4, -0.25, z + 3.8]} scale={0.76} />
            ) : (
              <SakuraTree3D position={[11.4, -0.25, z + 3.8]} scale={0.76} />
            )}
          </group>
        );
      })}

      {/* 城市外側車道來回巡航的可愛雙層糖果巴士與計程車（提升活力街景感） */}
      <CruisingCityVehicle
        laneX={-8.4}
        minZ={minZ - 8}
        maxZ={12}
        speed={4.2}
        phase={0}
        color="#FF7DA8"
      />
      <CruisingCityVehicle
        laneX={8.4}
        minZ={minZ - 8}
        maxZ={12}
        speed={-4.6}
        phase={7}
        color="#FFD140"
      />
    </group>
  );
};
