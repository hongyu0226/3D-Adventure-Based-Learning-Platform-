import React from 'react';
import type { CharacterAppearance } from '../../../types/learniverse';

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
