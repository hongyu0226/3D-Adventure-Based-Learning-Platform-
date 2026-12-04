import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'public/data/subjects');
const expected = {
  chinese: [
    '第八課〈飢渴好「火」伴〉','第九課〈火燒連環船〉','語文天地三','讀寫練功房 2：〈名偵探福爾摩斯〉',
    '第十課〈戲術〉','第十一課〈紀念照〉','第十二課〈少年筆耕〉','語文天地四','閱讀充電站 1：〈你可能不知道的職業〉','閱讀充電站 2：〈黃蓉智退霍都〉'
  ],
  english: [
    'Phonics Fun 3：-y / -_y','Phonics Fun 4：oi / oy','Phonics Fun 5：ou / ow',
    'Topic 2：Eat Healthy Food（食物與價格）','How Many Eggs Do You Need?','What Would You Like for Breakfast?','Review 2'
  ],
  math: [
    '第五單元：兩量關係－5-2 兩量和問題','第五單元：兩量關係－5-3 兩量差問題','第六單元：圓周長與扇形－6-1 圓周率','第六單元：圓周長與扇形－6-2 圓周長','第六單元：圓周長與扇形－6-3 扇形弧長與周長',
    '第六單元：圓周長與扇形－6-4 圓周長與弧長的應用','第七單元：放大、縮小與比例尺－7-1 認識放大圖和縮小圖','第七單元：放大、縮小與比例尺－7-2 繪製放大圖和縮小圖','第七單元：放大、縮小與比例尺－7-3 認識比例尺','第八單元：怎樣解題－8-1 間隔問題','第八單元：怎樣解題－8-2 數形規則','第八單元：怎樣解題－8-3 選擇與組合','第八單元：怎樣解題－8-4 和差問題'
  ],
  social: ['第三單元：迎向科技發展新挑戰－第一課：資訊科技如何改變生活帶來挑戰？','第三單元：迎向科技發展新挑戰－第二課：能源科技如何兼顧用電與環保？','第三單元：迎向科技發展新挑戰－第三課：生物科技為什麼需要規範管理？','第四單元：生活中的規範與運作－第一課：規範如何維持秩序並守護權益？','第四單元：生活中的規範與運作－第二課：民主社會是如何運作與維繫？','第五單元：四角辯論會'],
  science: ['第三單元：動物大解密－動物如何運動','第三單元：動物大解密－動物如何呼吸','第三單元：動物大解密－動物與我們生活有關','第四單元：電磁作用－指北針為何能辨認方位','第四單元：電磁作用－電磁鐵是什麼','第四單元：電磁作用－電磁作用對生活有什麼影響']
};
const errors = [];
let general = 0, bossTotal = 0, listening = 0, wrongReasons = 0;
const idSet = new Set();
const sourceStatus = new Set();
function fail(msg) { errors.push(msg); }
for (const [subject, titles] of Object.entries(expected)) {
  const dir = path.join(base, subject);
  const units = JSON.parse(fs.readFileSync(path.join(dir, 'units.json'), 'utf8'));
  if (units.length !== titles.length) fail(`${subject}: 單元數 ${units.length} != ${titles.length}`);
  const kpByUnit = new Map();
  for (let i=0;i<titles.length;i++) {
    const u=units[i];
    if (u?.title !== titles[i]) fail(`${subject} unit ${i+1}: 標題不符，實際「${u?.title}」，預期「${titles[i]}」`);
    kpByUnit.set(u.id, new Set((u.knowledgePoints||[]).map(x=>x.id)));
    const qs=JSON.parse(fs.readFileSync(path.join(root,'public',u.questionFile),'utf8'));
    if (qs.length!==20) fail(`${subject}/${u.id}: 一般題不是20題`);
    general+=qs.length;
    inspect(qs,subject,u.id,kpByUnit.get(u.id));
  }
  const boss=JSON.parse(fs.readFileSync(path.join(dir,'boss.json'),'utf8'));
  if (boss.length!==6) fail(`${subject}: Boss題不是6題`);
  bossTotal+=boss.length;
  for (const q of boss) {
    const kps=kpByUnit.get(q.unitId);
    if (!kps) fail(`${q.id}: Boss題 unitId 不存在`);
    inspect([q],subject,q.unitId,kps);
  }
}
function inspect(qs,subject,unitId,kps) {
  for (const q of qs) {
    if (idSet.has(q.id)) fail(`${q.id}: ID重複`); else idSet.add(q.id);
    if (q.subjectId!==subject) fail(`${q.id}: subjectId錯誤`);
    if (q.unitId!==unitId) fail(`${q.id}: unitId與題目檔不一致`);
    if (kps && !kps.has(q.knowledgePointId)) fail(`${q.id}: knowledgePointId未對應單元目錄`);
    const st=q.source?.reviewStatus; sourceStatus.add(st);
    if (st!=='Pending') fail(`${q.id}: 未逐頁核對的題目不應標成 ${st}`);
    if (q.type==='listening') { listening++; if (!q.audioText?.trim()) fail(`${q.id}: 聽力題缺少 audioText`); }
    if (['singleChoice','trueFalse','listening'].includes(q.type)) {
      const correct=q.answer?.correctOptionId;
      const optionIds=new Set((q.options||[]).map(o=>o.id));
      if (!optionIds.has(correct)) fail(`${q.id}: 正解ID不存在`);
      const wrong=[...optionIds].filter(x=>x!==correct);
      const reasons=q.explanation?.wrongOptionsReason||{};
      if (wrong.length!==Object.keys(reasons).length || wrong.some(x=>!reasons[x]?.trim())) fail(`${q.id}: 錯誤選項解析未逐項對應`);
      wrongReasons+=wrong.length;
    }
    if (!q.explanation?.similarQuestion?.options?.some(o=>o.id===q.explanation.similarQuestion.correctOptionId)) fail(`${q.id}: 相似確認題答案不在選項中`);
  }
}
const expectedTotal=42;
if (general!==840) fail(`一般題總數 ${general} != 840`);
if (bossTotal!==30) fail(`Boss題總數 ${bossTotal} != 30`);
if (idSet.size!==870) fail(`唯一題目ID數 ${idSet.size} != 870`);
if (sourceStatus.size!==1 || !sourceStatus.has('Pending')) fail(`來源狀態不一致：${[...sourceStatus].join(', ')}`);
// Known generic Chinese fallback explanations were replaced with option- and question-specific feedback.
const chineseFiles=[...Array.from({length:10},(_,i)=>path.join(base,'chinese/questions',`unit-${String(i+1).padStart(2,'0')}.json`)),path.join(base,'chinese/boss.json')];
let genericChinese=0;
for (const f of chineseFiles) for (const q of JSON.parse(fs.readFileSync(f,'utf8'))) for (const r of Object.values(q.explanation?.wrongOptionsReason||{})) if (r.includes('與題目所要求的閱讀線索或文本資訊不一致')) genericChinese++;
if (genericChinese) fail(`中文泛化錯誤選項解析仍有 ${genericChinese} 筆`);
console.log(JSON.stringify({units:expectedTotal,general,boss:bossTotal,total:idSet.size,listeningQuestions:listening,wrongOptionReasons:wrongReasons,sourceStatus:[...sourceStatus],genericChineseFallbacks:genericChinese,errors},null,2));
if(errors.length) process.exitCode=1;
else console.log('✅ 指定教材範圍、題數、知識點、聽力音訊欄位、答案及錯誤選項解析結構檢查通過。');
