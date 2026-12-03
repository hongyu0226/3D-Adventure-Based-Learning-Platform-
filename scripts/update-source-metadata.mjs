import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subjects = ['chinese','english','math','social','science'];
for (const subject of subjects) {
  const base = path.join(root,'public/data/subjects',subject);
  const units = JSON.parse(fs.readFileSync(path.join(base,'units.json'),'utf8'));
  for (const unit of units) {
    let textbookLesson = '';
    let version = '';
    if (subject === 'chinese') {
      textbookLesson = `南一（實際冊別／學年度待確認）・${unit.title}`;
      version = '南一版本待確認；部分公開教學站課次與指定篇目相符，另有舊年度公開資料呈現不同編次，故指定年度仍待確認';
    } else if (subject === 'english') {
      textbookLesson = `何嘉仁 Super Fun 第七冊・${unit.title}`;
      version = 'Super Fun 第七冊（依使用者指定；學年度／印次待確認）';
    } else if (subject === 'math') {
      const lower = unit.order <= 2;
      const edition = lower ? '翰林六下・第五單元基準量與比較量' : '翰林六上・第六至八單元（類翰林版公開教學資源）';
      textbookLesson = `${edition}・${unit.title}`;
      version = lower
        ? '翰林六下第五單元（官方教師手冊明列5-2兩量的和、5-3兩量的差；確切年版待確認）'
        : '翰林六上第六至八單元（均一平台類翰林版資源；實際翰林課本年版待確認）';
    } else if (subject === 'social') {
      textbookLesson = `翰林社會（課次與年版待確認）・${unit.title}`;
      version = '翰林社會版本待確認；公開115學年度架構的主題與單元編號和使用者目錄不完全一致';
    } else {
      textbookLesson = `康軒自然（年版待確認）・${unit.title}`;
      version = '康軒六上主題參照公開115學年度課程架構；學校實際使用年版與頁碼待確認';
    }
    unit.textbookLesson = textbookLesson;
    fs.writeFileSync(path.join(base,'units.json'),JSON.stringify(units,null,2)+'\n');
    const file = path.join(base,'questions',`unit-${String(unit.order).padStart(2,'0')}.json`);
    const qs = JSON.parse(fs.readFileSync(file,'utf8'));
    for (const q of qs) {
      q.source.unit = textbookLesson;
      q.source.version = version;
      q.source.reviewStatus = 'Pending';
    }
    fs.writeFileSync(file,JSON.stringify(qs,null,2)+'\n');
  }
}
console.log('Updated unit and question source metadata with explicit edition caveats.');
