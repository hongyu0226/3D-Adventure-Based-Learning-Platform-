import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const lobby = read('src/components/screens/MainLobbyHUD.tsx');
const resourceBadges = read('src/components/ui/ResourceBadges.tsx');
const quiz = read('src/components/screens/QuizExperienceScreen.tsx');
const startLine = read('src/components/three/EggyDecorProps3D.tsx');
const modeDressing = read('src/components/three/EggyModeSetDressing3D.tsx');
const stage = read('src/components/three/EggyPartyStage3D.tsx');

assert.ok(lobby.includes('<ResourceBadges'), '大廳未掛載統一的 ResourceBadges 資源狀態卡');
assert.ok(!/<button\b/.test(resourceBadges), '星星／金幣狀態卡不可使用 button 或觸發導頁');
assert.ok(resourceBadges.includes('pointer-events-none') && resourceBadges.includes('role="status"'), '資源狀態卡應為純展示狀態膠囊');
assert.ok(resourceBadges.includes('text-lg md:text-xl'), '資源數字字級未放大');

const hudStart = quiz.indexOf('頂部星光玻璃 HUD');
const introStart = quiz.indexOf('入場教學只在每次進入關卡時');
assert.ok(hudStart >= 0 && introStart > hudStart, '找不到關卡頂部 HUD 區塊');
const stageHud = quiz.slice(hudStart, introStart);
assert.ok(!stageHud.includes('text-[10px]'), '關卡資訊列仍使用過小的 10px 字級');
assert.ok(stageHud.includes('任務：{stageMission.title}'), '關卡資訊列未顯示清楚的通關任務');
assert.ok(stageHud.includes('flex flex-wrap items-center justify-between gap-2'), '關卡資訊列未使用彈性分區排列');

const startLineStart = startLine.indexOf('export const EggyStartLine');
const startLineEnd = startLine.indexOf('export const EggyBoostArch', startLineStart);
const startLineBlock = startLine.slice(startLineStart, startLineEnd > startLineStart ? startLineEnd : undefined);
assert.ok(!startLineBlock.includes('Math.max(1, width'), '起跑線不可再重複建立一層地板盒體');
assert.ok(startLineBlock.includes('stripeDepth'), '起跑線棋盤標記缺失');
assert.ok(stage.includes("platform.kind !== 'start'"), '起點平台仍重複繪製裝飾邊條');
assert.ok(!modeDressing.includes('ringGeometry args={[5.6, 5.85'), '基礎模式仍有中央大型地面環遮蓋道路');
assert.ok(!modeDressing.includes('ringGeometry args={[5.1, 5.26'), '進階模式仍有中央大型地面環遮蓋道路');
assert.ok(!modeDressing.includes('ringGeometry args={[5.6, 5.82'), '挑戰模式仍有中央大型地面環遮蓋道路');

console.log('✅ UI polish verification passed: 資源卡不可點擊且字級放大、關卡資訊列清楚分區、起跑線不重複鋪地、跑道中央大型裝飾環已移除。');
