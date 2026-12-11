import { loadStandaloneTs } from './load-standalone-ts.mjs';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const matrix = read('src/data/eggyStageMatrix.ts');
const layoutSource = read('src/components/three/EggyStageLayout.ts');
const stage = read('src/components/three/EggyPartyStage3D.tsx');
const scenery = read('src/components/three/EggyWorldScenery3D.tsx');
const decor = read('src/components/three/EggyDecorProps3D.tsx');
const modeSetDressing = read('src/components/three/EggyModeSetDressing3D.tsx');
const interactables = read('src/components/three/EggyInteractables3D.tsx');
const quiz = read('src/components/screens/QuizExperienceScreen.tsx');
const achievementUi = read('src/components/screens/AchievementsModal.tsx');
const localDb = read('src/services/LocalDatabase.ts');
const profileSetup = read('src/components/screens/ProfileSetupScreen.tsx');
const mainHud = read('src/components/screens/MainLobbyHUD.tsx');
const playerStatusCard = read('src/components/ui/PlayerStatusCard.tsx');
const resourceBadges = read('src/components/ui/ResourceBadges.tsx');
const gameContext = read('src/state/GameContext.tsx');
const titleCatalog = read('src/data/titleCatalog.ts');
const titleInsignia = read('src/components/ui/TitleInsignia.tsx');
const achievements = JSON.parse(read('public/data/achievements.json'));
const weeklyTasks = JSON.parse(read('public/data/weekly-tasks.json'));

const subjects = ['chinese', 'english', 'math', 'social', 'science'];
const counts = { chinese: 10, english: 7, math: 13, social: 6, science: 6 };
const mechanicPool = ['bounce_rush', 'conveyor_factory', 'sweeper_arena', 'memory_tiles', 'sky_elevators', 'pinball_bumper'];
const forms = ['serpentine', 'spiral', 'orbit', 'zigzag', 'switchback', 'ribbon', 'staircase', 'grid', 'maze', 'fan', 'helix', 'crescent', 'branch', 'wave', 'double-loop', 'stepping-stones'];
const errors = [];
const sceneIds = [];
const sceneNames = [];
const courseRows = [];

const profileBlock = matrix.match(/const WORLD_PROFILES:[\s\S]*?= \{([\s\S]*?)\n\};/)?.[1];
const designBlock = matrix.match(/const COURSE_DESIGNS:[\s\S]*?= \{([\s\S]*?)\n\};/)?.[1];
if (!profileBlock || !designBlock) errors.push('找不到 WORLD_PROFILES 或 COURSE_DESIGNS');

for (const subject of subjects) {
  const profile = profileBlock?.match(new RegExp(`^  ${subject}: \\[([\\s\\S]*?)\\n  \\],`, 'm'))?.[1] || '';
  const design = designBlock?.match(new RegExp(`^  ${subject}: \\[([\\s\\S]*?)\\n  \\],`, 'm'))?.[1] || '';
  const ids = [...profile.matchAll(/sceneId: '([^']+)'/g)].map((m) => m[1]);
  const names = [...profile.matchAll(/stageName: '([^']+)'/g)].map((m) => m[1]);
  const designs = [...design.matchAll(/course\('([^']+)', '([^']+)', '([^']+)'/g)].map((m) => ({ form: m[1], mechanic: m[2], label: m[3] }));
  const unitData = JSON.parse(read(`public/data/subjects/${subject}/units.json`));
  if (ids.length !== counts[subject] || unitData.length !== counts[subject]) errors.push(`${subject} 的世界／教材單元數不符：${ids.length}/${unitData.length}`);
  if (designs.length !== counts[subject]) errors.push(`${subject} 的單元路線資料不符：${designs.length}`);
  ids.forEach((sceneId, index) => {
    sceneIds.push(sceneId);
    sceneNames.push(names[index]);
    if (!scenery.includes(`'${sceneId}': { parts:`)) errors.push(`${sceneId} 缺少本單元專屬地標模型`);
    if (!forms.includes(designs[index]?.form)) errors.push(`${sceneId} 路線骨架無效`);
    if (!mechanicPool.includes(designs[index]?.mechanic)) errors.push(`${sceneId} 基礎玩法機關無效`);
    courseRows.push({ subject, sceneId, order: index + 1 });
  });
}
if (sceneIds.length !== 42 || new Set(sceneIds).size !== 42) errors.push('42 個教材單元未使用 42 個唯一 sceneId');
if (sceneNames.length !== 42 || new Set(sceneNames).size !== 42) errors.push('42 個單元場景名稱必須全部唯一');

const { resolveEggyStageConfig, resolveStageMission } = await loadStandaloneTs('../src/data/eggyStageMatrix.ts');
const { createEggyStageLayout } = await loadStandaloneTs('../src/components/three/EggyStageLayout.ts');
const modeSizes = { basic: 6, intermediate: 8, challenge: 6, full: 20 };
const routes = new Map(Object.keys(modeSizes).map(mode => [mode, new Set()]));
for (const { subject, order, sceneId } of courseRows) {
  const configurations = [];
  for (const [mode, size] of Object.entries(modeSizes)) {
    const config = resolveEggyStageConfig(subject, order, mode);
    const mission = resolveStageMission(subject, order);
    const layout = createEggyStageLayout(config, size, false, mission.stat);
    if (layout.spots.length !== size) errors.push(`${sceneId} ${mode} 題目位置數量不符`);
    routes.get(mode).add(JSON.stringify(layout.coursePlatforms));
    configurations.push(config);
  }
  const primary = configurations.slice(0, 3).map(config => config.mechanic);
  const full = configurations[3].mechanicSequence;
  if (new Set(primary).size !== 3 || full.some(m => primary.includes(m)) || new Set(full).size !== 3) errors.push(`${sceneId} 模式機關重複`);
  if (new Set(configurations.map(c => c.courseForm)).size !== 4) errors.push(`${sceneId} 模式路線骨架重複`);
}
for (const [mode, signatures] of routes) {
  if (signatures.size !== 42) errors.push(`${mode} 模式存在重複路線`);
}
for (const subject of subjects) {
  const config = resolveEggyStageConfig(subject, 1, 'boss', true);
  if (createEggyStageLayout(config, 6, true).spots.length !== 6) errors.push(`${subject} 魔王關題目數不符`);
}

const landmarkEntries = [...scenery.matchAll(/^  '([^']+)': \{ parts: \[(.*?)\] \},$/gm)];
const landmarkSilhouettes = landmarkEntries.map((m) => [...m[2].matchAll(/part\('([^']+)'/g)].map((x) => x[1]).join('|'));
if (landmarkEntries.length !== 47 || new Set(landmarkSilhouettes).size !== 47) errors.push(`專屬地標應為 42 單元＋5 魔王共 47 組，目前 ${landmarkEntries.length} 組／${new Set(landmarkSilhouettes).size} 種輪廓`);
if (!scenery.includes('SkyGradientDome') || !scenery.includes('palette.fogColor') || !scenery.includes('palette.skyBg')) errors.push('關卡背景尚未使用柔和天空漸層');
if (!stage.includes('EggyModeSetDressing3D') || !stage.includes('mode={config.modeVariant}') || !modeSetDressing.includes("mode === 'basic'") || !modeSetDressing.includes("mode === 'intermediate'") || !modeSetDressing.includes("mode === 'challenge'") || !modeSetDressing.includes("mode === 'full'")) errors.push('四種模式的專屬環境布景沒有全部連接');
if (!matrix.includes("basic: 'candy_race'") || !matrix.includes("intermediate: 'island_zigzag'") || !matrix.includes("challenge: 'hex_survival'") || !matrix.includes("full: 'circular_turntable'")) errors.push('四種模式的場景架構未各自指定');
if (modeSetDressing.includes('useFrame(') || modeSetDressing.includes('Sparkles')) errors.push('模式環境布景不應使用閃爍／脈動動畫');
if (scenery.includes('Sparkles') || decor.includes('Sparkles') || interactables.includes('Sparkles')) errors.push('裝飾仍包含會閃爍的 Sparkles 粒子');
if (decor.includes('capRef.current.scale.y') || decor.includes('scale.y = 0.38 + Math.sin')) errors.push('彈跳床外觀仍含持續縮放脈動');
if (/Math\.random\(/.test(scenery + decor + interactables + modeSetDressing)) errors.push('場景裝飾含有隨機座標，無法保證固定擺位');
if (scenery.includes('useFrame(') || scenery.includes('useRef(')) errors.push('科目場景主地標仍含非必要持續動畫');
if (!layoutSource.includes('startPlatform.shape = ' + "'rect'") || !layoutSource.includes("missionStat === 'coins' || missionStat === 'goals' || !missionStat")) errors.push('起點平台或任務道具配置未按任務一致化');
if (!layoutSource.includes('strideByMode') || !layoutSource.includes('widthByMode') || !layoutSource.includes('xSpreadByMode') || !layoutSource.includes("config.modeVariant === 'challenge' ? 3 + (stage % 2)")) errors.push('四種模式未採用不同賽道間距、寬度與平台節奏');
if (!layoutSource.includes("config.modeVariant === 'intermediate' ? ['hex', 'octagon', 'round', 'hex']") || !layoutSource.includes("config.modeVariant === 'challenge' ? ['diamond', 'triangle', 'hex', 'diamond']")) errors.push('進階與挑戰模式的平台外型未明確區分');

const mascot = read('src/components/three/ChibiBeanMascot.tsx');
if (!mascot.includes('attackStartedAtRef') || !mascot.includes('slashSweep') || !mascot.includes('rightArmRef.current.rotation.x = -windup * 2.55 + slashSweep * 0.85')) errors.push('玩家角色缺少實際揮劍伸展動作');
if (!stage.includes('isAttacking={bossPunching}') || !stage.includes('approachDuration = 1.15') || !stage.includes('impactDuration = 0.92') || !stage.includes("bossMotionPhaseRef.current = 'impact'") || !stage.includes("bossMotionPhaseRef.current = 'retreat'") || !stage.includes('onBossAttackComplete?.()')) errors.push('魔王近身攻擊缺少衝鋒／揮劍演出');
if (!stage.includes('bossAttackElapsedRef') || !stage.includes('bossAttackOriginRef.current.copy(playerPos.current)') || !stage.includes('bossAttackTargetRef.current.set(0, 0.1, 2.12)') || !stage.includes('p.lerpVectors(bossAttackOriginRef.current, bossAttackTargetRef.current')) errors.push('魔王戰沒有讓玩家角色自動移動至魔王前方攻擊');
if (!quiz.includes('queueBossDamage(currentQ.id)') || !quiz.includes('setStagePanelOpen(false)') || !quiz.includes('setBossAttackSignal((signal) => signal + 1)') || !quiz.includes('setBossDamageCount((count) => Math.min(totalCount, count + 1))')) errors.push('魔王攻擊流程未做到先關閉答題視窗、演出後才扣血');
if (!quiz.includes('stageIntroOpen &&') || !quiz.includes('開始冒險！') || !quiz.includes('stageMission.title')) errors.push('關卡入場說明視窗或頂端任務資訊沒有連接');
if (!quiz.includes('onBossAttackComplete={finishBossAttackStrike}') || !quiz.includes('bossAttackTimeoutRef.current = window.setTimeout')) errors.push('魔王扣血時機未等待完整攻擊演出回呼');
if (!stage.includes('BossGuardian3D') || !stage.includes('BossAttackEffect3D') || !stage.includes('bossAttackSignal')) errors.push('魔王角色或攻擊特效缺少舞台連接');

if (!profileSetup.includes('triggerBackupDownload(save)') || !profileSetup.includes('備份') || !profileSetup.includes('grid-cols-1 lg:grid-cols-2')) errors.push('冒險者檔案缺少單角色匯出備份或雙欄排版');
if (!mainHud.includes('<PlayerStatusCard') || !mainHud.includes('<ResourceBadges') || !playerStatusCard.includes('equippedTitle') || !playerStatusCard.includes('TitleInsignia') || !resourceBadges.includes('stars') || !resourceBadges.includes('coins')) errors.push('大廳玩家整體外框／頭銜或星星金幣狀態卡未完成');
if (!profileSetup.includes('p.equippedTitleId') || !profileSetup.includes('TitleInsignia')) errors.push('選擇冒險者檔案未顯示裝備頭銜');
if (!localDb.includes('equippedTitleId: save.equippedTitleId || null') || !localDb.includes('equippedTitleId?: string | null')) errors.push('本機玩家檔案摘要未保存裝備頭銜');
const titleRows = [...titleCatalog.matchAll(/\{ id: 'title_[^']+'[\s\S]*?emblem: '[^']+' \}/g)];
const visualRows = [...titleCatalog.matchAll(/title_[a-z_]+: \{ accentColor: '#[0-9A-Fa-f]{6}', secondaryColor: '#[0-9A-Fa-f]{6}', glowColor: '#[0-9A-Fa-f]{6}', frameStyle: '(?:medallion|shield|hex|diamond|rounded|crown|wings)' \}/g)];
if (titleRows.length !== 28 || visualRows.length !== 28 || !titleInsignia.includes('title.visual.glowColor') || !titleInsignia.includes('title.visual.frameStyle')) errors.push(`頭銜視覺識別未完整設定：${titleRows.length} 款頭銜／${visualRows.length} 組外框光效`);
if (!achievementUi.includes('TitleInsignia') || !achievementUi.includes('不限稀有度')) errors.push('頭銜館未呈現每款頭銜專屬外框與光效');
if (!gameContext.includes('equipTitle') || !gameContext.includes('unlockedTitleIds')) errors.push('頭銜收藏或裝備功能未連接');
if (achievements.length < 20) errors.push('永久／階段成就數量不足');
if (!weeklyTasks.some((task) => task.metric === 'subjects') || !weeklyTasks.some((task) => task.metric === 'bosses') || !gameContext.includes('weekUnits.length')) errors.push('每週挑戰缺少跨科／魔王目標');

if (errors.length) {
  console.error('LEARNIVERSE stage & progression verification failed:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('Verification passed: 5 科世界、42 個單元地標、47 組場景輪廓；四種模式各有 42 條不同路線與模式專屬布景；28 款頭銜各有雙色漸層／雕花外框／光效；玩家檔案頭銜摘要與魔王自動突進揮劍攻擊流程通過。');
