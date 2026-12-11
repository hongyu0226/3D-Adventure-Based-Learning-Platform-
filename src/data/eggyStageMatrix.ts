import { DifficultyLevel, SubjectId } from '../types/learniverse';
import type { EggyActionStats } from '../components/three/EggyInteractables3D';

/** 蛋仔派對風格七大互動機關玩法 */
export type EggyModeVariant = DifficultyLevel | 'full' | 'boss';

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

/** 42 個單元各自指定路線骨架；路線會影響平台隊形，不只是裝飾名稱。 */
export type EggyCourseForm =
  | 'serpentine' | 'spiral' | 'orbit' | 'zigzag' | 'switchback' | 'ribbon'
  | 'staircase' | 'grid' | 'maze' | 'fan' | 'helix' | 'crescent'
  | 'branch' | 'wave' | 'double-loop' | 'stepping-stones';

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
  /** 每個教材單元的唯一 3D 世界識別碼；魔王關使用科目專屬 ID。 */
  sceneId: string;
  stageName: string;
  mechanic: EggyMechanicType;
  /** 依題次切換的玩法序列；全單元連戰會分段輪替多種真實機關。 */
  mechanicSequence?: EggyMechanicType[];
  mechanicLabel: string;
  mechanicEmoji: string;
  gameplayTip: string;
  layoutStyle: EggyLayoutStyle;
  /** 四種遊玩模式有各自的賽道主題布景與路線語彙。 */
  modeVariant: EggyModeVariant;
  /** 單元專屬路線骨架，會生成不同的平台座標、形狀與機關位置。 */
  courseForm: EggyCourseForm;
  /** 五科 42 個單元的全域索引，用來配置不重複的區段拓樸。 */
  courseCode: number;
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

/** 五科單元的章節主題色盤與裝飾備援設定；實際玩法由下方 COURSE_DESIGNS 唯一指定。 */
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

/**
 * 42 個教材單元各自擁有唯一場景識別碼與主題名稱；五科環境地貌由 SubjectWorldScene 分科渲染。
 * 實際地形拓樸與玩法機關則由 COURSE_DESIGNS / EggyStageLayout 產生。
 */
interface EggyWorldProfile { sceneId: string; stageName: string; paletteIndex: number; }
const WORLD_PROFILES: Record<SubjectId, EggyWorldProfile[]> = {
  chinese: [
    { sceneId: 'chinese-fire-companion', stageName: '火伴雲端日記島', paletteIndex: 0 },
    { sceneId: 'chinese-red-cliffs', stageName: '赤壁戰船水道城', paletteIndex: 1 },
    { sceneId: 'chinese-language-workshop', stageName: '語文齒輪筆記工坊', paletteIndex: 2 },
    { sceneId: 'chinese-holmes-mystery', stageName: '福爾摩斯放大鏡迷城', paletteIndex: 3 },
    { sceneId: 'chinese-illusion-theatre', stageName: '戲術幻影劇場', paletteIndex: 4 },
    { sceneId: 'chinese-photo-memory', stageName: '紀念照時光相館', paletteIndex: 5 },
    { sceneId: 'chinese-young-scribe', stageName: '少年筆耕墨水山谷', paletteIndex: 6 },
    { sceneId: 'chinese-language-garden', stageName: '語文天地彩字花園', paletteIndex: 7 },
    { sceneId: 'chinese-career-city', stageName: '職業探索立體街區', paletteIndex: 8 },
    { sceneId: 'chinese-wulin-wisdom', stageName: '黃蓉智退奇幻擂台', paletteIndex: 9 },
  ],
  english: [
    { sceneId: 'english-y-phonics', stageName: 'Y 音標彈跳雲島', paletteIndex: 0 },
    { sceneId: 'english-oi-phonics', stageName: 'Oi Oy 音浪唱片城', paletteIndex: 1 },
    { sceneId: 'english-ou-phonics', stageName: 'Ou Ow 風聲滑翔谷', paletteIndex: 2 },
    { sceneId: 'english-healthy-market', stageName: 'Healthy Food 彩虹市集', paletteIndex: 3 },
    { sceneId: 'english-egg-farm', stageName: 'Eggs 雞蛋農場樂園', paletteIndex: 4 },
    { sceneId: 'english-breakfast-town', stageName: 'Breakfast 早餐餐車小鎮', paletteIndex: 5 },
    { sceneId: 'english-review-airport', stageName: 'English Review 星空機場', paletteIndex: 6 },
  ],
  math: [
    { sceneId: 'math-sum-balance', stageName: '兩量和黃金天平城', paletteIndex: 0 },
    { sceneId: 'math-difference-canyon', stageName: '兩量差水晶峽谷', paletteIndex: 1 },
    { sceneId: 'math-pi-observatory', stageName: '圓周率星環天文台', paletteIndex: 2 },
    { sceneId: 'math-circumference-wheel', stageName: '圓周長巨輪工坊', paletteIndex: 3 },
    { sceneId: 'math-sector-arc', stageName: '扇形弧長披薩島', paletteIndex: 4 },
    { sceneId: 'math-circle-application', stageName: '圓弧應用摩天輪城', paletteIndex: 5 },
    { sceneId: 'math-enlarge-shrink', stageName: '放大縮小魔方城', paletteIndex: 6 },
    { sceneId: 'math-drawing-grid', stageName: '比例繪圖格線工坊', paletteIndex: 7 },
    { sceneId: 'math-scale-map', stageName: '比例尺縮放地圖島', paletteIndex: 8 },
    { sceneId: 'math-interval-bridge', stageName: '間隔問題節拍橋', paletteIndex: 9 },
    { sceneId: 'math-number-pattern', stageName: '數形規則星光塔', paletteIndex: 0 },
    { sceneId: 'math-combination-garden', stageName: '選擇組合分岔花園', paletteIndex: 1 },
    { sceneId: 'math-sum-difference-lab', stageName: '和差問題雙核心實驗室', paletteIndex: 2 },
  ],
  social: [
    { sceneId: 'social-digital-city', stageName: '資訊科技霓虹未來城', paletteIndex: 0 },
    { sceneId: 'social-green-energy', stageName: '綠能風車雲海島', paletteIndex: 1 },
    { sceneId: 'social-biotech-garden', stageName: '生物科技 DNA 水晶園', paletteIndex: 2 },
    { sceneId: 'social-law-courthouse', stageName: '權利守護法治城', paletteIndex: 3 },
    { sceneId: 'social-democracy-square', stageName: '民主生活議事廣場', paletteIndex: 4 },
    { sceneId: 'social-debate-arena', stageName: '四角辯論星際競技場', paletteIndex: 5 },
  ],
  science: [
    { sceneId: 'science-animal-motion', stageName: '動物運動叢林樂園', paletteIndex: 0 },
    { sceneId: 'science-animal-breath', stageName: '呼吸循環泡泡森林', paletteIndex: 1 },
    { sceneId: 'science-ecosystem-life', stageName: '動物與生活生態島', paletteIndex: 2 },
    { sceneId: 'science-compass-magnetic', stageName: '指北針磁力羅盤港', paletteIndex: 3 },
    { sceneId: 'science-electromagnet', stageName: '電磁鐵線圈實驗廠', paletteIndex: 4 },
    { sceneId: 'science-magnetic-life', stageName: '磁力科技未來城', paletteIndex: 5 },
  ],
};

/**
 * 每個教材單元的實際玩法配置。玩法名稱與 3D 機關一對一綁定：
 * bounce=彈床、conveyor=輸送帶、sweeper=旋轉擺錘、memory=消失磚、
 * elevators=升降台、bumper=碰碰柱。難度只調整尺寸與速度，不偷換成另一種玩法。
 */
interface CourseDesign {
  form: EggyCourseForm;
  mechanic: EggyMechanicType;
  label: string;
  emoji: string;
  tip: string;
}
const MECHANIC_TITLE: Record<Exclude<EggyMechanicType, 'boss_colosseum'>, string> = {
  bounce_rush: '彈床飛躍賽',
  conveyor_factory: '方向輸送帶挑戰',
  sweeper_arena: '旋轉擺錘閃避賽',
  memory_tiles: '消失磚記憶挑戰',
  sky_elevators: '升降平台跳躍賽',
  pinball_bumper: '碰碰柱彈射賽',
};
const course = (form: EggyCourseForm, mechanic: Exclude<EggyMechanicType, 'boss_colosseum'>, label: string, emoji: string, tip: string): CourseDesign => ({
  form, mechanic, label: `${label}｜${MECHANIC_TITLE[mechanic]}`, emoji, tip,
});

const COURSE_DESIGNS: Record<SubjectId, CourseDesign[]> = {
  chinese: [
    course('ribbon', 'bounce_rush', '飛頁彈簧・雲端日記跳島', '📖', '沿著翻飛書頁跳島前進，踩中彈簧頁台才能越過墨水雲谷'),
    course('zigzag', 'sweeper_arena', '赤壁旋槳・戰船水道穿梭', '🚢', '沿船艦甲板穿梭，抓準旋槳空隙通過赤壁水道'),
    course('grid', 'conveyor_factory', '九宮齒輪・筆記輸送工坊', '⚙️', '沿九宮格齒輪步道前進，留意正反方向的輸送帶'),
    course('maze', 'memory_tiles', '放大鏡線索・記憶迷磚', '🔎', '踩過會閃爍警告的線索磚，記住安全路徑再前進'),
    course('crescent', 'sky_elevators', '幻影摺頁・升降光廊', '🎭', '搭乘上下移動的摺頁升降台，跳過斷裂的幻影書頁'),
    course('staircase', 'memory_tiles', '時光翻頁・相簿消失磚', '🖼️', '沿相簿階梯記住安全格，失去支撐的相片磚會向下掉落'),
    course('stepping-stones', 'bounce_rush', '墨水硯台・筆墨飛躍谷', '🖌️', '在硯台與筆架間連續彈跳，收集散落的墨滴星幣'),
    course('wave', 'pinball_bumper', '彩字花園・碰碰彈珠花徑', '🌸', '沿彩字花徑閃避彈性花柱，善用反彈抵達下一座字塔'),
    course('switchback', 'conveyor_factory', '職人街區・屋頂雙向輸送線', '🏘️', '穿越高低錯落的屋頂，判斷雙向輸送帶的推進方向'),
    course('double-loop', 'sweeper_arena', '武林飛樁・雙環旋槳擂台', '🏮', '在竹樁環道上躲避交錯旋槳，等待安全窗口再跳往下一樁'),
  ],
  english: [
    course('staircase', 'bounce_rush', '字母琴鍵・音符彈跳階梯', '🎹', '沿著字母琴鍵節奏跳躍，踩中彈床飛越音符間隙'),
    course('orbit', 'conveyor_factory', 'Oi／Oy 唱片・雙軌輸送城', '🎵', '沿唱片軌道前進，切換左右兩側不同方向的輸送帶'),
    course('wave', 'sky_elevators', 'Ou／Ow 風谷・滑翔升降台', '🌬️', '乘坐風谷升降平台，在高低不同的雲台間掌握跳躍時機'),
    course('branch', 'pinball_bumper', '彩虹市集・碰碰攤車大街', '🍬', '穿越左右分流的市集攤位，避開會把你彈開的糖果柱'),
    course('maze', 'memory_tiles', '雞蛋農場・脆殼記憶步道', '🥚', '記住完整蛋殼磚的路線，警告閃爍後要立即離開'),
    course('switchback', 'conveyor_factory', '早餐餐車・熱力輸送帶小鎮', '🥞', '在餐車與吐司輸送帶之間切換路線，逆向帶要加速通過'),
    course('fan', 'sweeper_arena', '星際機場・跑道旋翼逃脫', '✈️', '沿分岔跑道前進，觀察旋翼掃過的方向再通過閘門'),
  ],
  math: [
    course('serpentine', 'bounce_rush', '黃金天平・平衡彈射步道', '⚖️', '在左右平衡砝碼平台之間彈跳，保持路線節奏通過天平'),
    course('double-loop', 'sweeper_arena', '差量峽谷・雙環擺錘路', '➗', '穿越峽谷雙環平台，掌握擺錘交錯的空檔'),
    course('orbit', 'sky_elevators', '圓周率星環・軌道升降站', '🪐', '沿星環軌道搭乘升降台，依序跳上不同高度的圓周平台'),
    course('spiral', 'pinball_bumper', '圓周巨輪・彈珠環道工坊', '⭕', '沿巨輪螺旋環道繞行，避開外圈碰碰柱並借力反彈'),
    course('fan', 'memory_tiles', '扇形披薩・分割記憶磚島', '🍕', '辨認扇形安全區，離開即將崩落的分割磚片'),
    course('crescent', 'sweeper_arena', '摩天圓弧・旋轉擺臂天際線', '🎡', '沿圓弧外圈前進，避開摩天輪擺臂的掃掠範圍'),
    course('grid', 'conveyor_factory', '比例魔方・縮放輸送矩陣', '🧊', '沿大小變化的魔方格前進，利用輸送帶切換比例軌道'),
    course('maze', 'memory_tiles', '格線座標・消失方格迷陣', '📐', '在座標格線中記住安全方格，依序穿越消失磚迷陣'),
    course('ribbon', 'sky_elevators', '比例尺地圖・縮放浮島橋', '🗺️', '搭乘地圖浮島升降台，跨越比例尺不同的長短橋段'),
    course('staircase', 'pinball_bumper', '間隔節拍・跳點彈珠橋', '🎼', '按節拍跨越間隔跳點，避開彈珠柱並找準落腳平台'),
    course('helix', 'bounce_rush', '數形規則・星光螺旋階梯', '✨', '沿規律變化的螺旋階梯連續彈跳，找到下一個落點'),
    course('branch', 'memory_tiles', '組合分岔・路徑記憶花園', '🌿', '記住正確分支的安全磚，穿越多條岔路抵達合流點'),
    course('wave', 'conveyor_factory', '和差雙核・雙軌能量輸送廊', '🔋', '在兩條能量軌道間切換，利用方向輸送帶抵達雙核心'),
  ],
  social: [
    course('grid', 'conveyor_factory', '數位電路・資料輸送網', '💻', '沿晶片電路格線前進，切換資料輸送帶避開斷路區'),
    course('fan', 'sky_elevators', '綠能風車・升降葉片浮島', '🌱', '搭乘風車葉片升降台，在風場浮島間穿梭'),
    course('helix', 'memory_tiles', 'DNA 生命・雙螺旋記憶塔', '🧬', '沿雙螺旋階梯記住安全磚，避開逐片崩落的基因平台'),
    course('switchback', 'sweeper_arena', '法治城・公正旋臂大道', '🏛️', '沿法治城回廊前進，避開左右交錯的公正旋臂'),
    course('orbit', 'pinball_bumper', '民主廣場・投票碰碰環', '🗳️', '繞行議事廣場外環，避開彈性議席柱並收集投票徽章'),
    course('branch', 'sweeper_arena', '四角辯論・分區策略擂台', '⚔️', '在四個立場分區間轉換，觀察中央旋臂後選擇安全通道'),
  ],
  science: [
    course('stepping-stones', 'bounce_rush', '叢林荷葉・彈跳生態徑', '🌿', '踩上荷葉彈床穿越濕地，沿生態步石前往下一個棲地'),
    course('wave', 'sky_elevators', '深海泡泡・潛航升降迴廊', '🫧', '搭乘泡泡升降艙穿越深海珊瑚層，抓準高度跳往浮台'),
    course('zigzag', 'memory_tiles', '冰火極地・雙溫融冰磚', '❄️', '在冰火兩側辨認安全磚，離開融化警示區後快速前進'),
    course('orbit', 'sweeper_arena', '羅盤港灣・指南針旋臂航道', '🧭', '沿指南針環道行進，避開旋轉磁針並確認安全方向'),
    course('switchback', 'conveyor_factory', '電磁線圈・磁力輸送實驗廠', '🧲', '沿線圈實驗軌道前進，利用交替磁力輸送帶加速通過'),
    course('spiral', 'pinball_bumper', '磁浮未來城・吸引彈射陣', '⚡', '穿越磁浮螺旋平台，避開磁力碰碰柱並借力彈射到終點'),
  ],
};

const BOSS_WORLD_PROFILES: Record<SubjectId, EggyWorldProfile> = {
  chinese: { sceneId: 'boss-chinese-ink-dragon', stageName: '文學守護龍・終極試煉', paletteIndex: 0 },
  english: { sceneId: 'boss-english-treasure-ship', stageName: '英語寶藏艦隊・終極試煉', paletteIndex: 1 },
  math: { sceneId: 'boss-math-geometry-core', stageName: '幾何核心巨像・終極試煉', paletteIndex: 2 },
  social: { sceneId: 'boss-social-justice-titan', stageName: '正義天秤巨像・終極試煉', paletteIndex: 3 },
  science: { sceneId: 'boss-science-magnetic-reactor', stageName: '磁力反應爐・終極試煉', paletteIndex: 4 },
};

const WORLD_PALETTES: EggyPalette[] = [
  { skyBg: '#D7ECFF', fogColor: '#EAF5FF', floorMain: '#FFF8EA', floorAlt: '#FF9DB8', trimNeon: '#55C8FF', accent: '#FFD44F', carpet: '#FF7FA5' },
  { skyBg: '#D7F5F0', fogColor: '#EBFCF8', floorMain: '#FFF8E9', floorAlt: '#48B9A6', trimNeon: '#FFD05B', accent: '#FF8B72', carpet: '#36A997' },
  { skyBg: '#E9DFFF', fogColor: '#F4EEFF', floorMain: '#FFF8F0', floorAlt: '#9877E8', trimNeon: '#62D8FF', accent: '#FFD15C', carpet: '#8263D8' },
  { skyBg: '#FFE2D5', fogColor: '#FFF0E9', floorMain: '#FFF8EB', floorAlt: '#F28C65', trimNeon: '#5BC7FF', accent: '#FFD45A', carpet: '#E97858' },
  { skyBg: '#DDF2C9', fogColor: '#F0F9E6', floorMain: '#FFFBEF', floorAlt: '#70BE78', trimNeon: '#FFE06B', accent: '#F28AB0', carpet: '#59A967' },
  { skyBg: '#D9E9FF', fogColor: '#EEF4FF', floorMain: '#FFF8EE', floorAlt: '#6296E8', trimNeon: '#FF9FC1', accent: '#FFE06B', carpet: '#4F80D0' },
  { skyBg: '#FFE6F2', fogColor: '#FFF2F8', floorMain: '#FFF8F1', floorAlt: '#E88AB5', trimNeon: '#72D9FF', accent: '#FFD15A', carpet: '#D873A0' },
  { skyBg: '#D7F5FF', fogColor: '#ECFBFF', floorMain: '#FFF9E9', floorAlt: '#55B9D8', trimNeon: '#A68BFF', accent: '#FFE16B', carpet: '#3D9DBF' },
  { skyBg: '#E9F1D8', fogColor: '#F4F8E9', floorMain: '#FFF9EF', floorAlt: '#A2B96B', trimNeon: '#6ACBEA', accent: '#FFB96B', carpet: '#849D50' },
  { skyBg: '#E2E0FF', fogColor: '#F0EFFF', floorMain: '#FFF8EE', floorAlt: '#8879D8', trimNeon: '#FFB0D0', accent: '#FFE06A', carpet: '#6F62C0' },
];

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
    tip: '小心跳過橫掃旋轉的Ｑ彈大擺錘前往發光台！',
  },
  memory_tiles: {
    label: '消失磚記憶挑戰',
    emoji: '🧩',
    tip: '六角平台會先閃爍警告再下沉消失；觀察安全落點、記住路線並及時跳離！',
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
  { stat: 'crates', emoji: '📦', title: '撞破場景全部驚喜箱', howTo: '用滾動衝刺或二段跳踩踏，把場上木箱全部撞破！' },
  { stat: 'switches', emoji: '🔘', title: '踩亮場景全部機關開關', howTo: '探索整個 3D 關卡，把散落各處的粉紅開關全部踩成綠燈！' },
  { stat: 'goals', emoji: '⚽', title: '星星射門＋收齊全金幣', howTo: '在起點廣場把星星球踢進右側發光得分球門 1 次，並把沿途全部金幣收齊再答完所有題目即可通關！' },
];

/** 依科目與單元順序取得本關指定必解的 3D 動作任務 */
export function resolveStageMission(subjectId: SubjectId, unitOrder?: number | null): StageMission {
  if (unitOrder && unitOrder > 0) {
    return STAGE_MISSIONS[Math.abs(unitOrder - 1) % STAGE_MISSIONS.length];
  }
  const offset = Math.max(0, ['chinese', 'english', 'math', 'social', 'science'].indexOf(subjectId));
  return STAGE_MISSIONS[offset % STAGE_MISSIONS.length];
}

export function canSettleQuiz(has3DLevelGame: boolean, isBoss: boolean, missionDone: boolean, damage: number, questions: number): boolean {
  if (!has3DLevelGame) return true;
  return isBoss ? questions > 0 && damage >= questions : missionDone;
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
  return `射門 ${stats.goals}/${Math.max(1, stats.totalGoals)}・金幣 ${stats.coins}/${stats.totalCoins}`;
}

/** 依教材單元解析真正的專屬路線與對應玩法；難度只改變速度、跳躍與平台容錯。 */
export function resolveEggyStageConfig(
  subjectId: SubjectId,
  unitOrder = 1,
  difficulty: DifficultyLevel | 'full' | 'boss' | 'mock' = 'full',
  isBoss = false
): EggyStageConfig {
  const safeIndex = Math.max(0, Math.min(WORLD_PROFILES[subjectId].length - 1, Math.floor(unitOrder || 1) - 1));
  const chapterOrder = ((safeIndex % 6) + 1);
  const chapter = CHAPTER_MATRIX[subjectId]?.[chapterOrder] || CHAPTER_MATRIX.math[1];
  const worldProfile = isBoss || difficulty === 'boss'
    ? BOSS_WORLD_PROFILES[subjectId]
    : WORLD_PROFILES[subjectId][safeIndex] || WORLD_PROFILES[subjectId][0];
  const palette = isBoss || difficulty === 'boss'
    ? WORLD_PALETTES[worldProfile.paletteIndex] || chapter.palette
    : chapter.palette;
  const subjectOffset: Record<SubjectId, number> = { chinese: 0, english: 10, math: 17, social: 30, science: 36 };
  const courseCode = subjectOffset[subjectId] + safeIndex;

  if (isBoss || difficulty === 'boss') {
    const meta = MECHANIC_META.boss_colosseum;
    return {
      sceneId: worldProfile.sceneId,
      stageName: worldProfile.stageName,
      mechanic: 'boss_colosseum',
      mechanicLabel: subjectId === 'chinese' ? '墨龍墨火・多重旋槳閃避擂台'
        : subjectId === 'english' ? '寶藏艦隊・甲板輸送帶競技場'
          : subjectId === 'math' ? '幾何巨像・三環旋臂競技場'
            : subjectId === 'social' ? '正義天秤・議事碰碰柱擂台'
              : '磁力反應爐・磁暴旋臂競技場',
      mechanicEmoji: meta.emoji,
      gameplayTip: subjectId === 'chinese' ? '閃避三層交錯旋槳，踩上墨火彈床後穿過墨龍核心區'
        : subjectId === 'english' ? '在甲板的四向輸送帶上調整方向，抓準旋槳空檔抵達寶藏核心'
          : subjectId === 'math' ? '觀察三層不同半徑的旋臂節奏，繞行幾何環道並避開彈射柱'
            : subjectId === 'social' ? '在議事環場中避開多座碰碰柱，利用側向輸送帶切換安全區'
              : '穿越磁暴旋臂與三向輸送帶，避開環形磁力柱並利用彈床突破外圈',
      layoutStyle: 'circular_turntable',
      modeVariant: 'boss',
      courseForm: 'double-loop',
      courseCode,
      decorTheme: 'bossCrown',
      palette,
      obstacleSpeed: 1.45,
      platformWidthScale: 1.0,
      bouncePower: 11.2,
      hasConveyors: subjectId === 'english' || subjectId === 'social' || subjectId === 'science',
      hasSweepers: true,
      hasElevators: false,
      hasBumpers: true,
      hasMemoryTiles: false,
    };
  }

  const design = COURSE_DESIGNS[subjectId][safeIndex] || COURSE_DESIGNS[subjectId][0];
  const diffKey: DifficultyLevel | 'full' = difficulty === 'mock' ? 'full' : difficulty;
  const isBasic = diffKey === 'basic';
  const isInter = diffKey === 'intermediate';
  const isChal = diffKey === 'challenge';
  const mechanicPool: Exclude<EggyMechanicType, 'boss_colosseum'>[] = [
    'bounce_rush', 'conveyor_factory', 'sweeper_arena', 'memory_tiles', 'sky_elevators', 'pinball_bumper',
  ];
  // 每個單元依自己的 courseCode 旋轉六種玩法：基礎／進階／挑戰各用不同主玩法，
  // 全單元 20 題則使用剩餘三種玩法輪替，避免只是把單一關卡延長成 20 題。
  const mechanicOffset = (courseCode * 5 + 1) % mechanicPool.length;
  const pickMechanic = (offset: number) => mechanicPool[(mechanicOffset + offset) % mechanicPool.length];
  const modeMechanics: Record<DifficultyLevel, EggyMechanicType> = {
    basic: pickMechanic(0),
    intermediate: pickMechanic(2),
    challenge: pickMechanic(4),
  };
  const mechanicSequence: EggyMechanicType[] = diffKey === 'full'
    ? [pickMechanic(1), pickMechanic(3), pickMechanic(5)]
    : [modeMechanics[diffKey]];
  const primaryMechanic = mechanicSequence[0];
  const mechanicMeta = MECHANIC_META[primaryMechanic];
  const modeLabel = diffKey === 'full'
    ? '三段混合機關・20 題連戰'
    : mechanicMeta.label;
  const modeEmoji = diffKey === 'full' ? '🔀' : mechanicMeta.emoji;
  const modeTip = diffKey === 'full'
    ? `20 題分三段輪替：${mechanicSequence.map((item) => MECHANIC_META[item].label).join(' → ')}。每段會切換對應機關與路線節奏，完成整段連戰。`
    : mechanicMeta.tip;
  const formPool: EggyCourseForm[] = ['serpentine', 'spiral', 'orbit', 'zigzag', 'switchback', 'ribbon', 'staircase', 'grid', 'maze', 'fan', 'helix', 'crescent', 'branch', 'wave', 'double-loop', 'stepping-stones'];
  const formOffset = diffKey === 'basic' ? 0 : diffKey === 'intermediate' ? 5 : diffKey === 'challenge' ? 10 : 3;
  const courseForm = formPool[(courseCode * 3 + formOffset) % formPool.length];
  // 模式決定整張賽道的場景架構，而不只決定機關；同一單元切換模式時會看到不同舞台。
  const layoutByMode: Record<Exclude<EggyModeVariant, 'boss'>, EggyLayoutStyle> = {
    basic: 'candy_race',
    intermediate: 'island_zigzag',
    challenge: 'hex_survival',
    full: 'circular_turntable',
  };

  return {
    sceneId: worldProfile.sceneId,
    stageName: worldProfile.stageName,
    mechanic: primaryMechanic,
    mechanicSequence,
    mechanicLabel: `${design.label.split('｜')[0]}｜${modeLabel}`,
    mechanicEmoji: modeEmoji,
    gameplayTip: modeTip,
    layoutStyle: layoutByMode[diffKey],
    modeVariant: diffKey,
    courseForm,
    courseCode,
    decorTheme: chapter.decorTheme,
    palette,
    obstacleSpeed: isBasic ? 0.72 : isInter ? 1.12 : isChal ? 1.55 : 1.0,
    platformWidthScale: isBasic ? 1.16 : isInter ? 1.0 : isChal ? 0.88 : 1.0,
    bouncePower: isBasic ? 9.5 : isInter ? 10.4 : isChal ? 11.2 : 10.2,
    hasConveyors: mechanicSequence.includes('conveyor_factory'),
    hasSweepers: mechanicSequence.includes('sweeper_arena'),
    hasElevators: mechanicSequence.includes('sky_elevators'),
    hasBumpers: mechanicSequence.includes('pinball_bumper'),
    hasMemoryTiles: mechanicSequence.includes('memory_tiles'),
  };
}
