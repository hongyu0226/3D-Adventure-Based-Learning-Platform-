import type { EggyStageConfig } from '../../data/eggyStageMatrix';

export interface BouncePadZone {
  x: number;
  z: number;
  y: number;
  radius: number;
}

export interface ConveyorZone {
  x: number;
  z: number;
  halfW: number;
  halfL: number;
  dirZ: number;
}

export interface BumperZone {
  x: number;
  z: number;
  radius: number;
}

export interface SweeperZone {
  pivotX: number;
  pivotY: number;
  pivotZ: number;
  radius: number;
  speed: number;
  phase: number;
}

export interface BoostArchZone {
  x: number;
  z: number;
}

export interface ElevatorZone {
  x: number;
  z: number;
  phase: number;
  speed: number;
}

export interface CloudBridgeZone {
  x: number;
  z: number;
  radius: number;
}

export interface HexTileZone {
  id: string;
  x: number;
  z: number;
  color: string;
  isCheckpoint: boolean;
}

export interface HexRuntimeState {
  status: 'idle' | 'warning' | 'dropped';
  timer: number;
}

/** 根據舞台版型與題數建立靜態舞台配置，讓座標邏輯與 3D 渲染控制分離。 */
export function createEggyStageLayout(config: EggyStageConfig, totalStages: number, isBoss = false) {
  const isArena = config.layoutStyle === 'circular_turntable';
  const isZigzag = config.layoutStyle === 'island_zigzag';
  const isHex = config.layoutStyle === 'hex_survival';
  const isConveyorCourse = config.layoutStyle === 'factory_conveyor' || config.hasConveyors;
  const stageCount = Math.max(1, totalStages);
const spots: Array<[number, number, number]> = [];
const bouncePads: BouncePadZone[] = [];
const conveyors: ConveyorZone[] = [];
const bumpers: BumperZone[] = [];
const sweepers: SweeperZone[] = [];
const boostArches: BoostArchZone[] = [];
const elevators: ElevatorZone[] = [];
const cloudBridges: CloudBridgeZone[] = [];
const hexTiles: HexTileZone[] = [];
const coinSpots: Array<[number, number, number]> = [];
const crateSpots: Array<[number, number, number]> = [];
const switchSpots: Array<[number, number, number]> = [];
// ====== 1. 圓形大轉盤競技場 ======
    if (isArena) {
      const arenaRadius = 13.4;
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 6) : 1;
      for (let i = 0; i < stageCount; i++) {
        const norm = stageCount === 1 ? 0 : i / (stageCount - 1) - 0.5;
        const ang = norm * Math.PI * 1.28;
        const sx = Math.sin(ang) * 10.4;
        const sz = -Math.cos(ang) * 10.4 - 0.5;
        spots.push([sx, 0, sz]);

        if (i % coinStride === 0 && coinSpots.length < 6) {
          coinSpots.push([Math.sin(ang) * 8.9, 1.25, -Math.cos(ang) * 8.9 - 0.5]);
        }
        if (i % 2 === 0 && switchSpots.length < 3) {
          switchSpots.push([Math.sin(ang) * 6.5, 0, -Math.cos(ang) * 6.5 - 0.5]);
        } else if (i % 2 === 1 && crateSpots.length < 3) {
          crateSpots.push([Math.sin(ang) * 6.5, 0, -Math.cos(ang) * 6.5 - 0.5]);
        }
      }

      if (config.hasSweepers) {
        sweepers.push({ pivotX: 0, pivotY: 0, pivotZ: -0.5, radius: 7.4, speed: config.obstacleSpeed * 0.95, phase: 0 });
        if (isBoss || config.obstacleSpeed >= 1.45) {
          sweepers.push({
            pivotX: 0,
            pivotY: 0,
            pivotZ: -0.5,
            radius: 4.9,
            speed: -config.obstacleSpeed * 1.2,
            phase: Math.PI,
          });
        }
      }

      if (config.hasBumpers) {
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
          bumpers.push({ x: Math.cos(a) * 5.2, z: Math.sin(a) * 5.2 - 0.5, radius: 0.62 });
        }
      }

      bouncePads.push({ x: -4.8, z: 7.6, y: 0, radius: 1.05 });
      bouncePads.push({ x: 4.8, z: 7.6, y: 0, radius: 1.05 });
      boostArches.push({ x: -7.6, z: 3.6 });
      boostArches.push({ x: 7.6, z: 3.6 });

      // 確保轉盤競技場在各種題數下都有適中且分佈均勻的驚喜箱、開關與金幣
      if (crateSpots.length === 0) crateSpots.push([-5.6, 0, 9.0]);
      if (crateSpots.length === 1) crateSpots.push([5.6, 0, 9.0]);
      if (switchSpots.length === 0) switchSpots.push([5.4, 0, 8.8]);
      if (coinSpots.length === 0) coinSpots.push([0, 1.25, 8.6]);

      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [-3.2, 0.72, 10.1] as [number, number, number],
        goalPos: [3.2, 0, 10.1] as [number, number, number],
        minZ: -15.5,
        span: 25,
        arenaRadius,
      };
    }
// ====== 2. 蜂巢六角踩格子生存戰（真鏤空會警告與掉落） ======
    if (isHex) {
      const colXs = [-3.4, 0, 3.4];
      const rowStep = 3.5;
      const baseZ = 0.6;
      const spotKeys = new Set<string>();
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 6) : 1;

      // 起點安全區預置熱身驚喜箱與開關，另於沿途關卡安全六角磚分佈箱子、開關與金幣
      crateSpots.push([-2.6, 0, 2.6]);
      switchSpots.push([-3.3, 0, 4.3]);

      for (let i = 0; i < stageCount; i++) {
        const rSpot = 1 + i * 3;
        const cSpot = i % 3;
        const zSpot = baseZ - rSpot * rowStep + (cSpot === 1 ? -1.15 : 0);
        spots.push([colXs[cSpot], 0, zSpot]);
        spotKeys.add(`${rSpot}_${cSpot}`);

        if (i % coinStride === 0 && coinSpots.length < 6) {
          coinSpots.push([colXs[(cSpot + 1) % 3], 1.25, zSpot + 1.6]);
        }

        // 在前中段關卡安全行（嚴格位於終點題台光牆之前）配置額外驚喜箱或開關，標記為永久實心磚確保必能取得
        if (i < stageCount - 1) {
          if (i % 2 === 1 && crateSpots.length < 3) {
            const cObj = (cSpot + 1) % 3;
            const zObj = baseZ - rSpot * rowStep + (cObj === 1 ? -1.15 : 0);
            spotKeys.add(`${rSpot}_${cObj}`);
            crateSpots.push([colXs[cObj], 0, zObj]);
          } else if (i % 2 === 0 && switchSpots.length < 3) {
            const cObj = (cSpot + 2) % 3;
            const zObj = baseZ - rSpot * rowStep + (cObj === 1 ? -1.15 : 0);
            spotKeys.add(`${rSpot}_${cObj}`);
            switchSpots.push([colXs[cObj], 0, zObj]);
          }
        }
      }

      const rowCount = stageCount * 3 + 1;
      for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < 3; c++) {
          const tileZ = baseZ - r * rowStep + (c === 1 ? -1.15 : 0);
          const isIceSide = config.decorTheme === 'iceFire' && c === 0;
          const isFireSide = config.decorTheme === 'iceFire' && c === 2;
          const tileColor = isIceSide
            ? '#78DCFF'
            : isFireSide
            ? '#FF8C4C'
            : (r + c) % 2 === 0
            ? config.palette.floorMain
            : config.palette.floorAlt;

          const key = `${r}_${c}`;
          hexTiles.push({
            id: key,
            x: colXs[c],
            z: tileZ,
            color: tileColor,
            isCheckpoint: spotKeys.has(key) || (r === rowCount - 1 && c === 1),
          });
        }
        if (config.hasBumpers && r % 3 === 2) {
          const bx = r % 2 === 0 ? -1.7 : 1.7;
          bumpers.push({ x: bx, z: baseZ - r * rowStep - 0.55, radius: 0.56 });
        }
      }

      const endZ = baseZ - rowCount * rowStep - 1.6;
      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [1.3, 0.72, 4.3] as [number, number, number],
        goalPos: [3.1, 0, 2.9] as [number, number, number],
        minZ: endZ,
        span: Math.abs(endZ) + 8,
        arenaRadius: 0,
      };
    }
// ====== 3. 雲端梅花浮島／升降雲梯（真懸空跳躍＋跟隨升降台） ======
    if (isZigzag) {
      const stepZ = 10.6;
      const coinStride = stageCount > 6 ? Math.ceil(stageCount / 5) : 1;
      cloudBridges.push({ x: -1.35, z: 0.1, radius: 2.1 });

      // 起點雲島廣場左側＋沿途浮島皆均勻擺設任務物件（嚴格保持在最後題目台之前以確保數學關卡全數可達）
      crateSpots.push([-2.6, 0, 2.6]);
      switchSpots.push([-3.3, 0, 4.3]);
      coinSpots.push([-1.35, 1.25, 0.1]);

      for (let i = 0; i < stageCount; i++) {
        const z = -3.8 - i * stepZ;
        const x = i % 2 === 0 ? -3.0 : 3.0;
        spots.push([x, 0, z]);

        // 將箱子與開關放在浮島圓盤內側前緣（z + 1.2），兼顧好摸到且不撞上答題台與數學光牆
        const islandSideX = x + (x < 0 ? 1.35 : -1.35);
        if (i % 2 === 1 && crateSpots.length < 3) {
          crateSpots.push([islandSideX, 0, z + 1.22]);
        } else if (i % 2 === 0 && switchSpots.length < 3) {
          switchSpots.push([islandSideX, 0, z + 1.22]);
        }

        const midZ = z - stepZ * 0.5;
        if (i < stageCount - 1) {
          if (config.hasElevators) {
            elevators.push({
              x: 0,
              z: midZ,
              speed: config.obstacleSpeed * 1.35,
              phase: i * 1.25,
            });
            if (i % coinStride === 0 && coinSpots.length < 6) {
              coinSpots.push([0, 2.05, midZ]);
            }
          } else {
            cloudBridges.push({ x: 0, z: midZ, radius: 2.15 });
            if (i % 2 === 0) {
              bouncePads.push({ x: 0, z: midZ, y: 0, radius: 1.05 });
              if (i % coinStride === 0 && coinSpots.length < 6) coinSpots.push([0, 2.25, midZ]);
            } else if (i % coinStride === 0 && coinSpots.length < 6) {
              coinSpots.push([0, 1.3, midZ]);
            }
          }
        }
      }

      const lastZ = spots[spots.length - 1]?.[2] ?? -3.8;
      const endZ = lastZ - 6.8;
      cloudBridges.push({ x: (stageCount - 1) % 2 === 0 ? -1.5 : 1.5, z: lastZ - 3.2, radius: 2.15 });

      return {
        spots,
        bouncePads,
        conveyors,
        bumpers,
        sweepers,
        boostArches,
        elevators,
        cloudBridges,
        hexTiles,
        coinSpots,
        crateSpots,
        switchSpots,
        ballStart: [1.4, 0.72, 4.3] as [number, number, number],
        goalPos: [3.1, 0, 2.8] as [number, number, number],
        minZ: endZ,
        span: Math.abs(endZ) + 8,
        arenaRadius: 0,
      };
    }
// ====== 4 & 5. 直線糖果競速 / 齒輪輸送帶大挑戰（分段清爽不打架，沿途均勻配置全數可達目標） ======
    crateSpots.push([-2.3, 0, 2.5]);
switchSpots.push([-2.3, 0, -0.8]);
const stepZ = 12.2;
const coinStride = stageCount > 7 ? 3 : stageCount > 4 ? 2 : 1;
let placedBounceArc = false;
for (let i = 0; i < stageCount; i++) {
      const z = -(i + 1) * stepZ;
      spots.push([0, 0, z]);

      const segZ1 = z + 7.9;
      const segZ2 = z + 3.9;
      const wantCoinHere = i % coinStride === 0 && coinSpots.length < 6;

      if (isConveyorCourse) {
        const flip = i % 2 === 1;
        conveyors.push({ x: -1.85, z: segZ1, halfW: 1.5, halfL: 2.35, dirZ: flip ? 1 : -1 });
        conveyors.push({ x: 1.85, z: segZ1, halfW: 1.5, halfL: 2.35, dirZ: flip ? -1 : 1 });
        if (wantCoinHere) coinSpots.push([flip ? 1.85 : -1.85, 1.25, segZ1]);
        if (i % 2 === 0 && crateSpots.length < 3) {
          crateSpots.push([flip ? -2.2 : 2.2, 0, z + 1.9]);
        } else if (i % 2 === 1 && switchSpots.length < 3) {
          switchSpots.push([flip ? 2.2 : -2.2, 0, z + 1.9]);
        }
      } else if (i % 2 === 0) {
        boostArches.push({ x: 0, z: segZ1 });
        if (crateSpots.length < 3) {
          crateSpots.push([-2.2, 0, segZ1]);
        }
      } else {
        if (switchSpots.length < 3) {
          switchSpots.push([i % 4 === 1 ? -1.9 : 1.9, 0, segZ1]);
        }
        if (crateSpots.length < 4) {
          crateSpots.push([i % 4 === 1 ? 1.9 : -1.9, 0, segZ1]);
        }
      }

      if (config.mechanic === 'bounce_rush' || (!config.hasBumpers && !config.hasSweepers) || i % 3 === 0) {
        bouncePads.push({ x: 0, z: segZ2, y: 0, radius: 1.1 });
        if (!placedBounceArc) {
          placedBounceArc = true;
          coinSpots.push([0, 1.6, segZ2 + 0.9]);
          coinSpots.push([0, 2.5, segZ2]);
          coinSpots.push([0, 1.6, segZ2 - 0.9]);
        } else if (wantCoinHere) {
          coinSpots.push([0, 2.1, segZ2]);
        }
      } else if (config.hasSweepers && i % 2 === 1) {
        sweepers.push({
          pivotX: 0,
          pivotY: 0,
          pivotZ: segZ2,
          radius: 3.1,
          speed: (i % 4 === 1 ? 1 : -1) * config.obstacleSpeed * 1.18,
          phase: i * 1.1,
        });
        if (wantCoinHere) coinSpots.push([0, 1.65, segZ2]);
      } else {
        bumpers.push({ x: -1.75, z: segZ2, radius: 0.58 });
        bumpers.push({ x: 1.75, z: segZ2, radius: 0.58 });
        if (wantCoinHere) coinSpots.push([0, 1.25, segZ2]);
      }
    }
if (coinSpots.length === 0) {
      coinSpots.push([0, 1.25, -4.5]);
    }
const endZ = -(stageCount * stepZ) - 5.2;
return {
      spots,
      bouncePads,
      conveyors,
      bumpers,
      sweepers,
      boostArches,
      elevators,
      cloudBridges,
      hexTiles,
      coinSpots,
      crateSpots,
      switchSpots,
      ballStart: [1.8, 0.72, 2.6] as [number, number, number],
      goalPos: [2.4, 0, -1.5] as [number, number, number],
      minZ: endZ,
      span: Math.abs(endZ) + 8,
      arenaRadius: 0,
    };
}
