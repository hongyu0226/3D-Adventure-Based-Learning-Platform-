/**
 * LEARNIVERSE 第七輪：知識點分類修正
 * 依題目實際考查內容修正自然科學第 3 單元的 knowledgePointId。
 * 題幹、選項、答案與解析均不變。
 */
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('public/data/subjects/science/questions/unit-03.json');
const questions = JSON.parse(fs.readFileSync(file, 'utf8'));
const mapping = {
  'SCIE-U03-Q001': 'scie-03-kp-02', // 動物提供食物資源
  'SCIE-U03-Q002': 'scie-03-kp-02', // 蜜蜂協助授粉
  'SCIE-U03-Q003': 'scie-03-kp-02', // 導盲犬協助人類
  'SCIE-U03-Q004': 'scie-03-kp-02', // 蠶絲與羊毛等生活資源
  'SCIE-U03-Q005': 'scie-03-kp-01', // 動物與人類生活關係
  'SCIE-U03-Q006': 'scie-03-kp-03', // 飼養前評估照護責任
  'SCIE-U03-Q007': 'scie-03-kp-03', // 寵物健康照護
  'SCIE-U03-Q008': 'scie-03-kp-04', // 尊重野生動物
  'SCIE-U03-Q009': 'scie-03-kp-04', // 不任意棄養或放生
  'SCIE-U03-Q010': 'scie-03-kp-03', // 兔子日常照護
  'SCIE-U03-Q011': 'scie-03-kp-03', // 經濟利用時的動物照護
  'SCIE-U03-Q012': 'scie-03-kp-04', // 參訪時尊重動物
  'SCIE-U03-Q013': 'scie-03-kp-02', // 動物產品來源與利用
  'SCIE-U03-Q014': 'scie-03-kp-02', // 搜救犬協助救援
  'SCIE-U03-Q015': 'scie-03-kp-03', // 寵物季節性照護
  'SCIE-U03-Q016': 'scie-03-kp-04', // 尊重海龜繁殖
  'SCIE-U03-Q017': 'scie-03-kp-02', // 牧羊犬工作協助
  'SCIE-U03-Q018': 'scie-03-kp-04', // 不購買來源不明野生動物
  'SCIE-U03-Q019': 'scie-03-kp-04', // 觀察活動兼顧動物安全
  'SCIE-U03-Q020': 'scie-03-kp-04', // 互相尊重的關係
};

if (questions.length !== Object.keys(mapping).length) {
  throw new Error(`題數不符：預期 ${Object.keys(mapping).length}，實際 ${questions.length}`);
}
for (const q of questions) {
  const next = mapping[q.id];
  if (!next) throw new Error(`未定義題目：${q.id}`);
  q.knowledgePointId = next;
}
fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(`已修正 ${questions.length} 題 knowledgePointId`);
