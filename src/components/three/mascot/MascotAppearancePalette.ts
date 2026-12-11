
export function getOutfitSleeveColor(
  outfitId: string | undefined,
  bodyColor: string,
  isLabCoat?: boolean
): string {
  if (isLabCoat) return '#F5F7FC';
  switch (outfitId) {
    case 'outfit_red_yellow':
      return '#F04848';
    case 'outfit_pink_pleated':
      return '#FF9EC2';
    case 'outfit_blue_khaki':
      return '#3B70E0';
    case 'outfit_yellow_flower':
      return '#FFE054';
    case 'outfit_duck_romper':
      return '#FFF09E';
    case 'outfit_safari_explorer':
      return '#D9B25F';
    case 'outfit_pink_pastry':
      return '#FFA5C8';
    case 'outfit_ice_crystal':
      return '#4888E0';
    case 'outfit_archmage_star':
      return '#7552C8';
    case 'outfit_forest_ranger':
      return '#52AD5B';
    case 'outfit_paladin_gold':
      return '#DF4444';
    case 'outfit_angel_robe':
      return '#FFFDF7';
    case 'outfit_space_suit':
      return '#EAF3FF';
    case 'outfit_idol_stage':
      return '#EAD8FF';
    case 'outfit_alchemist_coat':
      return '#F5F8F6';
    case 'outfit_dark_monarch':
      return '#2C2B38';
    case 'outfit_diver_aqua':
      return '#52C4E8';
    case 'outfit_ninja_shadow':
      return '#273054';
    case 'outfit_panda_kungfu':
      return '#2E8B57';
    case 'outfit_pirate_captain':
      return '#B91C1C';
    case 'outfit_cyber_mech':
      return '#DCE5F2';
    case 'outfit_dino_onsie':
      return '#4ADE80';
    case 'outfit_chef_double':
      return '#FFFFFF';
    case 'outfit_dragon_emperor':
      return '#B91C1C';
    case 'outfit_mermaid_aurora':
      return '#38BDF8';
    case 'outfit_steampunk_coat':
      return '#78350F';
    case 'outfit_vampire_coat':
      return '#1E1B2E';
    case 'outfit_butterfly_fairy':
      return '#6EE7B7';
    case 'outfit_kitsune_kimono':
      return '#FFE4EC';
    case 'outfit_unicorn_robe':
      return '#F3E8FF';
    case 'outfit_pharaoh_robe':
      return '#FEF3C7';
    default:
      return bodyColor;
  }
}

/** 取得鞋子主色與鞋底／襪飾配色（預設採經典蛋仔藍條紋白襪小白鞋） */
export function getShoePalette(shoesId: string): {
  main: string;
  sole: string;
  accent: string;
  sock: string;
  stripe: string;
} {
  switch (shoesId) {
    case 'shoes_gold_boots':
      return { main: '#FFBE2E', sole: '#D98E1A', accent: '#FFF2A6', sock: '#FFFFFF', stripe: '#E09A1B' };
    case 'shoes_blue_sneaker':
      return { main: '#417AE0', sole: '#FFFFFF', accent: '#FFFFFF', sock: '#FFFFFF', stripe: '#26447D' };
    case 'shoes_brown_loafers':
      return { main: '#7B4B2E', sole: '#FAF6F0', accent: '#D8B384', sock: '#FFFFFF', stripe: '#5E3A23' };
    case 'shoes_pink_ribbon':
      return { main: '#FF98BC', sole: '#FFFFFF', accent: '#FF5C94', sock: '#FFFFFF', stripe: '#FF6B9E' };
    case 'shoes_duck_slippers':
      return { main: '#FFE26A', sole: '#FFFDF5', accent: '#78C850', sock: '#FFFFFF', stripe: '#F5B82E' };
    case 'shoes_knight_greaves':
      return { main: '#454D5E', sole: '#2A2F3D', accent: '#FFD24A', sock: '#D9E0EC', stripe: '#D9A83B' };
    case 'shoes_ninja_tabi':
      return { main: '#1E2542', sole: '#12162A', accent: '#EF4444', sock: '#E2E8F0', stripe: '#EF4444' };
    case 'shoes_kungfu_slip':
      return { main: '#24292E', sole: '#FFFFFF', accent: '#2E8B57', sock: '#FFFFFF', stripe: '#DC2626' };
    case 'shoes_cyber_boots':
      return { main: '#334155', sole: '#22D3EE', accent: '#38BDF8', sock: '#E2E8F0', stripe: '#06B6D4' };
    case 'shoes_dino_claw':
      return { main: '#4ADE80', sole: '#16A34A', accent: '#FEF08A', sock: '#FFFFFF', stripe: '#F97316' };
    case 'shoes_dragon_boots':
      return { main: '#991B1B', sole: '#F59E0B', accent: '#FDE047', sock: '#FEF3C7', stripe: '#D97706' };
    case 'shoes_mermaid_pearl':
      return { main: '#38BDF8', sole: '#E0F2FE', accent: '#F472B6', sock: '#FFFFFF', stripe: '#22D3EE' };
    case 'shoes_steampunk_boots':
      return { main: '#5C3317', sole: '#29180B', accent: '#D97706', sock: '#FDE68A', stripe: '#B45309' };
    case 'shoes_vampire_boots':
      return { main: '#18181B', sole: '#991B1B', accent: '#EF4444', sock: '#E2E8F0', stripe: '#DC2626' };
    case 'shoes_petal_fairy':
      return { main: '#6EE7B7', sole: '#FFFDF7', accent: '#F472B6', sock: '#FFFFFF', stripe: '#10B981' };
    case 'shoes_geta_sakura':
      return { main: '#F472B6', sole: '#92400E', accent: '#FDE047', sock: '#FFFFFF', stripe: '#EC4899' };
    case 'shoes_cloud_boots':
      return { main: '#E9D5FF', sole: '#FFFFFF', accent: '#67E8F9', sock: '#FFF7FB', stripe: '#C084FC' };
    case 'shoes_pharaoh_sandals':
      return { main: '#F59E0B', sole: '#78350F', accent: '#22D3EE', sock: '#FEF3C7', stripe: '#D97706' };
    default:
      return { main: '#F9F5F7', sole: '#E8DFE4', accent: '#FFFFFF', sock: '#F8FAFC', stripe: '#223659' };
  }
}

/** 貼合蛋仔粉嫩圓形臉盤的七種可愛臉部表情（座標已對齊 [0, 0.99, 0.59] 與傾角 -0.17） */
