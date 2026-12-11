import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EggyDecorTheme } from '../../data/eggyStageMatrix';

export type UnderStageEffectKind =
  | 'magma'
  | 'ocean'
  | 'cyber'
  | 'clouds'
  | 'sakura'
  | 'starlight'
  | 'iceFire';

interface UnderStageAnimations3DProps {
  sceneId: string;
  decorTheme?: EggyDecorTheme;
  minZ: number;
  spanLength: number;
  isArena?: boolean;
  isBoss?: boolean;
  arenaRadius?: number;
  lowQuality?: boolean;
}

/** 依單元主題與場景 ID 挑選最適合的關卡底層動態特效 */
export function resolveUnderStageEffect(
  sceneId: string,
  decorTheme?: EggyDecorTheme,
  isBoss = false,
): UnderStageEffectKind {
  if (decorTheme === 'iceFire' || sceneId.includes('ice')) return 'iceFire';

  if (
    sceneId === 'boss-chinese-ink-dragon' ||
    sceneId === 'boss-social-justice-titan' ||
    sceneId === 'chinese-fire-companion' ||
    sceneId.includes('breakfast')
  ) {
    return 'magma';
  }

  if (
    sceneId === 'boss-english-treasure-ship' ||
    sceneId === 'chinese-red-cliffs' ||
    decorTheme === 'ocean' ||
    decorTheme === 'ships' ||
    decorTheme === 'lighthouse' ||
    sceneId.includes('ocean') ||
    sceneId.includes('breath')
  ) {
    return 'ocean';
  }

  if (
    sceneId === 'boss-science-magnetic-reactor' ||
    decorTheme === 'circuit' ||
    decorTheme === 'coil' ||
    decorTheme === 'maglev' ||
    decorTheme === 'compass' ||
    decorTheme === 'gears' ||
    sceneId.includes('digital') ||
    sceneId.includes('magnet') ||
    sceneId.includes('electro') ||
    sceneId.includes('sum-difference-lab') ||
    sceneId.includes('language-workshop')
  ) {
    return 'cyber';
  }

  if (
    decorTheme === 'jungle' ||
    decorTheme === 'dnaHelix' ||
    decorTheme === 'plaza' ||
    decorTheme === 'votes' ||
    sceneId.includes('garden') ||
    sceneId.includes('ecosystem') ||
    sceneId.includes('market') ||
    sceneId.includes('farm')
  ) {
    return 'sakura';
  }

  if (
    sceneId === 'boss-math-geometry-core' ||
    decorTheme === 'piDiscs' ||
    decorTheme === 'sectors' ||
    decorTheme === 'patternHex' ||
    decorTheme === 'mathBlocks' ||
    decorTheme === 'scaleBlocks' ||
    sceneId.includes('theatre') ||
    sceneId.includes('holmes') ||
    sceneId.includes('photo') ||
    sceneId.includes('wulin')
  ) {
    return 'starlight';
  }

  if (isBoss) return 'magma';
  return 'clouds';
}

interface EffectPalette {
  baseA: string;
  baseB: string;
  veinA: string;
  veinB: string;
  primaryColor: string;
  primaryEmissive: string;
  secondaryColor: string;
  secondaryEmissive: string;
  coreColor: string;
  particleColor: string;
  rippleColor: string;
}

const EFFECT_PALETTES: Record<UnderStageEffectKind, EffectPalette> = {
  magma: {
    baseA: '#F95738',
    baseB: '#FF8C24',
    veinA: 'rgba(186, 42, 34, 0.72)',
    veinB: 'rgba(255, 245, 150, 0.85)',
    primaryColor: '#FF4F28',
    primaryEmissive: '#FF3B1F',
    secondaryColor: '#FFA31A',
    secondaryEmissive: '#FF8C00',
    coreColor: '#FFF6A8',
    particleColor: '#FFE873',
    rippleColor: '#FFE570',
  },
  ocean: {
    baseA: '#1D9BF0',
    baseB: '#38BDF8',
    veinA: 'rgba(14, 116, 144, 0.52)',
    veinB: 'rgba(224, 247, 255, 0.86)',
    primaryColor: '#38BDF8',
    primaryEmissive: '#0284C7',
    secondaryColor: '#67E8F9',
    secondaryEmissive: '#22D3EE',
    coreColor: '#ECFEFF',
    particleColor: '#E0F7FF',
    rippleColor: '#BAE6FD',
  },
  cyber: {
    baseA: '#312E81',
    baseB: '#4338CA',
    veinA: 'rgba(56, 189, 248, 0.65)',
    veinB: 'rgba(232, 121, 249, 0.8)',
    primaryColor: '#22D3EE',
    primaryEmissive: '#06B6D4',
    secondaryColor: '#C084FC',
    secondaryEmissive: '#A855F7',
    coreColor: '#F0ABFC',
    particleColor: '#67E8F9',
    rippleColor: '#38BDF8',
  },
  clouds: {
    baseA: '#93C5FD',
    baseB: '#BAE6FD',
    veinA: 'rgba(255, 255, 255, 0.68)',
    veinB: 'rgba(254, 243, 199, 0.75)',
    primaryColor: '#FFFFFF',
    primaryEmissive: '#E0F2FE',
    secondaryColor: '#FFFBEB',
    secondaryEmissive: '#FDE68A',
    coreColor: '#FFFFFF',
    particleColor: '#FEF08A',
    rippleColor: '#FFFFFF',
  },
  sakura: {
    baseA: '#5EEAD4',
    baseB: '#86EFAC',
    veinA: 'rgba(16, 185, 129, 0.4)',
    veinB: 'rgba(255, 228, 240, 0.78)',
    primaryColor: '#FF8FB8',
    primaryEmissive: '#F472B6',
    secondaryColor: '#FFC2DB',
    secondaryEmissive: '#FB7185',
    coreColor: '#FFF1F5',
    particleColor: '#FEF08A',
    rippleColor: '#FBCFE8',
  },
  starlight: {
    baseA: '#4338CA',
    baseB: '#6D28D9',
    veinA: 'rgba(129, 140, 248, 0.5)',
    veinB: 'rgba(253, 224, 71, 0.82)',
    primaryColor: '#A78BFA',
    primaryEmissive: '#7C3AED',
    secondaryColor: '#38BDF8',
    secondaryEmissive: '#0EA5E9',
    coreColor: '#FEF08A',
    particleColor: '#FDE047',
    rippleColor: '#C4B5FD',
  },
  iceFire: {
    baseA: '#38BDF8',
    baseB: '#FF6B35',
    veinA: 'rgba(186, 230, 253, 0.75)',
    veinB: 'rgba(255, 240, 150, 0.85)',
    primaryColor: '#FF5E36',
    primaryEmissive: '#FF3B1F',
    secondaryColor: '#38BDF8',
    secondaryEmissive: '#0284C7',
    coreColor: '#FFF7B8',
    particleColor: '#FDE68A',
    rippleColor: '#BAE6FD',
  },
};

/** 依主題繪製可無縫捲動的 512×512 底層貼圖（熔岩、海浪水波、電路矩陣、花草、星雲或雲浪） */
function createThemeFlowTexture(kind: UnderStageEffectKind): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const pal = EFFECT_PALETTES[kind];

  const baseGrad = ctx.createLinearGradient(0, 0, 512, 512);
  baseGrad.addColorStop(0, pal.baseA);
  baseGrad.addColorStop(1, pal.baseB);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  let seed = kind.length * 421 + 109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (kind === 'cyber') {
    // 霓虹數位電路格線＋發光節點
    ctx.strokeStyle = pal.veinA;
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const p = (i / 8) * 512 + 32;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.veinB;
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(rand() * 8) * 64 + 32;
      const y = Math.floor(rand() * 8) * 64 + 32;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'starlight') {
    // 星雲星塵光暈＋閃耀八芒星斑點
    for (let i = 0; i < 24; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 24 + rand() * 56;
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const g = ctx.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, r);
          g.addColorStop(0, pal.veinA);
          g.addColorStop(1, 'rgba(67, 56, 202, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    for (let i = 0; i < 42; i++) {
      const sx = rand() * 512;
      const sy = rand() * 512;
      ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + rand() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 流體光斑與波浪流線（適用於火焰、海浪、雲海、花海與冰火）
    for (let i = 0; i < 30; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      const rx = 28 + rand() * 50;
      const ry = 20 + rand() * 36;
      const rot = rand() * Math.PI;
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(rot);
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
          g.addColorStop(0, pal.veinA);
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.lineWidth = kind === 'clouds' ? 14 : 7;
    ctx.lineCap = 'round';
    for (let lane = 0; lane < 7; lane++) {
      const baseX = (lane / 7) * 512 + 24;
      ctx.strokeStyle = pal.veinB;
      ctx.beginPath();
      for (let py = 0; py <= 512; py += 16) {
        const wave = Math.sin((py / 512) * Math.PI * 2 + lane * 1.1) * 24;
        if (py === 0) ctx.moveTo(baseX + wave, py);
        else ctx.lineTo(baseX + wave, py);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const SURFACE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vWorldX;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldX = wp.x;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SURFACE_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform vec2 uRepeat;
  uniform float uCircular;
  uniform float uIntensity;
  uniform float uSpeed;
  uniform float uIsIceFire;
  varying vec2 vUv;
  varying float vWorldX;

  void main() {
    vec2 flowA = vUv * uRepeat + vec2(sin(vUv.y * 12.0 + uTime * 1.8) * 0.06, -uTime * uSpeed);
    vec2 flowB = vUv * (uRepeat * 0.72) + vec2(-uTime * (uSpeed * 0.42), uTime * (uSpeed * 0.65) + cos(vUv.x * 10.0 + uTime * 1.5) * 0.05);

    vec3 colA = texture2D(uMap, flowA).rgb;
    vec3 colB = texture2D(uMap, flowB).rgb;
    vec3 color = mix(colA, colB, 0.42) * uIntensity;

    // 若為冰火雙溫極地，左側過渡成極寒藍白冰霜、右側為熾熱熔岩火海
    if (uIsIceFire > 0.5) {
      float heatMix = smoothstep(-2.4, 2.4, vWorldX + sin(vUv.y * 14.0 + uTime * 2.2) * 0.85);
      vec3 iceTint = vec3(0.45, 0.88, 1.0) * (0.9 + 0.14 * sin(uTime * 2.2 + vUv.y * 8.0));
      vec3 fireTint = vec3(1.0, 0.48, 0.18) * (0.95 + 0.15 * sin(uTime * 3.0 + vUv.x * 9.0));
      color = mix(iceTint, fireTint, heatMix) * (0.85 + 0.25 * colA.r);
    } else {
      float pulse = 0.94 + 0.09 * sin(uTime * 2.2 + (vUv.x + vUv.y) * 8.0);
      color *= pulse;
    }

    float edgeAlpha = 1.0;
    if (uCircular > 0.5) {
      float d = length((vUv - vec2(0.5)) * 2.0);
      edgeAlpha = 1.0 - smoothstep(0.68, 1.0, d);
    } else {
      float fadeX = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
      float fadeY = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
      edgeAlpha = fadeX * fadeY;
    }

    gl_FragColor = vec4(color, edgeAlpha * 0.94);
  }
`;

interface PrimaryNodeSeed {
  x: number;
  z: number;
  baseScale: number;
  heightMult: number;
  speed: number;
  phase: number;
  swayAmp: number;
}

interface ParticleSeed {
  x: number;
  z: number;
  speed: number;
  phase: number;
  driftRadius: number;
  scale: number;
}

interface RippleSeed {
  x: number;
  z: number;
  speed: number;
  phase: number;
  maxScale: number;
}

/**
 * 依主題變化呈現的關卡場景底層動態動畫系統：
 * - magma：流動熔岩火海＋三層躍動火舌＋火星餘燼＋爆裂氣泡
 * - ocean：碧藍閃耀海浪＋螺旋上升水泡＋浪花光環
 * - cyber：霓虹電路矩陣＋上下跳動光能矩陣柱＋高速資料粒子
 * - clouds：日光軟綿漂浮雲朵＋暖金星塵
 * - sakura：翡翠草花流光＋飄舞櫻花粉瓣＋螢火蟲微光
 * - starlight：深空星雲銀河＋懸浮自轉星晶＋魔法光環
 * - iceFire：左側極地寒冰晶柱飄雪／右側熾熱火焰餘燼
 */
export const UnderStageAnimations3D: React.FC<UnderStageAnimations3DProps> = ({
  sceneId,
  decorTheme,
  minZ,
  spanLength,
  isArena = false,
  isBoss = false,
  arenaRadius = 13.5,
  lowQuality = false,
}) => {
  const effectKind = useMemo(
    () => resolveUnderStageEffect(sceneId, decorTheme, isBoss),
    [sceneId, decorTheme, isBoss],
  );
  const pal = EFFECT_PALETTES[effectKind];

  const primaryRef = useRef<THREE.InstancedMesh>(null);
  const secondaryRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const particleRef = useRef<THREE.InstancedMesh>(null);
  const bubbleRef = useRef<THREE.InstancedMesh>(null);
  const rippleRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seaY = -4.42;

  const flowTex = useMemo(() => createThemeFlowTexture(effectKind), [effectKind]);

  const surfaceMaterial = useMemo(() => {
    const repeatZ = isArena ? 5.0 : Math.max(4, Math.round(spanLength / 10));
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: flowTex },
        uTime: { value: 0 },
        uRepeat: { value: new THREE.Vector2(isArena ? 5.0 : 3.6, repeatZ) },
        uCircular: { value: isArena ? 1.0 : 0.0 },
        uIntensity: { value: isBoss ? 1.16 : 1.04 },
        uSpeed: { value: effectKind === 'clouds' ? 0.05 : effectKind === 'cyber' ? 0.19 : 0.13 },
        uIsIceFire: { value: effectKind === 'iceFire' ? 1.0 : 0.0 },
      },
      vertexShader: SURFACE_VERTEX_SHADER,
      fragmentShader: SURFACE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
  }, [flowTex, isArena, isBoss, spanLength, effectKind]);

  useEffect(() => {
    return () => {
      flowTex.dispose();
      surfaceMaterial.dispose();
    };
  }, [flowTex, surfaceMaterial]);

  const { primaryNodes, particles, ripples } = useMemo(() => {
    let seed = effectKind.length * 911 + (isBoss ? 4099 : 1337);
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const nodeCount = lowQuality ? 20 : isBoss ? 42 : 34;
    const particleCount = lowQuality ? 24 : isBoss ? 64 : 48;
    const rippleCount = lowQuality ? 10 : 18;

    const nodes: PrimaryNodeSeed[] = [];
    const particleList: ParticleSeed[] = [];
    const rippleList: RippleSeed[] = [];

    if (isArena) {
      for (let i = 0; i < nodeCount; i++) {
        const ang = (i / nodeCount) * Math.PI * 2 + (rand() - 0.5) * 0.14;
        const r = arenaRadius + 1.1 + rand() * 7.8;
        nodes.push({
          x: Math.cos(ang) * r,
          z: Math.sin(ang) * r - 0.5,
          baseScale: 0.78 + rand() * 0.68,
          heightMult: 1.0 + rand() * 0.7,
          speed: 2.2 + rand() * 2.4,
          phase: rand() * Math.PI * 2,
          swayAmp: 0.12 + rand() * 0.14,
        });
      }
      for (let i = 0; i < particleCount; i++) {
        const ang = rand() * Math.PI * 2;
        const r = arenaRadius - 0.4 + rand() * 10.5;
        particleList.push({
          x: Math.cos(ang) * r,
          z: Math.sin(ang) * r - 0.5,
          speed: 0.36 + rand() * 0.48,
          phase: rand(),
          driftRadius: 0.4 + rand() * 0.85,
          scale: 0.1 + rand() * 0.13,
        });
      }
      for (let i = 0; i < rippleCount; i++) {
        const ang = (i / rippleCount) * Math.PI * 2 + rand() * 0.3;
        const r = arenaRadius + 1.8 + rand() * 8.5;
        rippleList.push({
          x: Math.cos(ang) * r,
          z: Math.sin(ang) * r - 0.5,
          speed: 0.34 + rand() * 0.34,
          phase: rand(),
          maxScale: 0.46 + rand() * 0.48,
        });
      }
    } else {
      const zMin = minZ - 4;
      const zMax = 7.5;
      for (let i = 0; i < nodeCount; i++) {
        const t = i / Math.max(1, nodeCount - 1);
        const z = zMax - t * (zMax - zMin) + (rand() - 0.5) * 1.8;
        const lane = i % 3;
        const x =
          lane === 0
            ? (rand() - 0.5) * 7.6
            : (lane === 1 ? -1 : 1) * (4.6 + rand() * 6.8);
        nodes.push({
          x,
          z,
          baseScale: 0.72 + rand() * 0.65,
          heightMult: 0.95 + rand() * 0.65,
          speed: 2.2 + rand() * 2.4,
          phase: rand() * Math.PI * 2,
          swayAmp: 0.11 + rand() * 0.13,
        });
      }
      for (let i = 0; i < particleCount; i++) {
        const z = zMax - rand() * (zMax - zMin);
        const x = (rand() - 0.5) * 20;
        particleList.push({
          x,
          z,
          speed: 0.34 + rand() * 0.48,
          phase: rand(),
          driftRadius: 0.35 + rand() * 0.75,
          scale: 0.09 + rand() * 0.12,
        });
      }
      for (let i = 0; i < rippleCount; i++) {
        const t = (i + 0.5) / rippleCount;
        const z = zMax - t * (zMax - zMin) + (rand() - 0.5) * 2.2;
        const x = (rand() - 0.5) * 16;
        rippleList.push({
          x,
          z,
          speed: 0.32 + rand() * 0.36,
          phase: rand(),
          maxScale: 0.42 + rand() * 0.45,
        });
      }
    }

    return { primaryNodes: nodes, particles: particleList, ripples: rippleList };
  }, [effectKind, isArena, isBoss, arenaRadius, minZ, lowQuality]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    surfaceMaterial.uniforms.uTime.value = t;

    // 1. 依主題更新主要立體動畫物件群
    if (primaryRef.current && secondaryRef.current && coreRef.current) {
      for (let i = 0; i < primaryNodes.length; i++) {
        const f = primaryNodes[i];
        const flicker = Math.sin(t * f.speed + f.phase) * 0.25 + Math.sin(t * f.speed * 1.6 + f.phase) * 0.12;

        if (effectKind === 'magma' || (effectKind === 'iceFire' && f.x >= 0)) {
          // 躍動火舌（外紅焰、中橘焰、內金芯）
          const hOuter = Math.max(0.55, f.heightMult * (1.05 + flicker));
          const rOuter = f.baseScale * (1.0 - flicker * 0.16);
          const swayZ = Math.sin(t * (f.speed * 0.65) + f.phase) * f.swayAmp;
          const swayX = Math.cos(t * (f.speed * 0.52) + f.phase * 1.3) * f.swayAmp;

          dummy.position.set(f.x, seaY + hOuter * 0.68, f.z);
          dummy.rotation.set(swayX, f.phase + t * 0.45, swayZ);
          dummy.scale.set(rOuter, hOuter, rOuter);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          if (effectKind === 'magma') {
            const hMid = hOuter * 0.78;
            dummy.position.set(f.x + swayZ * 0.22, seaY + hMid * 0.64, f.z - swayX * 0.22);
            dummy.scale.set(rOuter * 0.7, hMid, rOuter * 0.7);
            dummy.updateMatrix();
            secondaryRef.current.setMatrixAt(i, dummy.matrix);
          } else {
            dummy.scale.setScalar(0.001);
            dummy.updateMatrix();
            secondaryRef.current.setMatrixAt(i, dummy.matrix);
          }

          const hCore = hOuter * 0.52;
          dummy.position.set(f.x, seaY + hCore * 0.62, f.z);
          dummy.scale.set(rOuter * 0.42, hCore, rOuter * 0.42);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else if (effectKind === 'iceFire' && f.x < 0) {
          // 冰火極地左側：發光藍冰晶柱緩慢上下呼吸
          const hIce = f.heightMult * (0.95 + Math.sin(t * 1.6 + f.phase) * 0.14);
          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, seaY + hIce * 0.62, f.z);
          dummy.rotation.set(0.08 * Math.sin(f.phase), f.phase + t * 0.35, 0.08 * Math.cos(f.phase));
          dummy.scale.set(f.baseScale * 0.85, hIce, f.baseScale * 0.85);
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, seaY + hIce * 0.45, f.z);
          dummy.scale.set(f.baseScale * 0.36, hIce * 0.6, f.baseScale * 0.36);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else if (effectKind === 'ocean') {
          // 海洋氣泡流＋水浪湧動：圓球與水花波柱起伏交錯
          const waveY = Math.sin(t * 2.1 + f.phase) * 0.28;
          const rise = ((t * 0.28 + f.phase * 0.3) % 1) * 3.1;
          dummy.position.set(f.x, seaY + 0.15 + waveY, f.z);
          dummy.rotation.set(0, t * 0.5 + f.phase, 0);
          dummy.scale.set(f.baseScale * 1.15, 0.26 + waveY * 0.22, f.baseScale * 1.15);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          const bubScale = f.baseScale * 0.38 * Math.sin((rise / 3.1) * Math.PI);
          dummy.position.set(f.x + Math.sin(t * 2 + f.phase) * 0.35, seaY + 0.4 + rise, f.z);
          dummy.scale.setScalar(Math.max(0.001, bubScale));
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else if (effectKind === 'cyber') {
          // 霓虹能量矩陣柱：電子脈衝上下律動
          const pulse = Math.max(0.28, 0.9 + Math.sin(t * 3.8 + f.phase * 2) * 0.55);
          const barH = f.heightMult * pulse;
          dummy.position.set(f.x, seaY + barH * 0.52, f.z);
          dummy.rotation.set(0, f.phase, 0);
          dummy.scale.set(f.baseScale * 0.42, barH, f.baseScale * 0.42);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, seaY + barH * 1.06 + 0.22, f.z);
          dummy.rotation.set(t * 2.0, t * 2.6, 0);
          dummy.scale.setScalar(f.baseScale * 0.28);
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else if (effectKind === 'clouds') {
          // 蓬鬆棉花糖雲團：柔和橫向飄浮與微幅高低浮動
          const driftX = f.x + Math.sin(t * 0.42 + f.phase) * 1.25;
          const bobY = seaY + 0.65 + Math.sin(t * 0.95 + f.phase) * 0.32;
          dummy.position.set(driftX, bobY, f.z);
          dummy.rotation.set(0, f.phase * 0.4, 0);
          dummy.scale.set(f.baseScale * 1.45, f.baseScale * 0.72, f.baseScale * 1.1);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(driftX + f.baseScale * 0.78, bobY - 0.14, f.z + 0.2);
          dummy.scale.set(f.baseScale * 0.98, f.baseScale * 0.58, f.baseScale * 0.85);
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(driftX - f.baseScale * 0.72, bobY + 0.08, f.z - 0.15);
          dummy.scale.setScalar(f.baseScale * 0.22);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else if (effectKind === 'sakura') {
          // 繽紛花瓣與花海光球螺旋飄舞
          const cycle = (t * 0.26 + f.phase * 0.25) % 1;
          const py = seaY + 0.3 + cycle * 3.5;
          const px = f.x + Math.sin(t * 1.5 + f.phase) * 0.95;
          const pz = f.z + Math.cos(t * 1.2 + f.phase) * 0.75;
          const petalS = f.baseScale * 0.46 * Math.sin(cycle * Math.PI);

          dummy.position.set(px, py, pz);
          dummy.rotation.set(t * 2.2 + f.phase, t * 1.8, Math.sin(t * 2.5));
          dummy.scale.set(petalS * 1.35, petalS * 0.32, petalS);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, seaY + 0.22 + Math.sin(t * 2.0 + f.phase) * 0.12, f.z);
          dummy.rotation.set(0, t * 0.6 + f.phase, 0);
          dummy.scale.set(f.baseScale * 0.6, f.baseScale * 0.35, f.baseScale * 0.6);
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        } else {
          // starlight：失重自轉星晶懸浮於星雲銀河上方
          const floatY = seaY + 0.95 + Math.sin(t * 1.3 + f.phase) * 0.55;
          dummy.position.set(f.x, floatY, f.z);
          dummy.rotation.set(t * 0.7 + f.phase, t * 1.15 + f.phase, 0.3);
          dummy.scale.set(f.baseScale * 0.52, f.baseScale * 0.9, f.baseScale * 0.52);
          dummy.updateMatrix();
          primaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.position.set(f.x, floatY, f.z);
          dummy.rotation.set(Math.PI / 2 + Math.sin(t + f.phase) * 0.3, t * 0.9, 0);
          dummy.scale.setScalar(f.baseScale * 0.78);
          dummy.updateMatrix();
          secondaryRef.current.setMatrixAt(i, dummy.matrix);

          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          coreRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      primaryRef.current.instanceMatrix.needsUpdate = true;
      secondaryRef.current.instanceMatrix.needsUpdate = true;
      coreRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. 依主題更新上升粒子（餘燼 / 泡泡 / 電子光點 / 螢火 / 星塵 / 雪片）
    if (particleRef.current) {
      for (let i = 0; i < particles.length; i++) {
        const e = particles[i];
        const progress = (t * e.speed * 0.34 + e.phase) % 1;
        const y = seaY + 0.3 + progress * 4.1;
        const spiral = t * (effectKind === 'cyber' ? 3.2 : 1.9) + e.phase * Math.PI * 2;
        const drift = effectKind === 'cyber' ? e.driftRadius * 0.25 : e.driftRadius * progress;
        const ex = e.x + Math.cos(spiral) * drift;
        const ez = e.z + Math.sin(spiral) * drift;
        const lifeScale = Math.sin(progress * Math.PI) * e.scale;

        dummy.position.set(ex, y, ez);
        dummy.rotation.set(t * 2.4 + i, t * 3.0 + i, 0);
        dummy.scale.setScalar(Math.max(0.001, lifeScale));
        dummy.updateMatrix();
        particleRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. 沸騰氣泡與表面擴散水波／能量光環
    if (bubbleRef.current && rippleRef.current) {
      const showBubbles = effectKind === 'magma' || effectKind === 'ocean';
      for (let i = 0; i < ripples.length; i++) {
        const b = ripples[i];
        const cycle = (t * b.speed + b.phase) % 1;

        if (showBubbles && cycle < 0.58) {
          const p = cycle / 0.58;
          const s = Math.sin(p * Math.PI * 0.5) * b.maxScale;
          dummy.position.set(b.x, seaY + s * 0.32, b.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(s, s * 0.72, s);
          dummy.updateMatrix();
          bubbleRef.current.setMatrixAt(i, dummy.matrix);

          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          rippleRef.current.setMatrixAt(i, dummy.matrix);
        } else {
          const p = showBubbles ? (cycle - 0.58) / 0.42 : cycle;
          dummy.position.set(b.x, seaY + 0.08, b.z);
          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          bubbleRef.current.setMatrixAt(i, dummy.matrix);

          const ringScale = b.maxScale * (0.55 + p * 2.25);
          const thin = Math.max(0.05, 1 - p);
          dummy.position.set(b.x, seaY + 0.09, b.z);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.set(ringScale, ringScale, thin);
          dummy.updateMatrix();
          rippleRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      bubbleRef.current.instanceMatrix.needsUpdate = true;
      rippleRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const seaDepth = Math.max(58, spanLength + 44);
  const seaCenterZ = isArena ? -0.5 : minZ / 2 + 1.5;

  const primaryGeometry = useMemo(() => {
    if (effectKind === 'magma' || effectKind === 'iceFire') return <coneGeometry args={[0.72, 1.85, 7]} />;
    if (effectKind === 'ocean' || effectKind === 'clouds') return <sphereGeometry args={[0.82, 14, 10]} />;
    if (effectKind === 'cyber') return <boxGeometry args={[0.85, 1.55, 0.85]} />;
    return <octahedronGeometry args={[0.78, 0]} />;
  }, [effectKind]);

  const secondaryGeometry = useMemo(() => {
    if (effectKind === 'magma') return <coneGeometry args={[0.62, 1.7, 7]} />;
    if (effectKind === 'iceFire') return <coneGeometry args={[0.62, 1.8, 5]} />;
    if (effectKind === 'starlight') return <torusGeometry args={[0.78, 0.08, 8, 22]} />;
    if (effectKind === 'cyber') return <octahedronGeometry args={[0.72, 0]} />;
    return <sphereGeometry args={[0.68, 12, 10]} />;
  }, [effectKind]);

  return (
    <group>
      {/* 底層主題流動曲面（火焰海／湛藍海浪／數位電路網／粉彩雲層／花草微風／銀河星雲／冰火極地） */}
      <mesh position={[0, seaY, seaCenterZ]} rotation={[-Math.PI / 2, 0, 0]} material={surfaceMaterial}>
        {isArena ? <circleGeometry args={[34, 48]} /> : <planeGeometry args={[38, seaDepth, 1, 1]} />}
      </mesh>

      {/* 主要立體動態裝飾群（單次合批高效繪製） */}
      <instancedMesh key={`p_${effectKind}_${primaryNodes.length}`} ref={primaryRef} args={[undefined, undefined, primaryNodes.length]} frustumCulled={false}>
        {primaryGeometry}
        <meshStandardMaterial
          color={pal.primaryColor}
          emissive={pal.primaryEmissive}
          emissiveIntensity={effectKind === 'clouds' ? 0.25 : 0.85}
          transparent
          opacity={effectKind === 'clouds' ? 0.9 : 0.88}
          roughness={0.28}
        />
      </instancedMesh>

      <instancedMesh key={`s_${effectKind}_${primaryNodes.length}`} ref={secondaryRef} args={[undefined, undefined, primaryNodes.length]} frustumCulled={false}>
        {secondaryGeometry}
        <meshStandardMaterial
          color={pal.secondaryColor}
          emissive={pal.secondaryEmissive}
          emissiveIntensity={effectKind === 'clouds' ? 0.35 : 0.95}
          transparent
          opacity={0.86}
          roughness={0.22}
        />
      </instancedMesh>

      <instancedMesh key={`c_${effectKind}_${primaryNodes.length}`} ref={coreRef} args={[undefined, undefined, primaryNodes.length]} frustumCulled={false}>
        {effectKind === 'clouds' ? <octahedronGeometry args={[0.7, 0]} /> : <coneGeometry args={[0.5, 1.5, 6]} />}
        <meshBasicMaterial color={pal.coreColor} transparent opacity={0.94} />
      </instancedMesh>

      {/* 升騰主題光粒（餘燼／水泡／資料點／螢火／星塵） */}
      <instancedMesh key={`pt_${effectKind}_${particles.length}`} ref={particleRef} args={[undefined, undefined, particles.length]} frustumCulled={false}>
        {effectKind === 'ocean' ? <sphereGeometry args={[0.85, 8, 8]} /> : <octahedronGeometry args={[1, 0]} />}
        <meshBasicMaterial color={pal.particleColor} transparent opacity={effectKind === 'ocean' ? 0.78 : 0.92} />
      </instancedMesh>

      {/* 表面沸騰氣泡與擴散漣漪光環 */}
      <instancedMesh key={`bb_${effectKind}_${ripples.length}`} ref={bubbleRef} args={[undefined, undefined, ripples.length]} frustumCulled={false}>
        <sphereGeometry args={[0.72, 12, 10]} />
        <meshStandardMaterial color={pal.secondaryColor} emissive={pal.primaryEmissive} emissiveIntensity={0.8} transparent opacity={0.86} roughness={0.2} />
      </instancedMesh>
      <instancedMesh key={`rp_${effectKind}_${ripples.length}`} ref={rippleRef} args={[undefined, undefined, ripples.length]} frustumCulled={false}>
        <ringGeometry args={[0.62, 0.86, effectKind === 'cyber' ? 6 : 20]} />
        <meshBasicMaterial color={pal.rippleColor} transparent opacity={0.72} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  );
};
