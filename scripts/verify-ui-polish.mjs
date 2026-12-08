import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const lobby = read('src/components/screens/MainLobbyHUD.tsx');
const quiz = read('src/components/screens/QuizExperienceScreen.tsx');
const startLine = read('src/components/three/EggyDecorProps3D.tsx');
const modeDressing = read('src/components/three/EggyModeSetDressing3D.tsx');
const stage = read('src/components/three/EggyPartyStage3D.tsx');

const resourcePanelStart = lobby.indexOf('星星狀態卡');
const settingsButtonStart = lobby.indexOf('設定齒輪按鈕', resourcePanelStart);
assert.ok(resourcePanelStart >= 0 && settingsButtonStart > resourcePanelStart, '找不到大廳資源狀態卡區塊');
const resourcePanel = lobby.slice(resourcePanelStart, settingsButtonStart);
assert.ok(!/<button\b/.test(resourcePanel), '星星／金幣狀態卡不可使用 button 或觸發導頁');
assert.ok(resourcePanel.includes('text-xs md:text-sm'), '資源標籤字級未放大');
assert.ok(resourcePanel.includes('text-xl md:text-2xl'), '資源數字字級未放大');

const hudStart = quiz.indexOf('頂部藍色 HUD');
const introStart = quiz.indexOf('入場教學只在每次進入關卡時');
assert.ok(hudStart >= 0 && introStart > hudStart, '找不到關卡頂部 HUD 區塊');
const stageHud = quiz.slice(hudStart, introStart);
assert.ok(!stageHud.includes('text-[10px]') && !stageHud.includes('text-[11px]'), '關卡資訊列仍使用過小的 10／11px 字級');
assert.ok(stageHud.includes('通關任務：'), '關卡資訊列未顯示清楚的通關任務');
assert.ok(stageHud.includes('grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto]'), '關卡資訊列未使用分區排列');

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
