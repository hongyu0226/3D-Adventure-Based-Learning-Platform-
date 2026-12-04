import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function patch(subject,file,id,fn){const p=path.join(root,'public/data/subjects',subject,file);const a=JSON.parse(fs.readFileSync(p,'utf8'));const q=a.find(x=>x.id===id);if(!q)throw new Error(id);fn(q);fs.writeFileSync(p,JSON.stringify(a,null,2)+'\n','utf8');}
patch('english','questions/unit-01.json','ENGL-U01-Q005',q=>{
 q.explanation.wrongOptionsReason={
  A:'選項說 fly 有兩個音節，但 fly 只有一個音節；happy 才有兩個音節。',
  B:'fly 是一個音節，happy 是兩個音節，因此不能說兩個字都是一個音節。',
  C:'fly 只有一個音節，happy 有兩個音節，兩個字都不是三個音節。'
 };
});
patch('english','questions/unit-04.json','ENGL-U04-Q015',q=>{
 q.explanation.wrongOptionsReason={
  A:'bread 28 元加 milk 38 元共 66 元，超過 50 元預算 16 元，不能購買。',
  B:'milk 38 元加 apple 15 元共 53 元，超過 50 元預算 3 元，不能購買。',
  D:'三樣食物合計 28＋38＋15＝81 元，超過 50 元預算 31 元，不能全部購買。'
 };
});
patch('english','questions/unit-04.json','ENGL-U04-Q019',q=>{
 q.explanation.wrongOptionsReason={
  B:'正確總額是 28＋25＋15＝68 元，不是 58 元；68 元也超過 60 元預算，因此不能回答 Yes。',
  C:'正確總額是 68 元，不是 78 元；雖然結論「買不起」正確，但金額計算錯誤。',
  D:'正確總額是 68 元，不是 60 元；而且 68 元超過 60 元預算，不能回答 Yes。'
 };
});
patch('english','questions/unit-06.json','ENGL-U06-Q008',q=>{
 q.explanation.wrongOptionsReason={
  B:'「Please, no.」不是自然且完整的正面接受回答；題目問是否願意喝牛奶，應禮貌接受，例如 Yes, please。',
  C:'「No, I am not.」是在否定身分或狀態，不是回答是否要喝牛奶。',
  D:'「Yes, I do milk.」不是自然的飲品接受句型；接受時可說 Yes, please 或 Yes, I would。'
 };
});
patch('english','questions/unit-06.json','ENGL-U06-Q016',q=>{
 q.explanation.wrongOptionsReason={
  A:'這個順序先讓顧客點餐、再詢問姓名，最後忽略訂單，沒有先詢問需求，也沒有完成禮貌結尾。',
  B:'這個流程只問價格就離開，沒有先詢問早餐需求或讓顧客點餐，不是完整的點餐對話。',
  D:'這個流程先道別才詢問需求，順序顛倒；應先詢問、讓顧客點餐，最後再致謝。'
 };
});
patch('english','questions/unit-07.json','ENGL-U07-Q019',q=>{
 q.explanation.wrongOptionsReason={
  A:'表格列有雞蛋、牛奶、米飯、蔬菜、魚和蘋果，並不是只有糖果和汽水。',
  C:'表格中的牛奶是飲品，蘋果是水果，因此不能說沒有飲品或水果。',
  D:'晚餐欄列的是魚和蘋果，不是只列早餐食物。'
 };
});
console.log('Applied manual English distractor-explanation corrections.');
