import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CharacterAppearance } from '../../types/learniverse';
import {
  getOutfitSleeveColor,
  getShoePalette,
  MascotExpressionFace,
  MascotHairLayer,
  MascotOutfitLayer,
} from './ChibiBeanParts';
import {
  MascotBackpackLayer,
  MascotBodyAccessoryLayer,
  MascotHatLayer,
  MascotHeldProp,
} from './ChibiBeanGear';

interface ChibiBeanMascotProps {
  appearance: CharacterAppearance;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  isMoving?: boolean;
  isBouncing?: boolean;
  isAttacking?: boolean;
  isLabCoat?: boolean;
  onClick?: () => void;
}

/** 完美還原參考圖蛋仔派對造型的 3D 角色本體（粉嫩圓形凹框臉盤＋厚實下垂小手＋藍條紋白襪小白鞋） */
export const ChibiBeanMascot: React.FC<ChibiBeanMascotProps> = ({
  appearance,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  isMoving = false,
  isBouncing = false,
  isAttacking = false,
  isLabCoat = false,
  onClick,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftFootRef = useRef<THREE.Group>(null);
  const rightFootRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const attackStartedAtRef = useRef<number | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (isAttacking && attackStartedAtRef.current === null) attackStartedAtRef.current = t;
    if (!isAttacking) attackStartedAtRef.current = null;
    const attackProgress = isAttacking && attackStartedAtRef.current !== null
      ? THREE.MathUtils.clamp((t - attackStartedAtRef.current) / 0.46, 0, 1)
      : 0;
    const punchStrength = !isAttacking ? 0 : attackProgress < 0.3
      ? Math.sin((attackProgress / 0.3) * Math.PI * 0.5)
      : attackProgress < 0.56 ? 1
        : 1 - Math.sin(((attackProgress - 0.56) / 0.44) * Math.PI * 0.5) * 0.9;
    if (rootRef.current) {
      if (isMoving) {
        rootRef.current.position.y = Math.abs(Math.sin(t * 11)) * 0.045;
        rootRef.current.rotation.z = Math.sin(t * 11) * 0.025;
      } else if (isBouncing) {
        rootRef.current.position.y = Math.sin(t * 2.6) * 0.07;
        rootRef.current.rotation.z = 0;
      } else {
        rootRef.current.position.y = Math.sin(t * 2) * 0.03;
        rootRef.current.rotation.z = 0;
      }
      rootRef.current.rotation.x = isAttacking ? -0.08 - punchStrength * 0.16 : 0;
    }

    const swing = isMoving ? Math.sin(t * 11) * 0.35 : 0;
    if (leftFootRef.current && rightFootRef.current) {
      leftFootRef.current.position.z = 0.04 + swing * 0.42;
      rightFootRef.current.position.z = 0.04 - swing * 0.42;
      leftFootRef.current.position.y = 0.14 + Math.max(0, swing) * 0.12;
      rightFootRef.current.position.y = 0.14 + Math.max(0, -swing) * 0.12;
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (isAttacking) {
        // 右手向前揮拳，左手向後張開平衡，攻擊姿勢維持完整命中時段。
        leftArmRef.current.rotation.x = 0.18 + punchStrength * 0.28;
        leftArmRef.current.rotation.z = -0.42 - punchStrength * 0.34;
        rightArmRef.current.rotation.x = 0.08 - punchStrength * 2.0;
        rightArmRef.current.rotation.z = 0.24 + punchStrength * 0.78;
      } else {
        leftArmRef.current.rotation.x = 0.08 - swing * 0.85;
        leftArmRef.current.rotation.z = -0.24;
        rightArmRef.current.rotation.x = 0.08 + swing * 0.85;
        rightArmRef.current.rotation.z = 0.24;
      }
    }
  });

  const sleeveColor = getOutfitSleeveColor(appearance.outfitId, appearance.bodyColor, isLabCoat);
  const shoeColors = getShoePalette(appearance.shoesId);
  const hasOutfit = (appearance.outfitId && appearance.outfitId !== 'outfit_none') || isLabCoat;
  const pawColor = hasOutfit ? '#FFE7D6' : appearance.bodyColor;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* 保留場景原有的投射陰影；角色本體不再額外繪製圓形腳底陰影 */}
      <group ref={rootRef}>
        {/* 蛋仔本體球形軀幹＋經典粉嫩圓形凹框臉盤 */}
        <group position={[0, 0.9, 0]} scale={[1.06, 1.0, 0.96]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.62, 36, 36]} />
            <meshStandardMaterial color={appearance.bodyColor} roughness={0.44} metalness={0.02} />
          </mesh>
          {/* 臉盤邊緣微深壓痕細圈（通用於所有膚色） */}
          <mesh rotation={[Math.PI / 2 - 0.19, 0, 0]}>
            <sphereGeometry args={[0.6225, 32, 24, 0, Math.PI * 2, 0, 0.705]} />
            <meshStandardMaterial color="#2D1B0B" transparent opacity={0.14} roughness={0.65} />
          </mesh>
          {/* 正面粉嫩奶油圓臉盤 */}
          <mesh rotation={[Math.PI / 2 - 0.19, 0, 0]}>
            <sphereGeometry args={[0.625, 32, 24, 0, Math.PI * 2, 0, 0.68]} />
            <meshStandardMaterial color="#FFE7D6" roughness={0.48} />
          </mesh>
        </group>

        {/* 身體衣服穿搭層 */}
        <MascotOutfitLayer outfitId={appearance.outfitId} isLabCoat={isLabCoat} />

        {/* 左側厚實下垂帶拇指小圓手（完全還原參考圖手臂線條與手套感） */}
        <group ref={leftArmRef} position={[-0.64, 0.8, 0.03]} rotation={[0.08, 0, -0.24]}>
          <mesh position={[0, -0.1, 0]} scale={[1.06, 1.0, 0.95]} castShadow>
            <capsuleGeometry args={[0.132, 0.15, 8, 14]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.23, 0.01]} castShadow>
            <sphereGeometry args={[0.152, 14, 14]} />
            <meshStandardMaterial color={pawColor} roughness={0.44} />
          </mesh>
          {/* 小巧內側大拇指 */}
          <mesh position={[0.1, -0.19, 0.1]} rotation={[0.2, 0, -0.3]}>
            <sphereGeometry args={[0.066, 10, 10]} />
            <meshStandardMaterial color={pawColor} roughness={0.44} />
          </mesh>
          <MascotHeldProp accessoryId={appearance.accessoryId} hand="left" />
        </group>

        {/* 右側厚實下垂帶拇指小圓手＋手持配件 */}
        <group ref={rightArmRef} position={[0.64, 0.8, 0.03]} rotation={[0.08, 0, 0.24]}>
          <mesh position={[0, -0.1, 0]} scale={[1.06, 1.0, 0.95]} castShadow>
            <capsuleGeometry args={[0.132, 0.15, 8, 14]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.23, 0.01]} castShadow>
            <sphereGeometry args={[0.152, 14, 14]} />
            <meshStandardMaterial color={pawColor} roughness={0.44} />
          </mesh>
          <mesh position={[-0.1, -0.19, 0.1]} rotation={[0.2, 0, 0.3]}>
            <sphereGeometry args={[0.066, 10, 10]} />
            <meshStandardMaterial color={pawColor} roughness={0.44} />
          </mesh>
          <MascotHeldProp accessoryId={appearance.accessoryId} hand="right" />
        </group>

        {/* 左腳：短壯小腿＋藏青條紋白短襪＋圓滾滾鞋身與平底鞋墊 */}
        <group ref={leftFootRef} position={[-0.23, 0.14, 0.04]}>
          <mesh position={[0, 0.18, -0.02]} castShadow>
            <cylinderGeometry args={[0.115, 0.12, 0.16, 16]} />
            <meshStandardMaterial color={appearance.bodyColor} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.08, -0.01]} castShadow>
            <cylinderGeometry args={[0.142, 0.138, 0.1, 18]} />
            <meshStandardMaterial color={shoeColors.sock} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.112, -0.01]}>
            <cylinderGeometry args={[0.147, 0.147, 0.028, 18]} />
            <meshStandardMaterial color={shoeColors.stripe} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.025, 0.05]} scale={[1.05, 0.68, 1.38]} castShadow>
            <sphereGeometry args={[0.168, 16, 16]} />
            <meshStandardMaterial color={shoeColors.main} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.088, 0.05]} scale={[1.08, 0.22, 1.4]}>
            <sphereGeometry args={[0.168, 14, 10]} />
            <meshStandardMaterial color={shoeColors.sole} roughness={0.45} />
          </mesh>
          {appearance.shoesId === 'shoes_pink_ribbon' && (
            <mesh position={[0, 0.07, 0.17]}>
              <boxGeometry args={[0.12, 0.05, 0.05]} />
              <meshStandardMaterial color={shoeColors.accent} />
            </mesh>
          )}
          {appearance.shoesId === 'shoes_dino_claw' && (
            <>
              <mesh position={[-0.06, -0.05, 0.25]} rotation={[0.5, 0, 0]}>
                <coneGeometry args={[0.042, 0.1, 8]} />
                <meshStandardMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[0.06, -0.05, 0.25]} rotation={[0.5, 0, 0]}>
                <coneGeometry args={[0.042, 0.1, 8]} />
                <meshStandardMaterial color="#FFFDF5" />
              </mesh>
            </>
          )}
        </group>

        {/* 右腳：短壯小腿＋藏青條紋白短襪＋圓滾滾鞋身與平底鞋墊 */}
        <group ref={rightFootRef} position={[0.23, 0.14, 0.04]}>
          <mesh position={[0, 0.18, -0.02]} castShadow>
            <cylinderGeometry args={[0.115, 0.12, 0.16, 16]} />
            <meshStandardMaterial color={appearance.bodyColor} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.08, -0.01]} castShadow>
            <cylinderGeometry args={[0.142, 0.138, 0.1, 18]} />
            <meshStandardMaterial color={shoeColors.sock} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.112, -0.01]}>
            <cylinderGeometry args={[0.147, 0.147, 0.028, 18]} />
            <meshStandardMaterial color={shoeColors.stripe} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.025, 0.05]} scale={[1.05, 0.68, 1.38]} castShadow>
            <sphereGeometry args={[0.168, 16, 16]} />
            <meshStandardMaterial color={shoeColors.main} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.088, 0.05]} scale={[1.08, 0.22, 1.4]}>
            <sphereGeometry args={[0.168, 14, 10]} />
            <meshStandardMaterial color={shoeColors.sole} roughness={0.45} />
          </mesh>
          {appearance.shoesId === 'shoes_pink_ribbon' && (
            <mesh position={[0, 0.07, 0.17]}>
              <boxGeometry args={[0.12, 0.05, 0.05]} />
              <meshStandardMaterial color={shoeColors.accent} />
            </mesh>
          )}
          {appearance.shoesId === 'shoes_dino_claw' && (
            <>
              <mesh position={[-0.06, -0.05, 0.25]} rotation={[0.5, 0, 0]}>
                <coneGeometry args={[0.042, 0.1, 8]} />
                <meshStandardMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[0.06, -0.05, 0.25]} rotation={[0.5, 0, 0]}>
                <coneGeometry args={[0.042, 0.1, 8]} />
                <meshStandardMaterial color="#FFFDF5" />
              </mesh>
            </>
          )}
        </group>

        {/* 七大生動臉部表情（緊貼粉嫩臉盤前方） */}
        <MascotExpressionFace expressionId={appearance.expressionId} />

        {/* 胸前／臉部配件 */}
        <MascotBodyAccessoryLayer accessoryId={appearance.accessoryId} />

        {/* 3D 髮型圖層 */}
        <MascotHairLayer hairId={appearance.hairId} />

        {/* 頭飾帽子圖層 */}
        <MascotHatLayer hatId={appearance.hatId} />

        {/* 背部背包／披風圖層 */}
        <MascotBackpackLayer backpackId={appearance.backpackId} />
      </group>
    </group>
  );
};
