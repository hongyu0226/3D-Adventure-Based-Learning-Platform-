import { DifficultyLevel, SubjectId } from '../types/learniverse';
import type { EggyActionStats } from '../components/three/EggyInteractables3D';

/** 蛋仔派對風格七大互動機關玩法 */
export type EggyMechanicType =
  | 'bounce_rush'
  | 'conveyor_factory'
  | 'sweeper_arena'
  | 'memory_tiles'
  | 'sky_elevators'
  | 'pinball_bumper'
  | 'boss_colosseum';

/** 關卡 3D 地形配置版型 */
export type EggyLayoutStyle =
  | 'candy_race'
  | 'factory_conveyor'
  | 'hex_survival'
  | 'island_zigzag'
  | 'circular_turntable';

/** 專屬精緻裝飾主題鍵值（對應 42 個章節與 5 科魔王關卡） */
export type EggyDecorTheme =
  | 'books'
  | 'ships'
  | 'gears'
  | 'frames'
  | 'scales'
  | 'lanterns'
  | 'music'
  | 'coins'
  | 'houses'
  | 'sweets'
  | 'burgers'
  | 'lighthouse'
  | 'mathBlocks'
  | 'piDiscs'
  | 'sectors'
  | 'scaleBlocks'
  | 'patternHex'
  | 'rainbow'
  | 'circuit'
  | 'windTurbine'
  | 'dnaHelix'
  | 'plaza'
  | 'votes'
  | 'jungle'
  | 'ocean'
  | 'iceFire'
  | 'compass'
  | 'coil'
  | 'maglev'
  | 'bossCrown';

export interface EggyPalette {
  skyBg: string;
  fogColor: string;
  floorMain: string;
  floorAlt: string;
  trimNeon: string;
  accent: string;
  carpet: string;
}

export interface EggyStageConfig {
  stageName: string;
  mechanic: EggyMechanicType;
  mechanicLabel: string;
  mechanicEmoji: string;
  gameplayTip: string;
  layoutStyle: EggyLayoutStyle;
  decorTheme: EggyDecorTheme;
  palette: EggyPalette;
  obstacleSpeed: number;
  platformWidthScale: number;
  bouncePower: number;
  hasConveyors: boolean;
  hasSweepers: boolean;
  hasElevators: boolean;
  hasBumpers: boolean;
  hasMemoryTiles: boolean;
}

interface ChapterBlueprint {
  stageName: string;
  decorTheme: EggyDecorTheme;
  palette: EggyPalette;
  mechanicsByDiff: Record<DifficultyLevel | 'full', EggyMechanicType>;
  layoutByDiff: Record<DifficultyLevel | 'full', EggyLayoutStyle>;
}

/** 五大科目共 42 個單元（場景主題可輪替）的蛋仔主題舞台與玩法配置矩陣 */
const CHAPTER_MATRIX: Record<SubjectId, Record<number, ChapterBlueprint>> = {
  chinese: {
    1: {
      stageName: '雲端日記彈跳樂園',
      decorTheme: 'books',
      palette: { skyBg: '#FFDCE8', fogColor: '#FFE8F0', floorMain: '#FFF4E6', floorAlt: '#FF9EBB', trimNeon: '#FF6B95', accent: '#FFD44D', carpet: '#FF7FA5' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'memory_tiles', challenge: 'sky_elevators', full: 'bounce_rush' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'hex_survival', challenge: 'island_zigzag', full: 'candy_race' },
    },
    2: {
      stageName: '赤壁戰船滾筒水道',
      decorTheme: 'ships',
      palette: { skyBg: '#CBE8FF', fogColor: '#E0F2FF', floorMain: '#E8C38E', floorAlt: '#D94848', trimNeon: '#FFB636', accent: '#FF5C5C', carpet: '#D94848' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'conveyor_factory', challenge: 'sweeper_arena', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'factory_conveyor', challenge: 'circular_turntable', full: 'candy_race' },
    },
    3: {
      stageName: '九宮筆記齒輪工坊',
      decorTheme: 'gears',
      palette: { skyBg: '#FFE9C7', fogColor: '#FFF3DF', floorMain: '#FFF0D6', floorAlt: '#F59F45', trimNeon: '#52B4FF', accent: '#FFB32E', carpet: '#F59F45' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'pinball_bumper', challenge: 'sweeper_arena', full: 'conveyor_factory' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'island_zigzag', challenge: 'circular_turntable', full: 'factory_conveyor' },
    },
    4: {
      stageName: '時光相簿魔方迷宮',
      decorTheme: 'frames',
      palette: { skyBg: '#E6DEFF', fogColor: '#F2ECFF', floorMain: '#FFF6FB', floorAlt: '#A87BFF', trimNeon: '#FF7EB6', accent: '#FFE066', carpet: '#9B6BFF' },
      mechanicsByDiff: { basic: 'memory_tiles', intermediate: 'sky_elevators', challenge: 'pinball_bumper', full: 'memory_tiles' },
      layoutByDiff: { basic: 'hex_survival', intermediate: 'island_zigzag', challenge: 'candy_race', full: 'hex_survival' },
    },
    5: {
      stageName: '詩詞雲海天平轉盤',
      decorTheme: 'scales',
      palette: { skyBg: '#D4F5EB', fogColor: '#E8FAF4', floorMain: '#F5EFE2', floorAlt: '#4EC496', trimNeon: '#F5B82E', accent: '#48A9FF', carpet: '#4EC496' },
      mechanicsByDiff: { basic: 'pinball_bumper', intermediate: 'sweeper_arena', challenge: 'memory_tiles', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'circular_turntable', intermediate: 'circular_turntable', challenge: 'hex_survival', full: 'circular_turntable' },
    },
    6: {
      stageName: '武林秘笈梅花飛樁',
      decorTheme: 'lanterns',
      palette: { skyBg: '#FFE0D4', fogColor: '#FFF0EA', floorMain: '#FAE6CA', floorAlt: '#EB4D4B', trimNeon: '#FFD13F', accent: '#FF7F50', carpet: '#E04848' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'bounce_rush', challenge: 'sweeper_arena', full: 'sky_elevators' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'candy_race', challenge: 'circular_turntable', full: 'island_zigzag' },
    },
  },
  english: {
    1: {
      stageName: '魔法音符琴鍵衝刺',
      decorTheme: 'music',
      palette: { skyBg: '#BEE4FF', fogColor: '#DDF1FF', floorMain: '#FFFFFF', floorAlt: '#4D9BFF', trimNeon: '#FF70A6', accent: '#FFD93D', carpet: '#4D9BFF' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'memory_tiles', challenge: 'conveyor_factory', full: 'bounce_rush' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'hex_survival', challenge: 'factory_conveyor', full: 'candy_race' },
    },
    2: {
      stageName: '金幣雙響炮傳送工廠',
      decorTheme: 'coins',
      palette: { skyBg: '#BFEFFF', fogColor: '#DEF6FF', floorMain: '#FFF5D6', floorAlt: '#3BA3F5', trimNeon: '#FFD23F', accent: '#FF8E3C', carpet: '#3BA3F5' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'pinball_bumper', challenge: 'sweeper_arena', full: 'conveyor_factory' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'candy_race', challenge: 'circular_turntable', full: 'factory_conveyor' },
    },
    3: {
      stageName: '糖果屋頂飛躍跳台',
      decorTheme: 'houses',
      palette: { skyBg: '#CBEBFF', fogColor: '#E5F6FF', floorMain: '#FFEBD2', floorAlt: '#68B4FF', trimNeon: '#FF85B3', accent: '#FFD14D', carpet: '#FF85B3' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'bounce_rush', challenge: 'sweeper_arena', full: 'sky_elevators' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'candy_race', challenge: 'island_zigzag', full: 'island_zigzag' },
    },
    4: {
      stageName: '市集禮物盒彈跳搶購',
      decorTheme: 'sweets',
      palette: { skyBg: '#FFE3F0', fogColor: '#FFF0F7', floorMain: '#FFF7E8', floorAlt: '#FF7EA8', trimNeon: '#55B8FF', accent: '#FFE054', carpet: '#FF7EA8' },
      mechanicsByDiff: { basic: 'pinball_bumper', intermediate: 'conveyor_factory', challenge: 'memory_tiles', full: 'pinball_bumper' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'factory_conveyor', challenge: 'hex_survival', full: 'candy_race' },
    },
    5: {
      stageName: '夢幻甜甜圈迴轉街',
      decorTheme: 'burgers',
      palette: { skyBg: '#FFE9D1', fogColor: '#FFF4E8', floorMain: '#FFF2DC', floorAlt: '#FF8C5A', trimNeon: '#68D8A8', accent: '#FFD23F', carpet: '#FF8C5A' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'sweeper_arena', challenge: 'pinball_bumper', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'circular_turntable', challenge: 'candy_race', full: 'circular_turntable' },
    },
    6: {
      stageName: '港口燈塔皇冠大逃脫',
      decorTheme: 'lighthouse',
      palette: { skyBg: '#99DBFF', fogColor: '#CCEFFF', floorMain: '#F2E7CF', floorAlt: '#2D8CEB', trimNeon: '#FFE04D', accent: '#FF6B8B', carpet: '#2D8CEB' },
      mechanicsByDiff: { basic: 'memory_tiles', intermediate: 'sky_elevators', challenge: 'sweeper_arena', full: 'bounce_rush' },
      layoutByDiff: { basic: 'hex_survival', intermediate: 'island_zigzag', challenge: 'circular_turntable', full: 'candy_race' },
    },
  },
  math: {
    1: {
      stageName: '黃金天平雙倍彈射道',
      decorTheme: 'mathBlocks',
      palette: { skyBg: '#AEDDFF', fogColor: '#D6EEFF', floorMain: '#FFF4D8', floorAlt: '#FFB82E', trimNeon: '#4FA8FF', accent: '#FF6E97', carpet: '#FFB82E' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'pinball_bumper', challenge: 'conveyor_factory', full: 'bounce_rush' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'candy_race', challenge: 'factory_conveyor', full: 'candy_race' },
    },
    2: {
      stageName: '3.14 圓周大轉盤派對',
      decorTheme: 'piDiscs',
      palette: { skyBg: '#B8E5FF', fogColor: '#DCF3FF', floorMain: '#FFF5DB', floorAlt: '#4CA2FF', trimNeon: '#FFD13B', accent: '#62D488', carpet: '#4CA2FF' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'pinball_bumper', challenge: 'sweeper_arena', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'circular_turntable', intermediate: 'circular_turntable', challenge: 'circular_turntable', full: 'circular_turntable' },
    },
    3: {
      stageName: '披薩扇形切片空中陣',
      decorTheme: 'sectors',
      palette: { skyBg: '#FFDDBB', fogColor: '#FFEEDF', floorMain: '#FFF2CE', floorAlt: '#FF8B3D', trimNeon: '#FF5E7E', accent: '#FFD94A', carpet: '#FF8B3D' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'memory_tiles', challenge: 'sweeper_arena', full: 'sky_elevators' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'hex_survival', challenge: 'circular_turntable', full: 'island_zigzag' },
    },
    4: {
      stageName: '大小比例縮放魔方陣',
      decorTheme: 'scaleBlocks',
      palette: { skyBg: '#D4E4FF', fogColor: '#E9F2FF', floorMain: '#F8FAFF', floorAlt: '#6488EA', trimNeon: '#FFB82E', accent: '#56D896', carpet: '#6488EA' },
      mechanicsByDiff: { basic: 'memory_tiles', intermediate: 'conveyor_factory', challenge: 'sky_elevators', full: 'memory_tiles' },
      layoutByDiff: { basic: 'hex_survival', intermediate: 'factory_conveyor', challenge: 'island_zigzag', full: 'hex_survival' },
    },
    5: {
      stageName: '星空彩燈規律跳跳橋',
      decorTheme: 'patternHex',
      palette: { skyBg: '#C8D8FF', fogColor: '#E2EAFF', floorMain: '#FFF7E4', floorAlt: '#8B6EFF', trimNeon: '#FFE04D', accent: '#5CE0FF', carpet: '#8B6EFF' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'pinball_bumper', challenge: 'memory_tiles', full: 'pinball_bumper' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'candy_race', challenge: 'hex_survival', full: 'island_zigzag' },
    },
    6: {
      stageName: '彩虹幾何皇冠匯流賽',
      decorTheme: 'rainbow',
      palette: { skyBg: '#BAE8FF', fogColor: '#DCF4FF', floorMain: '#FFF8EC', floorAlt: '#FF70A6', trimNeon: '#55E0FF', accent: '#FFD43B', carpet: '#FF70A6' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'bounce_rush', challenge: 'sweeper_arena', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'candy_race', challenge: 'circular_turntable', full: 'candy_race' },
    },
  },
  social: {
    1: {
      stageName: '霓虹數位電路傳送站',
      decorTheme: 'circuit',
      palette: { skyBg: '#B8F0E8', fogColor: '#DDF9F4', floorMain: '#EAFBF8', floorAlt: '#24B49C', trimNeon: '#4DA8FF', accent: '#FFD140', carpet: '#24B49C' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'memory_tiles', challenge: 'sweeper_arena', full: 'conveyor_factory' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'hex_survival', challenge: 'circular_turntable', full: 'factory_conveyor' },
    },
    2: {
      stageName: '綠能風車雲海浮空島',
      decorTheme: 'windTurbine',
      palette: { skyBg: '#C7F6D4', fogColor: '#E2FCE9', floorMain: '#F7FAF2', floorAlt: '#4EC46E', trimNeon: '#5CE0FF', accent: '#FFD43B', carpet: '#4EC46E' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'sky_elevators', challenge: 'sweeper_arena', full: 'bounce_rush' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'island_zigzag', challenge: 'circular_turntable', full: 'candy_race' },
    },
    3: {
      stageName: '翡翠生命雙螺旋水晶塔',
      decorTheme: 'dnaHelix',
      palette: { skyBg: '#D4FCE8', fogColor: '#EBFFF5', floorMain: '#F2FFF8', floorAlt: '#3AB886', trimNeon: '#94E86C', accent: '#58C4FF', carpet: '#3AB886' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'pinball_bumper', challenge: 'memory_tiles', full: 'sky_elevators' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'candy_race', challenge: 'hex_survival', full: 'island_zigzag' },
    },
    4: {
      stageName: '市民正義秩序大圓環',
      decorTheme: 'plaza',
      palette: { skyBg: '#DCF5CB', fogColor: '#EEFAE5', floorMain: '#F8F4EA', floorAlt: '#52B466', trimNeon: '#FFB836', accent: '#4C8EE8', carpet: '#52B466' },
      mechanicsByDiff: { basic: 'pinball_bumper', intermediate: 'sweeper_arena', challenge: 'conveyor_factory', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'circular_turntable', intermediate: 'circular_turntable', challenge: 'factory_conveyor', full: 'circular_turntable' },
    },
    5: {
      stageName: '陽光公民投票大廣場',
      decorTheme: 'votes',
      palette: { skyBg: '#CFEFD9', fogColor: '#E8F9EE', floorMain: '#FAF3E6', floorAlt: '#44B86E', trimNeon: '#FF7DA8', accent: '#FFD140', carpet: '#44B86E' },
      mechanicsByDiff: { basic: 'memory_tiles', intermediate: 'bounce_rush', challenge: 'sweeper_arena', full: 'memory_tiles' },
      layoutByDiff: { basic: 'hex_survival', intermediate: 'candy_race', challenge: 'circular_turntable', full: 'hex_survival' },
    },
  },
  science: {
    1: {
      stageName: '叢林荷葉彈跳生態園',
      decorTheme: 'jungle',
      palette: { skyBg: '#D8F5E0', fogColor: '#ECFAEF', floorMain: '#F2FAF0', floorAlt: '#5AC476', trimNeon: '#9D7BFF', accent: '#FFE04D', carpet: '#5AC476' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'sky_elevators', challenge: 'pinball_bumper', full: 'bounce_rush' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'island_zigzag', challenge: 'candy_race', full: 'candy_race' },
    },
    2: {
      stageName: '深海泡泡珊瑚迴廊',
      decorTheme: 'ocean',
      palette: { skyBg: '#C4ECFF', fogColor: '#DFF5FF', floorMain: '#EDF8FF', floorAlt: '#43B8E8', trimNeon: '#A57BFF', accent: '#75F0D8', carpet: '#43B8E8' },
      mechanicsByDiff: { basic: 'sky_elevators', intermediate: 'memory_tiles', challenge: 'sweeper_arena', full: 'sky_elevators' },
      layoutByDiff: { basic: 'island_zigzag', intermediate: 'hex_survival', challenge: 'circular_turntable', full: 'island_zigzag' },
    },
    3: {
      stageName: '冰火雙溫極地競技台',
      decorTheme: 'iceFire',
      palette: { skyBg: '#E4DCFF', fogColor: '#F3EEFF', floorMain: '#F5F7FF', floorAlt: '#FF8A4C', trimNeon: '#5CD6FF', accent: '#9B75F5', carpet: '#FF8A4C' },
      mechanicsByDiff: { basic: 'memory_tiles', intermediate: 'pinball_bumper', challenge: 'sweeper_arena', full: 'memory_tiles' },
      layoutByDiff: { basic: 'hex_survival', intermediate: 'circular_turntable', challenge: 'circular_turntable', full: 'hex_survival' },
    },
    4: {
      stageName: '磁針紅藍羅盤大轉盤',
      decorTheme: 'compass',
      palette: { skyBg: '#E6DCFF', fogColor: '#F2ECFF', floorMain: '#F7F5FF', floorAlt: '#6E7CE8', trimNeon: '#FF5E6C', accent: '#45A8FF', carpet: '#6E7CE8' },
      mechanicsByDiff: { basic: 'pinball_bumper', intermediate: 'memory_tiles', challenge: 'sweeper_arena', full: 'sweeper_arena' },
      layoutByDiff: { basic: 'circular_turntable', intermediate: 'hex_survival', challenge: 'circular_turntable', full: 'circular_turntable' },
    },
    5: {
      stageName: '紫星線圈迴紋針磁力廠',
      decorTheme: 'coil',
      palette: { skyBg: '#EAD9FF', fogColor: '#F4ECFF', floorMain: '#F4F3FF', floorAlt: '#8C62E8', trimNeon: '#6CF0FF', accent: '#FFD140', carpet: '#8C62E8' },
      mechanicsByDiff: { basic: 'bounce_rush', intermediate: 'conveyor_factory', challenge: 'pinball_bumper', full: 'conveyor_factory' },
      layoutByDiff: { basic: 'candy_race', intermediate: 'factory_conveyor', challenge: 'island_zigzag', full: 'factory_conveyor' },
    },
    6: {
      stageName: '未來磁浮高速實驗道',
      decorTheme: 'maglev',
      palette: { skyBg: '#D6D9FF', fogColor: '#EAEBFF', floorMain: '#F0F4FF', floorAlt: '#785AF0', trimNeon: '#48EAFF', accent: '#FFE052', carpet: '#785AF0' },
      mechanicsByDiff: { basic: 'conveyor_factory', intermediate: 'bounce_rush', challenge: 'sweeper_arena', full: 'conveyor_factory' },
      layoutByDiff: { basic: 'factory_conveyor', intermediate: 'candy_race', challenge: 'circular_turntable', full: 'candy_race' },
    },
  },
};

const MECHANIC_META: Record<
  EggyMechanicType,
  { label: string; emoji: string; tip: string }
> = {
  bounce_rush: {
    label: '果凍彈床飛躍賽',
    emoji: '🎈',
    tip: '踩上粉嫩果凍彈床可一飛沖天！跑向發光關卡觸發挑戰',
  },
  conveyor_factory: {
    label: '齒輪工廠輸送帶',
    emoji: '⚙️',
    tip: '沿著旋轉齒輪與加速輸送帶高速前衝，收集星幣前往目標！',
  },
  sweeper_arena: {
    label: '旋轉擺錘生存擂台',
    emoji: '🎡',
    tip: '小心跳過橫掃旋轉的Ｑ彈大擺錘（按空白鍵跳躍）前往發光台！',
  },
  memory_tiles: {
    label: '閃耀魔方踩格陣',
    emoji: '🧩',
    tip: '踩過彩色閃光魔方格子陣，抵達亮起的目標方塊台啟動謎題！',
  },
  sky_elevators: {
    label: '雲端升降梅花樁',
    emoji: '🪜',
    tip: '踏上上下漂浮的升降雲梯與跳樁，一格一格跳往關卡機關！',
  },
  pinball_bumper: {
    label: '糖果碰碰彈珠陣',
    emoji: '🍭',
    tip: '閃過Ｑ彈充氣碰碰柱或借力彈開，快速前往目標台！',
  },
  boss_colosseum: {
    label: '決戰巔峰皇冠大擂台',
    emoji: '👑',
    tip: '跳過雙層巨型黃金擺錘與彈力墊，在皇冠擂台決戰知識魔王！',
  },
};

/** 關卡 3D 動作指定任務種類（對應 EggyActionStats 欄位） */
export type StageMissionStat = 'coins' | 'crates' | 'switches' | 'goals';

export interface StageMission {
  stat: StageMissionStat;
  emoji: string;
  title: string;
  howTo: string;
}

/** 蛋仔派對四種全場景通關指定任務（必須完成場景內生成的全部指定數量） */
export const STAGE_MISSIONS: StageMission[] = [
  { stat: 'coins', emoji: '🪙', title: '收集場景全部金幣', howTo: '沿著整條 3D 賽道奔跑與跳躍，把場上的旋轉金幣全部收齊！' },
  { stat: 'crates', emoji: '📦', title: '撞破場景全部驚喜箱', howTo: '用滾動衝刺（Shift）或二段跳踩踏，把場上木箱全部撞破！' },
  { stat: 'switches', emoji: '🔘', title: '踩亮場景全部機關開關', howTo: '探索整個 3D 關卡，把散落各處的粉紅開關全部踩成綠燈！' },
  { stat: 'goals', emoji: '⚽', title: '星星射門＋收齊全金幣', howTo: '踢推星星球進球門得分 1 次，並把沿途全部金幣收齊！' },
];

/** 依科目與單元順序取得本關指定必解的 3D 動作任務 */
export function resolveStageMission(subjectId: SubjectId, unitOrder?: number | null): StageMission {
  if (unitOrder && unitOrder > 0) {
    return STAGE_MISSIONS[Math.abs(unitOrder - 1) % STAGE_MISSIONS.length];
  }
  const offset = Math.max(0, ['chinese', 'english', 'math', 'social', 'science'].indexOf(subjectId));
  return STAGE_MISSIONS[offset % STAGE_MISSIONS.length];
}

/** 判斷目前 3D 場景互動數據是否已達成全場景通關目標 */
export function isStageMissionDone(mission: StageMission, stats: EggyActionStats): boolean {
  if (mission.stat === 'coins') {
    return stats.totalCoins > 0 && stats.coins >= stats.totalCoins;
  }
  if (mission.stat === 'crates') {
    return stats.totalCrates > 0 && stats.crates >= stats.totalCrates;
  }
  if (mission.stat === 'switches') {
    return stats.totalSwitches > 0 && stats.switches >= stats.totalSwitches;
  }
  return stats.goals >= Math.max(1, stats.totalGoals) && stats.coins >= stats.totalCoins;
}

/** 格式化顯示當前 3D 關卡任務的完成進度比例文字 */
export function getStageMissionProgressText(mission: StageMission, stats: EggyActionStats): string {
  if (mission.stat === 'coins') return `${stats.coins} / ${stats.totalCoins} 枚`;
  if (mission.stat === 'crates') return `${stats.crates} / ${stats.totalCrates} 個`;
  if (mission.stat === 'switches') return `${stats.switches} / ${stats.totalSwitches} 個`;
  return `⚽ ${stats.goals}/${Math.max(1, stats.totalGoals)}・🪙 ${stats.coins}/${stats.totalCoins}`;
}

/** 依「科目 × 章節順序 × 難度 × 是否魔王關」動態解析蛋仔派對玩法與精緻美術佈景 */
export function resolveEggyStageConfig(
  subjectId: SubjectId,
  unitOrder = 1,
  difficulty: DifficultyLevel | 'full' | 'boss' | 'mock' = 'full',
  isBoss = false
): EggyStageConfig {
  const stageCounts: Record<SubjectId, number> = { chinese: 6, english: 6, math: 6, social: 5, science: 6 };
  const stageCount = stageCounts[subjectId];
  const safeOrder = (((Math.max(1, unitOrder || 1) - 1) % stageCount) + 1);
  const chapter = CHAPTER_MATRIX[subjectId]?.[safeOrder] || CHAPTER_MATRIX.math[1];

  if (isBoss || difficulty === 'boss') {
    const meta = MECHANIC_META.boss_colosseum;
    return {
      stageName: `${chapter.stageName}・魔王皇冠總決賽`,
      mechanic: 'boss_colosseum',
      mechanicLabel: meta.label,
      mechanicEmoji: meta.emoji,
      gameplayTip: meta.tip,
      layoutStyle: 'circular_turntable',
      decorTheme: 'bossCrown',
      palette: {
        skyBg: '#FFD9E8',
        fogColor: '#FFEBF3',
        floorMain: '#FFF7E6',
        floorAlt: chapter.palette.floorAlt,
        trimNeon: '#FFD23F',
        accent: '#FF4F7B',
        carpet: '#FF5C8A',
      },
      obstacleSpeed: 1.45,
      platformWidthScale: 1.0,
      bouncePower: 11.2,
      hasConveyors: true,
      hasSweepers: true,
      hasElevators: false,
      hasBumpers: true,
      hasMemoryTiles: true,
    };
  }

  const diffKey: DifficultyLevel | 'full' = difficulty === 'mock' ? 'full' : difficulty;
  const mechanic = chapter.mechanicsByDiff[diffKey] || 'bounce_rush';
  const layoutStyle = chapter.layoutByDiff[diffKey] || 'candy_race';
  const meta = MECHANIC_META[mechanic];

  // 難易度明確影響關卡機關速度、平台寬度、彈力強度與複合障礙數量
  const isBasic = diffKey === 'basic';
  const isInter = diffKey === 'intermediate';
  const isChal = diffKey === 'challenge';

  return {
    stageName: chapter.stageName,
    mechanic,
    mechanicLabel: meta.label,
    mechanicEmoji: meta.emoji,
    gameplayTip: meta.tip,
    layoutStyle,
    decorTheme: chapter.decorTheme,
    palette: chapter.palette,
    obstacleSpeed: isBasic ? 0.72 : isInter ? 1.15 : isChal ? 1.65 : 1.2,
    platformWidthScale: isBasic ? 1.18 : isInter ? 1.0 : isChal ? 0.86 : 1.0,
    bouncePower: isBasic ? 9.5 : isInter ? 10.6 : isChal ? 11.5 : 10.5,
    hasConveyors: mechanic === 'conveyor_factory' || (diffKey === 'full'),
    hasSweepers: mechanic === 'sweeper_arena' || (isChal && mechanic !== 'memory_tiles'),
    hasElevators: mechanic === 'sky_elevators' || (isInter && layoutStyle === 'island_zigzag'),
    hasBumpers: mechanic === 'pinball_bumper' || isChal,
    hasMemoryTiles: mechanic === 'memory_tiles',
  };
}
