import type { StageMissionStat } from '../../data/eggyStageMatrix';
import type { EggyCourseForm, EggyStageConfig } from '../../data/eggyStageMatrix';

export interface BouncePadZone { x: number; z: number; y: number; radius: number; }
export interface ConveyorZone { x: number; z: number; halfW: number; halfL: number; dirZ: number; }
export interface BumperZone { x: number; z: number; radius: number; }
export interface SweeperZone { pivotX: number; pivotY: number; pivotZ: number; radius: number; speed: number; phase: number; }
export interface BoostArchZone { x: number; z: number; }
export interface ElevatorZone { x: number; z: number; phase: number; speed: number; }
export interface CloudBridgeZone { x: number; z: number; radius: number; }
export interface HexTileZone { id: string; x: number; z: number; width: number; depth: number; rotation: number; color: string; isCheckpoint: boolean; }
export interface HexRuntimeState { status: 'idle' | 'warning' | 'dropped'; timer: number; }

export type CoursePlatformShape = 'round' | 'hex' | 'octagon' | 'rect' | 'diamond' | 'triangle';
export interface CoursePlatformZone {
  id: string;
  x: number;
  z: number;
  y: number;
  width: number;
  depth: number;
  shape: CoursePlatformShape;
  rotation: number;
  kind: 'start' | 'step' | 'question' | 'finish';
  moving: boolean;
  /** 此平台是否屬於會警告並消失的記憶磚區段。 */
  memoryTile?: boolean;
  moveSpeed: number;
  movePhase: number;
}

export interface EggyStageLayoutResult {
  spots: Array<[number, number, number]>;
  coursePlatforms: CoursePlatformZone[];
  bouncePads: BouncePadZone[];
  conveyors: ConveyorZone[];
  bumpers: BumperZone[];
  sweepers: SweeperZone[];
  boostArches: BoostArchZone[];
  elevators: ElevatorZone[];
  cloudBridges: CloudBridgeZone[];
  hexTiles: HexTileZone[];
  coinSpots: Array<[number, number, number]>;
  crateSpots: Array<[number, number, number]>;
  switchSpots: Array<[number, number, number]>;
  ballStart: [number, number, number];
  goalPos: [number, number, number];
  minZ: number;
  span: number;
  arenaRadius: number;
}

const SHAPES: CoursePlatformShape[] = ['round', 'hex', 'octagon', 'rect', 'diamond', 'triangle'];
const hashString = (value: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};
const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/** 依不同課程骨架計算連續路徑，避免 42 個單元只是套用相同直線／六角／圓盤版型。 */
function routeX(form: EggyCourseForm, t: number, phase: number, seed: number): number {
  const p = phase;
  const lane = (Math.floor(t) + (seed % 3)) % 3;
  switch (form) {
    case 'serpentine': return Math.sin(t * 0.86 + p) * 2.75;
    case 'spiral': return Math.sin(t * 0.72 + p) * 3.05 + Math.sin(t * 1.42 + p * 0.4) * 0.42;
    case 'orbit': return Math.cos(t * 0.74 + p) * 3.1;
    case 'zigzag': return (Math.floor(t * 1.5 + seed % 2) % 2 === 0 ? -2.65 : 2.65) * Math.min(1, 0.75 + (t % 1) * 0.25);
    case 'switchback': return ([-2.85, -0.15, 2.85, 0.45][Math.floor(t * 1.5 + seed % 4) % 4]);
    case 'ribbon': return Math.sin(t * 0.58 + p) * 2.35 + Math.sin(t * 0.24 + p * 1.7) * 0.82;
    case 'staircase': return (((Math.floor(t * 1.25 + seed % 5) % 5) - 2) * 1.12);
    case 'grid': return ([-2.75, 0, 2.75][lane] ?? 0) + Math.sin(t * 0.38 + p) * 0.18;
    case 'maze': return Math.sin(t * 1.12 + p) * 2.35 + (Math.floor(t + seed % 2) % 2 ? 0.7 : -0.7);
    case 'fan': return Math.sin(t * 0.52 + p) * (1.0 + Math.min(2.1, (t % 5) * 0.42));
    case 'helix': return Math.sin(t * 1.04 + p) * 2.65;
    case 'crescent': return Math.cos(t * 0.49 + p) * 2.9 + Math.sin(t * 0.97 + p) * 0.4;
    case 'branch': return [0, -2.8, 2.8, -1.4, 1.4, 0][Math.floor(t * 1.5 + seed % 6) % 6];
    case 'wave': return Math.sin(t * 0.42 + p) * 3.05;
    case 'double-loop': return Math.sin(t * 0.92 + p) * 2.5 + Math.sin(t * 1.84 + p) * 0.85;
    case 'stepping-stones': return Math.sin(t * 1.2 + p) * 2.1 + Math.cos(t * 0.46 + p) * 0.55;
    default: return Math.sin(t * 0.75 + p) * 2.6;
  }
}

function platformShape(seed: number, index: number, form: EggyCourseForm): CoursePlatformShape {
  const formOffset = form.length + (form.charCodeAt(0) || 0);
  return SHAPES[(seed + index * 7 + formOffset) % SHAPES.length];
}

function makePlatform(
  seed: number,
  form: EggyCourseForm,
  index: number,
  x: number,
  z: number,
  kind: CoursePlatformZone['kind'],
  moving: boolean,
  widthScale: number,
  moveSpeed: number,
): CoursePlatformZone {
  const question = kind === 'question';
  const startOrFinish = kind === 'start' || kind === 'finish';
  const variation = ((seed >>> (index % 16)) & 3) * 0.12;
  const width = (startOrFinish ? 7.2 : question ? 4.05 : 2.95 + variation) * widthScale;
  const depth = (startOrFinish ? (kind === 'start' ? 4.8 : 4.2) : question ? 3.45 : 2.85 + variation) * widthScale;
  return {
    id: `platform-${index}`,
    x: clamp(x, -2.95, 2.95),
    z,
    y: 0.08,
    width,
    depth,
    shape: startOrFinish ? 'rect' : platformShape(seed, index, form),
    rotation: startOrFinish ? 0 : ((seed + index * 23) % 360) * Math.PI / 180,
    kind,
    moving,
    memoryTile: false,
    moveSpeed: moving ? moveSpeed : 0,
    movePhase: (seed % 97) / 97 * Math.PI * 2 + index * 0.83,
  };
}

function createBossArena(config: EggyStageConfig, totalStages: number): EggyStageLayoutResult {
  const stageCount = Math.max(1, totalStages);
  const subject = config.sceneId.includes('chinese') ? 'chinese'
    : config.sceneId.includes('english') ? 'english'
      : config.sceneId.includes('math') ? 'math'
        : config.sceneId.includes('social') ? 'social' : 'science';
  const arenaRadius = subject === 'chinese' ? 12.8 : subject === 'english' ? 13.6 : subject === 'math' ? 14.0 : subject === 'social' ? 12.6 : 13.8;
  const spots: Array<[number, number, number]> = [];
  const coinSpots: Array<[number, number, number]> = [];
  const crateSpots: Array<[number, number, number]> = subject === 'social'
    ? [[-5.6, 0, 7.2], [5.6, 0, -7.2], [0, 0, 9.2]]
    : [[-5.6, 0, 9.0], [5.6, 0, 9.0]];
  const switchSpots: Array<[number, number, number]> = subject === 'math'
    ? [[-5.4, 0, 0], [5.4, 0, 0], [0, 0, -5.4]]
    : subject === 'social'
      ? [[5.4, 0, 0], [-5.4, 0, 0], [0, 0, 5.4]]
      : [[5.4, 0, 8.8], [-5.4, 0, 8.8]];
  const sweepers: SweeperZone[] = [];
  const bumpers: BumperZone[] = [];
  const conveyors: ConveyorZone[] = [];
  const bouncePads: BouncePadZone[] = [];
  const bossSweeperRings = subject === 'math' ? [7.6, 5.6, 3.6] : subject === 'chinese' ? [7.5, 4.8, 2.6] : subject === 'science' ? [7.6, 4.8] : subject === 'social' ? [6.6] : [7.4, 4.2];

  for (let i = 0; i < stageCount; i += 1) {
    const angle = (i / Math.max(1, stageCount - 1) - 0.5) * Math.PI * 1.45;
    spots.push([Math.sin(angle) * 9.2, 0, -Math.cos(angle) * 9.2 - 0.5]);
    if (i % 3 === 0 && coinSpots.length < 6) coinSpots.push([Math.sin(angle) * 7.8, 1.25, -Math.cos(angle) * 7.8 - 0.5]);
  }

  bossSweeperRings.forEach((radius, index) => {
    sweepers.push({
      pivotX: 0,
      pivotY: 0.085,
      pivotZ: -0.5,
      radius,
      speed: config.obstacleSpeed * (index % 2 === 0 ? 1 : -1) * (1 + index * 0.08),
      phase: index * Math.PI / Math.max(2, bossSweeperRings.length),
    });
  });

  const bumperCount = subject === 'chinese' ? 6 : subject === 'english' ? 5 : subject === 'math' ? 8 : subject === 'social' ? 8 : 10;
  for (let i = 0; i < bumperCount; i += 1) {
    const angle = i / bumperCount * Math.PI * 2 + Math.PI / bumperCount;
    const radius = subject === 'social' ? 6.4 : subject === 'science' ? 6.6 : 5.9;
    bumpers.push({ x: Math.cos(angle) * radius, z: Math.sin(angle) * radius - 0.5, radius: subject === 'science' ? 0.54 : 0.62 });
  }

  if (subject === 'english' || subject === 'social' || subject === 'science') {
    const lanes = subject === 'english' ? [[0, -7.5, 1], [0, 7.5, -1], [-7.5, 0, 1], [7.5, 0, -1]]
      : subject === 'social' ? [[-7.2, 0, 1], [7.2, 0, -1]]
        : [[0, -7.7, 1], [0, 7.7, -1], [-7.7, 0, 1]];
    for (const [x, z, dirZ] of lanes) {
      conveyors.push({ x, z, halfW: 1.55, halfL: 1.05, dirZ });
    }
  }

  const padPositions = subject === 'math' || subject === 'science'
    ? [[-5.4, 5.6], [5.4, 5.6], [-5.4, -6.6], [5.4, -6.6]]
    : [[-4.8, 7.6], [4.8, 7.6]];
  for (const [x, z] of padPositions) bouncePads.push({ x, z, y: 0, radius: 1.05 });

  return {
    spots,
    coursePlatforms: [],
    bouncePads,
    conveyors,
    bumpers,
    sweepers,
    boostArches: subject === 'chinese' || subject === 'math' || subject === 'science'
      ? [{ x: -7.6, z: 3.6 }, { x: 7.6, z: 3.6 }]
      : [],
    elevators: [],
    cloudBridges: [],
    hexTiles: [],
    coinSpots,
    crateSpots,
    switchSpots,
    ballStart: [-3.2, 0.72, 10.1],
    goalPos: [3.2, 0, 10.1],
    minZ: -15.5,
    span: 25,
    arenaRadius,
  };
}

/**
 * 建立真正的單元專屬 3D 路線：每題由多座不同形狀的平台串接，
 * 每個 sceneId 都會產生獨立的路線相位、平台形狀與機關分布。
 */
export function createEggyStageLayout(config: EggyStageConfig, totalStages: number, isBoss = false, missionStat?: StageMissionStat): EggyStageLayoutResult {
  if (isBoss || config.mechanic === 'boss_colosseum') return createBossArena(config, totalStages);

  const seed = hashString(`${config.sceneId}|${config.courseForm}|${config.mechanic}|${(config.mechanicSequence || []).join('-')}|${config.platformWidthScale.toFixed(2)}|${config.obstacleSpeed.toFixed(2)}`);
  const phase = (seed % 1009) / 1009 * Math.PI * 2;
  const stageCount = Math.max(1, totalStages);
  // 同一張地圖中，各題之間的縱向間距與中繼平台數都依單元 seed 變化。
  // 2～3 個中繼平台會形成不同的跳躍節奏，而非每題固定三段。
  const strideByMode = { basic: 7.65, intermediate: 8.55, challenge: 9.7, full: 8.25, boss: 8.65 } as const;
  const stageStride = strideByMode[config.modeVariant] + ((seed >>> 9) % 4) * 0.16;
  const widthByMode = { basic: 1.18, intermediate: 0.98, challenge: 0.78, full: 1.06, boss: 1.0 } as const;
  const modeWidthScale = config.platformWidthScale * widthByMode[config.modeVariant];
  const xSpreadByMode = { basic: 0.82, intermediate: 0.98, challenge: 1.14, full: 0.94, boss: 1.0 } as const;
  const xSpread = xSpreadByMode[config.modeVariant];
  // 42 個單元以唯一的 10-bit 拓樸碼分配五個題目區段的平台節奏。
  const topologyCode = (config.courseCode * 73 + 219) & 1023;
  const coursePlatforms: CoursePlatformZone[] = [];
  const spots: Array<[number, number, number]> = [];
  const bouncePads: BouncePadZone[] = [];
  const conveyors: ConveyorZone[] = [];
  const bumpers: BumperZone[] = [];
  const sweepers: SweeperZone[] = [];
  const boostArches: BoostArchZone[] = [];
  const elevators: ElevatorZone[] = [];
  const cloudBridges: CloudBridgeZone[] = [];
  const coinSpots: Array<[number, number, number]> = [];
  const crateSpots: Array<[number, number, number]> = [];
  const switchSpots: Array<[number, number, number]> = [];

  const startPlatform = makePlatform(seed, config.courseForm, 0, 0, 4.1, 'start', false, modeWidthScale, config.obstacleSpeed);
  startPlatform.shape = 'rect';
  if (missionStat === 'goals' || !missionStat) {
    startPlatform.width = Math.max(startPlatform.width, 8.2);
    startPlatform.depth = Math.max(startPlatform.depth, 5.2);
  }
  coursePlatforms.push(startPlatform);
  let platformIndex = 1;

  for (let stage = 0; stage < stageCount; stage += 1) {
    const segmentStartZ = 1.35 - stage * stageStride;
    const topologySteps = 2 + ((topologyCode >>> ((stage % 5) * 2)) & 1);
    const pathSteps = config.modeVariant === 'basic' ? 2
      : config.modeVariant === 'intermediate' ? 3
        : config.modeVariant === 'challenge' ? 3 + (stage % 2)
          : config.modeVariant === 'full' ? topologySteps + (stage % 3 === 1 ? 1 : 0)
            : topologySteps;
    const sequenceLength = config.mechanicSequence?.length || 1;
    const sequenceSegmentSize = Math.ceil(stageCount / sequenceLength);
    const mechanicSequenceIndex = Math.min(sequenceLength - 1, Math.floor(stage / sequenceSegmentSize));
    const mechanic = config.mechanicSequence?.[mechanicSequenceIndex] ?? config.mechanic;
    const stageObstacleSpeed = config.obstacleSpeed * (sequenceLength > 1 ? 1 + mechanicSequenceIndex * 0.14 : 1);
    const mechanicStep = Math.max(1, Math.ceil(pathSteps / 2));
    for (let step = 1; step <= pathSteps; step += 1) {
      const progress = step / pathSteps;
      const pathT = stage + progress;
      const rawX = routeX(config.courseForm, pathT, phase, seed);
      const x = clamp(rawX * 0.88 * xSpread, config.modeVariant === 'challenge' ? -3.15 : -2.85, config.modeVariant === 'challenge' ? 3.15 : 2.85);
      const z = segmentStartZ - stageStride * progress;
      const isQuestion = step === pathSteps;
      const isLift = mechanic === 'sky_elevators' && step === mechanicStep;
      const kind: CoursePlatformZone['kind'] = isQuestion ? 'question' : 'step';
      const platform = makePlatform(seed, config.courseForm, platformIndex, x, z, kind, isLift, modeWidthScale, config.obstacleSpeed * 1.12);
      // 四種模式使用不同平台語彙：基礎寬圓台、進階浮島六角台、挑戰菱形窄台、連戰競技方台。
      const modeShapes = config.modeVariant === 'basic' ? ['round', 'round', 'octagon', 'rect']
        : config.modeVariant === 'intermediate' ? ['hex', 'octagon', 'round', 'hex']
          : config.modeVariant === 'challenge' ? ['diamond', 'triangle', 'hex', 'diamond']
            : ['rect', 'octagon', 'round', 'rect'];
      platform.shape = modeShapes[(platformIndex + stage) % modeShapes.length] as CoursePlatformZone['shape'];
      // 記憶關只影響當前題目區段，不會把整張混合連戰地圖都變成同一種六角磚。
      if (mechanic === 'memory_tiles') { platform.shape = 'hex'; platform.memoryTile = true; }
      coursePlatforms.push(platform);
      if (isQuestion) {
        spots.push([x, platform.y, z]);
      }

      // 每種玩法只生成其名稱對應的主要機關，不再用同一張底圖搭配不同文案。
      if (mechanic === 'bounce_rush' && step === mechanicStep) {
        bouncePads.push({ x, z, y: 0, radius: 1.02 });
        boostArches.push({ x: clamp(x * 0.55, -2.8, 2.8), z: z + 1.12 });
      }
      if (mechanic === 'conveyor_factory' && step === mechanicStep) {
        conveyors.push({ x, z, halfW: 1.35, halfL: 1.12, dirZ: (stage + (seed % 2)) % 2 === 0 ? -1 : 1 });
      }
      if (mechanic === 'sweeper_arena' && step === mechanicStep) {
        sweepers.push({ pivotX: x, pivotY: 0.085, pivotZ: z, radius: 1.62 + ((seed + stage) % 3) * 0.18, speed: stageObstacleSpeed * (stage % 2 === 0 ? 1 : -1), phase: phase + stage * 0.76 });
      }
      if (mechanic === 'pinball_bumper' && step === mechanicStep) {
        const side = stage % 2 === 0 ? 1 : -1;
        bumpers.push({ x: clamp(x + side * 1.08, -3.8, 3.8), z: z - 0.25, radius: 0.58 });
        bumpers.push({ x: clamp(x - side * 1.08, -3.8, 3.8), z: z + 0.25, radius: 0.58 });
      }
      if (mechanic === 'sky_elevators' && isLift) {
        elevators.push({ x, z, speed: stageObstacleSpeed * 1.12, phase: platform.movePhase });
      }

      if (!platform.moving && !platform.memoryTile) {
        if (step === 2 && stage % 3 === 0 && coinSpots.length < 6) coinSpots.push([x, platform.y + 1.15, z]);
        if (step === 1 && stage % 3 === 1 && coinSpots.length < 6) coinSpots.push([x, platform.y + 1.18, z]);
      }

      platformIndex += 1;
    }
  }

  const lastSpot = spots[spots.length - 1] ?? [0, 0, -4.6];
  const finishZ = lastSpot[2] - 3.0;
  const finishX = routeX(config.courseForm, stageCount + 0.38, phase, seed) * 0.78;
  coursePlatforms.push(makePlatform(seed, config.courseForm, platformIndex, finishX, finishZ, 'finish', false, modeWidthScale, config.obstacleSpeed));

  const finishPlatform = coursePlatforms[coursePlatforms.length - 1];

  // 任務物件僅放置於固定不消失的實體平台上，並對齊該平台真實高度，避免懸空或穿模
  const solidPlatforms = coursePlatforms.filter(
    (platform) => platform.kind !== 'start' && platform.kind !== 'finish' && !platform.moving && !platform.memoryTile
  );
  const fallbackSolid = solidPlatforms.length > 0 ? solidPlatforms : [startPlatform, finishPlatform].filter(Boolean);

  if (missionStat === 'coins' || missionStat === 'goals' || !missionStat) {
    if (coinSpots.length < 3) {
      const c1 = fallbackSolid[0] || startPlatform;
      if (c1) coinSpots.push([c1.x, c1.y + 1.15, c1.z]);
      if (finishPlatform) coinSpots.push([finishPlatform.x, finishPlatform.y + 1.15, finishPlatform.z]);
    }
  } else {
    coinSpots.length = 0;
  }

  const firstObjectPlatform = fallbackSolid[1] || fallbackSolid[0];
  const lastObjectPlatform = fallbackSolid[fallbackSolid.length - 1] || fallbackSolid[0];
  if (missionStat === 'crates' || !missionStat) {
    crateSpots.push(
      firstObjectPlatform ? [clamp(firstObjectPlatform.x - Math.min(0.55, firstObjectPlatform.width * 0.2), -2.6, 2.6), firstObjectPlatform.y, firstObjectPlatform.z] : [-1.6, 0.1, -3.8],
      lastObjectPlatform ? [clamp(lastObjectPlatform.x + Math.min(0.55, lastObjectPlatform.width * 0.2), -2.6, 2.6), lastObjectPlatform.y, lastObjectPlatform.z] : [1.6, 0.1, finishZ + 2],
    );
  }
  if (missionStat === 'switches' || !missionStat) {
    const middleObjectPlatform = fallbackSolid[Math.floor(fallbackSolid.length / 2)] || firstObjectPlatform;
    switchSpots.push(
      firstObjectPlatform ? [firstObjectPlatform.x, firstObjectPlatform.y + 0.02, firstObjectPlatform.z] : [-1.4, 0.08, -3.8],
      middleObjectPlatform ? [middleObjectPlatform.x, middleObjectPlatform.y + 0.02, middleObjectPlatform.z] : [1.4, 0.08, finishZ + 2],
    );
  }

  // 星星派對球與發光得分球門同設於寬敞的起點廣場兩側，中間無斷層且一眼可見
  const safeBallX = startPlatform ? startPlatform.x - 1.95 : -1.95;
  const safeBallZ = startPlatform ? startPlatform.z - 0.2 : 3.9;
  const safeBallY = (startPlatform?.y ?? 0.08) + 0.68;
  const goalPosX = startPlatform ? startPlatform.x + 2.05 : 2.05;
  const goalPosY = startPlatform?.y ?? 0.08;
  const goalPosZ = startPlatform ? startPlatform.z - 1.45 : 2.65;

  const hexTiles: HexTileZone[] = coursePlatforms.some((platform) => platform.memoryTile)
    ? coursePlatforms.filter((platform) => platform.memoryTile).map((platform, index) => ({
        id: platform.id,
        x: platform.x,
        z: platform.z,
        width: platform.width,
        depth: platform.depth,
        rotation: platform.rotation,
        color: platform.kind === 'question' ? config.palette.accent : index % 2 === 0 ? config.palette.floorAlt : config.palette.trimNeon,
        isCheckpoint: platform.kind === 'start' || platform.kind === 'question' || platform.kind === 'finish',
      }))
    : [];

  return {
    spots,
    coursePlatforms,
    bouncePads,
    conveyors,
    bumpers,
    sweepers,
    boostArches,
    elevators,
    cloudBridges,
    hexTiles,
    coinSpots: coinSpots.slice(0, 6),
    crateSpots: crateSpots.slice(0, 3),
    switchSpots: switchSpots.slice(0, 3),
    ballStart: [safeBallX, safeBallY, safeBallZ],
    goalPos: [goalPosX, goalPosY, goalPosZ],
    minZ: finishZ - 2.8,
    span: Math.abs(finishZ) + 10,
    arenaRadius: 0,
  };
}

/** 與場景動畫共用的升降平台頂面高度。 */
export function getCourseLiftHeight(time: number, speed: number, phase: number): number {
  return 0.48 + Math.sin(time * speed + phase) * 0.62;
}
