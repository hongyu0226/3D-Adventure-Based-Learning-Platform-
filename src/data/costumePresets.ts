import { CharacterAppearance } from '../types/learniverse';

/** 完整造型預設套組定義 */
export interface CostumePreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  accentColor: string;
  /** 所屬套組分類：fantasy=夢幻奇幻12造型，everyday=日常萌趣穿搭 */
  tier: 'fantasy' | 'everyday';
  appearance: CharacterAppearance;
}

/** 表情選項定義（對應可愛表情素材） */
export interface ExpressionOption {
  id: CharacterAppearance['expressionId'];
  name: string;
  faceText: string;
  description: string;
}

/** 七大精選可愛表情（對應角色表情素材與經典神情） */
export const EXPRESSION_OPTIONS: ExpressionOption[] = [
  { id: 'happy', name: '開心大笑', faceText: '😄', description: '圓亮大眼與元氣張嘴微笑' },
  { id: 'joy', name: '瞇眼燦笑', faceText: '😊', description: '彎成弦月的可愛彎彎笑眼' },
  { id: 'surprised', name: '驚訝哇喔', faceText: '😮', description: '圓嘟嘟的驚喜小Ｏ型嘴' },
  { id: 'determined', name: '鬥志滿點', faceText: '😣', description: '＞＜ 充滿氣勢的拚勁吶喊！' },
  { id: 'cry', name: '淚眼汪汪', faceText: '😭', description: '瀑布大哭眼淚但依然超可愛' },
  { id: 'sleepy', name: '愛睏想睡', faceText: '😪', description: '半瞇迷濛的慵懶打瞌睡臉' },
  { id: 'sparkle', name: '眼冒金星', faceText: '🤩', description: '眼裡閃著兩顆大星星的超閃亮神情' },
];

/** 12套奇幻主題造型套組（依據圖一奇幻豆豆造型素材設計） */
export const FANTASY_COSTUME_PRESETS: CostumePreset[] = [
  {
    id: 'preset_safari',
    name: '原野探險家',
    badge: '探索必備',
    description: '卡其探險背心＋雙星探險帽＋大背包，翻山越嶺解題！',
    accentColor: '#E5A93C',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFC93C',
      outfitId: 'outfit_safari_explorer',
      hairId: 'hair_none',
      hatId: 'hat_safari_explorer',
      accessoryId: 'acc_none',
      backpackId: 'bag_leather_star',
      shoesId: 'shoes_white_sneaker',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_pastry',
    name: '草莓甜點貝雷帽',
    badge: '甜美粉紅',
    description: '粉嫩蝴蝶結貝雷帽搭甜點澎裙與花朵斜背包，甜蜜滿分！',
    accentColor: '#FF8AB8',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE8F0',
      outfitId: 'outfit_pink_pastry',
      hairId: 'hair_wavy_brown',
      hatId: 'hat_pink_beret',
      accessoryId: 'acc_flower_pin',
      backpackId: 'bag_pink_flower',
      shoesId: 'shoes_pink_ribbon',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_ice',
    name: '冰雪水晶女王',
    badge: '晶鑽夢幻',
    description: '閃耀冰晶皇冠配結晶藍長披風，清澈透亮的超人氣禮服！',
    accentColor: '#66C5FF',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#E8F7FF',
      outfitId: 'outfit_ice_crystal',
      hairId: 'hair_none',
      hatId: 'hat_ice_crown',
      accessoryId: 'acc_star_cheek',
      backpackId: 'bag_ice_cloak',
      shoesId: 'shoes_white_sneaker',
      expressionId: 'sparkle',
    },
  },
  {
    id: 'preset_archmage',
    name: '星空大法師',
    badge: '魔法權威',
    description: '新月法師尖帽＋紫星披風＋發光魔法手杖，知識魔力全開！',
    accentColor: '#8B5CF6',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_archmage_star',
      hairId: 'hair_none',
      hatId: 'hat_archmage_moon',
      accessoryId: 'acc_magic_wand',
      backpackId: 'bag_star_cape',
      shoesId: 'shoes_gold_boots',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_forest',
    name: '森之精靈遊俠',
    badge: '自然守護',
    description: '嫩綠葉片兜帽＋樹枝蝴蝶飾與精靈旅裝，散發清新森林芬芳！',
    accentColor: '#52B765',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_forest_ranger',
      hairId: 'hair_none',
      hatId: 'hat_forest_hood',
      accessoryId: 'acc_none',
      backpackId: 'bag_none',
      shoesId: 'shoes_brown_loafers',
      expressionId: 'joy',
    },
  },
  {
    id: 'preset_paladin',
    name: '星耀聖騎士',
    badge: '榮耀戰甲',
    description: '紅翎精鋼盔＋赤紅戰袍＋金星守護盾，無畏所有大魔王挑戰！',
    accentColor: '#E04848',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_paladin_gold',
      hairId: 'hair_none',
      hatId: 'hat_knight_plume',
      accessoryId: 'acc_star_shield',
      backpackId: 'bag_red_cape',
      shoesId: 'shoes_knight_greaves',
      expressionId: 'determined',
    },
  },
  {
    id: 'preset_angel',
    name: '天使光環聖翼',
    badge: '純白羽翼',
    description: '金色光環＋潔白羽翼＋星光禮袍，彷彿從雲端堡壘降臨！',
    accentColor: '#FFD65A',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFF5E8',
      outfitId: 'outfit_angel_robe',
      hairId: 'hair_none',
      hatId: 'hat_angel_halo',
      accessoryId: 'acc_star_cheek',
      backpackId: 'bag_wing_pack',
      shoesId: 'shoes_gold_boots',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_space',
    name: '星際太空探險',
    badge: '宇宙航行',
    description: '全景泡泡頭盔＋白色太空服＋雙噴射背包，飛向六年級知識宇宙！',
    accentColor: '#3B9EFF',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_space_suit',
      hairId: 'hair_none',
      hatId: 'hat_space_helmet',
      accessoryId: 'acc_none',
      backpackId: 'bag_jetpack',
      shoesId: 'shoes_blue_sneaker',
      expressionId: 'sparkle',
    },
  },
  {
    id: 'preset_idol',
    name: '夢幻偶像歌姬',
    badge: '閃耀舞台',
    description: '粉紫漸層髮＋舞台星耳機＋麥克風與百褶裙，唱出滿分節奏！',
    accentColor: '#C074FF',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_idol_stage',
      hairId: 'hair_idol_gradient',
      hatId: 'hat_idol_headphones',
      accessoryId: 'acc_idol_mic',
      backpackId: 'bag_none',
      shoesId: 'shoes_pink_ribbon',
      expressionId: 'joy',
    },
  },
  {
    id: 'preset_alchemist',
    name: '煉金科學大師',
    badge: '自然實驗',
    description: '綠貝雷護目鏡＋長版實驗袍＋發光藥水燒瓶，最懂自然科！',
    accentColor: '#54B85A',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_alchemist_coat',
      hairId: 'hair_none',
      hatId: 'hat_alchemist_goggles',
      accessoryId: 'acc_potion_flask',
      backpackId: 'bag_lab_pack',
      shoesId: 'shoes_brown_loafers',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_monarch',
    name: '暗夜星皇披風',
    badge: '霸氣王者',
    description: '熊耳金冠黑兜帽＋黑金雙色披風與戰靴，氣場全開的學霸皇者！',
    accentColor: '#3E3C52',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_dark_monarch',
      hairId: 'hair_none',
      hatId: 'hat_dark_monarch',
      accessoryId: 'acc_none',
      backpackId: 'bag_monarch_cape',
      shoesId: 'shoes_knight_greaves',
      expressionId: 'happy',
    },
  },
  {
    id: 'preset_diver',
    name: '海洋潛水探險',
    badge: '深藍航海',
    description: '海貝潛水蛙鏡＋水藍防寒裝＋雙氧氣鋼瓶，深入知識海洋尋寶！',
    accentColor: '#35BCE8',
    tier: 'fantasy',
    appearance: {
      bodyColor: '#FFE6D4',
      outfitId: 'outfit_diver_aqua',
      hairId: 'hair_none',
      hatId: 'hat_diver_goggles',
      accessoryId: 'acc_none',
      backpackId: 'bag_oxygen_tank',
      shoesId: 'shoes_blue_sneaker',
      expressionId: 'happy',
    },
  },
];

/** 5套日常萌趣穿搭套組（依據圖二日常模組與圖三可愛家族素材，全部初始免費解鎖） */
export const EVERYDAY_COSTUME_PRESETS: CostumePreset[] = [
  {
    id: 'everyday_red_yellow',
    name: '紅黃元氣好學生',
    badge: '初始免費',
    description: '紅色Ｔ恤配鮮黃短褲、金釦藍帽與藍星書包，充滿冒險活力！',
    accentColor: '#F04848',
    tier: 'everyday',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_red_yellow',
      hairId: 'hair_none',
      hatId: 'hat_kindergarten_blue',
      accessoryId: 'acc_crayon_red',
      backpackId: 'bag_blue_star',
      shoesId: 'shoes_blue_sneaker',
      expressionId: 'happy',
    },
  },
  {
    id: 'everyday_shiro',
    name: '小白垂耳鈴鐺裝',
    badge: '初始免費',
    description: '白色垂耳髮箍＋藍鈴鐺項圈＋藍衫卡其褲，化身最萌守護犬夥伴！',
    accentColor: '#4A90E2',
    tier: 'everyday',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_blue_khaki',
      hairId: 'hair_curly_short',
      hatId: 'hat_shiro_ears',
      accessoryId: 'acc_bell_collar',
      backpackId: 'bag_blue_star',
      shoesId: 'shoes_brown_loafers',
      expressionId: 'joy',
    },
  },
  {
    id: 'everyday_pigtails',
    name: '雙馬尾小花公主',
    badge: '初始免費',
    description: '雙馬尾黃花髮飾＋黃色小花洋裝＋粉紅小花包，陽光又活潑！',
    accentColor: '#FFB838',
    tier: 'everyday',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_yellow_flower',
      hairId: 'hair_pigtails',
      hatId: 'hat_none',
      accessoryId: 'acc_flower_pin',
      backpackId: 'bag_pink_flower',
      shoesId: 'shoes_pink_ribbon',
      expressionId: 'sparkle',
    },
  },
  {
    id: 'everyday_pink_pleated',
    name: '粉領波浪草帽裝',
    badge: '初始免費',
    description: '栗棕波浪捲髮＋紅帶陽光草帽＋粉領藍百褶裙，郊遊踏青首選！',
    accentColor: '#FF82AE',
    tier: 'everyday',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_pink_pleated',
      hairId: 'hair_wavy_brown',
      hatId: 'hat_straw_red',
      accessoryId: 'acc_red_bow',
      backpackId: 'bag_pink_flower',
      shoesId: 'shoes_pink_ribbon',
      expressionId: 'happy',
    },
  },
  {
    id: 'everyday_duck_baby',
    name: '小鴨圍兜螺絲捲',
    badge: '初始免費',
    description: 'ＱＱ螺絲捲瀏海＋小鴨圍兜連身裝＋黃小鴨玩偶，軟萌無敵！',
    accentColor: '#F5C438',
    tier: 'everyday',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_duck_romper',
      hairId: 'hair_baby_curl',
      hatId: 'hat_none',
      accessoryId: 'acc_duck_toy',
      backpackId: 'bag_none',
      shoesId: 'shoes_duck_slippers',
      expressionId: 'surprised',
    },
  },
];

/** 合併所有完整主題套組 */
export const ALL_COSTUME_PRESETS: CostumePreset[] = [
  ...EVERYDAY_COSTUME_PRESETS,
  ...FANTASY_COSTUME_PRESETS,
];
