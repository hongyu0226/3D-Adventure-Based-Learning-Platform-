import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base=path.join(root,'public/data/subjects/english/questions');
const fixes={
'ENGL-U01-Q007':{
 A:'「spue」不是表示間諜的拼字；本課單字是 spy，結尾是 y。',
 B:'「spie」把結尾寫成 ie，不是本課單字 spy 的正確拼法。',
 D:'「spoy」把字母組合寫成 oy，且不是「間諜」的正確單字；正確拼字是 spy。'},
'ENGL-U01-Q008':{
 A:'「jely」少了一個 l；果凍的正確拼字 jelly 中間有兩個 l。',
 B:'「jellye」在 jelly 後多加了 e；正確拼字以 y 結尾。',
 D:'「jeliy」把第二個 e 誤寫成 i；正確拼字是 j-e-l-l-y。'},
'ENGL-U01-Q015':{
 B:'字中 oi 在本課例字中發 /ɔɪ/，不是題目指定的字尾 /aɪ/。',
 C:'字尾 ow 在本課例字中常發 /aʊ/，不是字尾 y 的 /aɪ/。',
 D:'多音節字尾 y 常發 /i/，例如 happy；題目問的是單音節字尾 y 的 /aɪ/。'},
'ENGL-U01-Q016':{
 A:'不是所有字尾 y 都發 /aɪ/；多音節字如 happy 的 y 常發 /i/。',
 C:'字尾 y 並非不發音；例如 sky 發 /aɪ/，happy 常發 /i/。',
 D:'/ɔɪ/ 是 boy、toy 中 oy 的發音，不是所有字尾 y 的讀音。'},
'ENGL-U01-Q017':{
 A:'只讀第一個字母無法判斷字尾 y 的發音，還要看音節和字尾模式。',
 B:'字尾 y 並非靜音；sky、happy 的字尾 y 都有實際發音。',
 C:'不看字母直接猜意思，無法判斷字尾 y 的發音規則。'},
'ENGL-U01-Q019':{
 B:'字母相同不代表發音一定相同；kitty 是多音節字，y 常發 /i/，sky 的 y 發 /aɪ/。',
 C:'kitty 和 sky 的 y 都會發音，只是因音節與字母組合不同而有不同讀音。',
 D:'kitty 的字尾 y 常發 /i/，所以不能把所有字尾 y 都讀成 /aɪ/。'},
'ENGL-U01-Q020':{
 A:'首字母是否相同與字尾 y 的發音無直接關係，無法達成本課的辨音目標。',
 B:'單字字母數量不等於字尾 y 的發音；應依 /aɪ/ 與 /i/ 分類。',
 C:'是否含有母音不是本題分類標準；本課要比較的是字尾 y 的實際發音。'},
'ENGL-U02-Q002':{
 A:'cone 是「圓錐」或「錐形物」，不是「硬幣」；硬幣是 coin。',
 B:'corn 是「玉米」，不是「硬幣」；硬幣的拼字是 coin。',
 D:'keen 表示「敏銳的／熱衷的」，不是「硬幣」；正確單字是 coin。'},
'ENGL-U02-Q004':{
 A:'tie 是「領帶」或「繫」的意思，不是「玩具」；玩具是 toy。',
 B:'toi 不是本課「玩具」的正確英文拼字；正確單字是 toy。',
 D:'tow 是「拖曳」的意思，不是「玩具」；玩具是 toy。'},
'ENGL-U02-Q005':{
 B:'oi 與 oy 在本課例字中都可發 /ɔɪ/，不是兩種完全不同的長母音。',
 C:'/aʊ/ 是 house、cow 等字的發音，不是 oi／oy 的共同音。',
 D:'oi 和 oy 都會發出 /ɔɪ/，不是不發音。'},
'ENGL-U02-Q006':{
 A:'coin、noise、point 的 oi 都出現在字中，不是只在字尾。',
 B:'這些例字的 oi 並非出現在字首；例如 coin 的 oi 在 c 與 n 之間。',
 C:'oi 不一定位於第二音節；coin、noise、point 的 oi 都在字中。'},
'ENGL-U02-Q007':{
 A:'本課常見例字 boy、toy 的 oy 在字尾，不是在字首。',
 C:'本課例字中的 oy 通常在字尾，例如 boy、toy，不是只在字中。',
 D:'oy 在 boy、toy 等例字中位於字尾，不是字首。'},
'ENGL-U02-Q008':{
 B:'nouse 不是「噪音」的正確拼字；noise 的母音組合是 oi。',
 C:'noice 把 noise 的 s 誤寫成 c；「噪音」正確拼字是 noise。',
 D:'nose 是「鼻子」，不是「噪音」；噪音是 noise。'},
'ENGL-U02-Q009':{
 B:'all 是「全部」或「所有」，不是「油」；「油」是 oil。',
 C:'ail 是「生病」或「使苦惱」，不是「油」；正確拼字是 oil。',
 D:'owl 是「貓頭鷹」，不是「油」；「油」是 oil。'},
'ENGL-U02-Q010':{
 A:'coin 的意思是「硬幣」，不是 point 的「點、位置」。',
 B:'toy 的意思是「玩具」，不是 point 的「點、位置」。',
 C:'boy 的意思是「男孩」，不是 point 的「點、位置」。'},
'ENGL-U02-Q012':{
 A:'tow 的 ow 發音與 toy 的 oy 不同；toy 的字尾 oy 發 /ɔɪ/。',
 C:'too 的 oo 發 /uː/，不是題目要求的 /ɔɪ/。',
 D:'tie 的字尾 ie 發 /aɪ/，不是 toy 的 /ɔɪ/。'},
'ENGL-U02-Q014':{
 A:'noise 是「噪音」、point 是「點／位置」，不是「油」和「玩具」。',
 B:'Joy 表示「快樂」，coin 才是「硬幣」；兩個字義在選項中被對調。',
 C:'boy 是「男孩」、oil 是「油」，不是「噪音」和「男孩」。'},
'ENGL-U02-Q016':{
 B:'boy、toy 含 oy；coin、oil 含 oi，選項把兩組字母組合完全對調。',
 C:'boy 和 toy 的拼字含 oy，不是 oi；不能把四個字都分到 oi 組。',
 D:'coin 的 oi 正確，但 toy 含 oy、oil 含 oi、boy 含 oy；選項把 toy 和 oil 分錯。'},
'ENGL-U02-Q017':{
 A:'oil 是「油」、point 是「點／位置」，無法表達「男孩玩玩具」。',
 C:'coin 是「硬幣」、noise 是「噪音」，不是句子所需的「男孩」和「玩具」。',
 D:'toy；boy 把人物和物品顛倒，句子會變成「玩具正在玩男孩」。'},
'ENGL-U02-Q018':{
 B:'ou 在 house 等例字中發 /aʊ/，不是 /ɔɪ/；/ɔɪ/ 常用 oi 或 oy 表示。',
 C:'/ɔɪ/ 和 /aɪ/ 是不同的母音組合，不能把 coin、boy 的 /ɔɪ/ 當成 /aɪ/。',
 D:'單字長短不能決定 /ɔɪ/ 的拼法；要觀察 oi 在字中或 oy 在字尾。'},
'ENGL-U03-Q002':{
 B:'muse 是「沉思」或「繆思」相關字，不是「老鼠」；老鼠是 mouse。',
 C:'moss 是「苔蘚」，不是「老鼠」；正確單字是 mouse。',
 D:'moose 是「麋鹿」，不是「老鼠」；老鼠是 mouse。'},
'ENGL-U03-Q003':{
 A:'clue 是「線索」，不是「雲」；雲的英文是 cloud。',
 C:'clown 是「小丑」，不是「雲」；正確單字是 cloud。',
 D:'close 是「關閉／接近」，不是「雲」；雲是 cloud。'},
'ENGL-U03-Q005':{
 A:'broom 是「掃帚」，不是「棕色」；棕色是 brown。',
 B:'brawn 指體力或肌肉力量，不是「棕色」；正確單字是 brown。',
 C:'brain 是「大腦」，不是「棕色」；棕色是 brown。'},
'ENGL-U03-Q006':{
 B:'all 表示「全部」，不是「貓頭鷹」；貓頭鷹是 owl。',
 C:'old 表示「年老的」，不是「貓頭鷹」；正確單字是 owl。',
 D:'oil 是「油」，不是「貓頭鷹」；貓頭鷹是 owl。'},
'ENGL-U03-Q008':{
 A:'oi 在 coin 等例字中發 /ɔɪ/，不是 house、cloud 的 /aʊ/。',
 C:'oy 在 boy、toy 等例字中發 /ɔɪ/，不是 /aʊ/。',
 D:'ea 不是 house、cloud 中 /aʊ/ 的拼法；本題兩個字都使用 ou。'},
'ENGL-U03-Q009':{
 A:'oi 在 coin、noise 等字中發 /ɔɪ/，不是 cow、down 的 /aʊ/。',
 B:'oy 在 boy、toy 等字中發 /ɔɪ/，不是 cow、down 的 /aʊ/。',
 D:'cow、down 的目標字母組合是 ow；本題不是選 ou。'},
'ENGL-U03-Q010':{
 A:'to sleep 是「睡覺」，不是 shout 的「大聲喊叫」。',
 B:'to whisper softly 是「輕聲耳語」，與 shout 的「大聲喊叫」意思相反。',
 D:'to move downward 是「向下移動」，不是 shout 的意思。'},
'ENGL-U03-Q011':{
 A:'toward the sky 是「朝天空方向」，與 down 的「向下」方向相反。',
 B:'very quickly 是「非常快速地」，不是 down 的方向意思。',
 C:'inside a house 是「在屋內」，不是 down 的意思。'},
'ENGL-U03-Q012':{
 A:'shoutt 多了一個 t；正確拼字是 shout。',
 C:'shoat 把 ou 誤寫成 oa；「喊叫」的正確拼字是 shout。',
 D:'showt 把 ou 的字母順序／組合寫錯；正確拼字是 shout。'},
'ENGL-U03-Q013':{
 A:'key 的 ey 發 /iː/，不含 ow，也不是 /aʊ/。',
 B:'cue 的 ue 發 /uː/，不含 ow，也不是 /aʊ/。',
 D:'coin 的 oi 發 /ɔɪ/，不是 ow 的 /aʊ/。'},
'ENGL-U03-Q018':{
 A:'只看單字字數無法判斷 /aʊ/；必須確認完整字母組合及其發音。',
 C:'只看首字母也無法判斷 /aʊ/，因為發音線索在完整字母組合。',
 D:'不是任何字母 o 都發 /aʊ/；要看 ou／ow 等完整組合及例字。'},
'ENGL-U04-Q008':{
 A:'Where 詢問地點，不是價格；詢問單數熱狗價格要用 How much is the hot dog?。',
 B:'How old 詢問年齡或物品年限，不是價格；價格應用 How much。',
 D:'How many 詢問數量，而且 hot dog 是單數時應使用 is；題目要問價格應用 How much is。'},
'ENGL-U04-Q010':{
 A:'thirty eggs 是「三十顆蛋」，不是金額；NT$30 應說 thirty dollars。',
 B:'three dollars 是 3 元，不是 30 元；thirty 才是 30。',
 D:'thirteen dollars 是 13 元，不是 30 元；thirty dollars 才是 30 元。'},
'ENGL-U04-Q012':{
 A:'蘋果 20 元，香蕉 15 元；20 元較貴，因此蘋果不是較便宜的水果。',
 C:'15 元不等於 20 元，兩種水果價格不同，香蕉較便宜。',
 D:'題目已提供香蕉 15 元與蘋果 20 元，資訊足夠比較，不是資料不足。'},
'ENGL-U04-Q014':{
 B:'milk 是 25 元，低於 rice 的 30 元，因此不是最貴的品項。',
 C:'三項價格分別是 30、12、25 元，並不相同。',
 D:'egg 是 12 元，是三項中最低價，不是最貴。'},
'ENGL-U04-Q016':{
 A:'糖果包 30 元，低於水果杯 35 元，因此不是較貴的品項。',
 C:'35 元與 30 元不同，水果杯比糖果包貴 5 元。',
 D:'題目已列出水果杯 35 元與糖果包 30 元，價格資訊完整。'},
'ENGL-U05-Q003':{
 A:'How much 通常詢問不可直接逐一計數的量或價格；詢問蛋的顆數要用 How many。',
 B:'How long 詢問時間長度或物品長度，不是詢問蛋的數量。',
 C:'How old 詢問年齡，不是詢問蛋的數量。'},
'ENGL-U05-Q005':{
 A:'I am six eggs 把「我是六顆蛋」當成回答，句型錯誤；應說 I need six eggs。',
 C:'六顆蛋是複數，egg 必須改成 eggs。',
 D:'I has 的主詞動詞搭配錯誤；而題目問需要幾顆蛋，應用 I need six eggs。'},
'ENGL-U05-Q006':{
 A:'egges 不是 egg 的正確複數拼法；一顆蛋應寫 one egg。',
 C:'eggies 不是本題所需的 egg 拼字；單數應寫 egg。',
 D:'one 後面接單數名詞，應寫 one egg，不是 one eggs。'},
'ENGL-U05-Q007':{
 A:'egges 多加了不正確的字母 e；egg 的複數只需加 s，成為 eggs。',
 B:'egg 是單數，題目問十二顆蛋，應使用複數 eggs。',
 C:'egg’s 是所有格形式，不是一般複數；複數應寫 eggs。'},
'ENGL-U05-Q009':{
 A:'water 是不可直接逐一計數的液體名詞，不能作為 How many 後的可數複數名詞。',
 B:'rice 通常作不可數名詞，不符合 How many 後接可數複數名詞的規則。',
 D:'milk 是不可數名詞，詢問其量通常用 How much milk。'},
'ENGL-U05-Q011':{
 A:'eighteen 是 18，不是題目所需的 8。',
 C:'eighty 是 80，不是題目所需的 8。',
 D:'eighth 是「第八」，表示序數，不是數量 eight。'},
'ENGL-U05-Q012':{
 A:'I am ten egg 的 be 動詞和名詞形式都不符合「我需要十顆蛋」；應說 I need ten eggs。',
 B:'much 用於不可數名詞，eggs 是可數複數，應使用 many 或直接說 I need ten eggs。',
 C:'milk 是牛奶，不是題目要的十顆蛋；回答應說 I need ten eggs, please。'},
'ENGL-U05-Q014':{
 A:'主詞 you 搭配助動詞 do，need 不需改成 needs；錯誤在 egg 應改成 eggs。',
 B:'疑問句 How many ... do you need? 需要助動詞 do，不能刪除。',
 C:'many 用來詢問可數複數名詞的數量；egg 應改為 eggs，而不是把 many 改成 much。'},
'ENGL-U05-Q015':{
 B:'egg 應使用複數 eggs；milk 作為不可數名詞時不加 s。',
 C:'eggs 是可數複數，不能搭配 much；milk 也不應寫成 one milk，應說 one cup of milk。',
 D:'water 是不可數名詞，不能直接說 two water；題目食譜需要的是 two eggs 和 one cup of milk。'},
'ENGL-U05-Q019':{
 A:'much 不用來修飾可數單數 egg 的顆數；六顆應說 six eggs。',
 C:'主詞 I 搭配 need，不是 needs；正確句子是 I need six eggs。',
 D:'egges 是錯誤複數拼法；egg 加 s 形成 eggs。'},
'ENGL-U06-Q002':{
 A:'notebook 是筆記本，不是早餐食物。',
 C:'umbrella 是雨傘，不是早餐食物。',
 D:'motorcycle 是機車，不是早餐食物。'},
'ENGL-U06-Q003':{
 A:'cheese 是起司，不是果汁；果汁是 juice。',
 B:'chicken 是雞肉／雞，不是果汁；果汁是 juice。',
 D:'rice 是米飯，不是果汁；果汁是 juice。'},
'ENGL-U06-Q004':{
 B:'bread 是麵包，屬於食物，不是飲料。',
 C:'egg 是蛋，屬於食物，不是飲料。',
 D:'apple 是水果，不是飲料；milk 才是飲品。'},
'ENGL-U06-Q013':{
 B:'milk 是不可數名詞，不能用 a milk 表示一顆蛋；one egg 應用 an egg。',
 C:'eggs 是複數名詞，不能搭配單數冠詞 a；one egg 應用 an egg。',
 D:'breads 在此不是單一可數物品的正確說法，且 an 後面要接母音音素開頭的單數名詞；正確是 an egg。'},
'ENGL-U07-Q005':{
 A:'cake 是食物、cheese 是乳製品，這組沒有飲料。',
 B:'rice 是穀類、fish 是魚類食物，這組沒有水果或飲料。',
 C:'bread 是食物、egg 是蛋類，這組沒有水果或飲料。'},
'ENGL-U07-Q014':{
 B:'toast 25 元加 eggs 20 元共 45 元，不是 40 元。',
 C:'三項合計 25＋20＋15＝60 元，不是 40 元。',
 D:'eggs 20 元加 milk 15 元共 35 元，不是 40 元。'},
'ENGL-U07-Q018':{
 A:'How many breakfast are you? 的問句結構與語意都錯誤；早餐偏好應問 What would you like for breakfast?。',
 B:'What you like 缺少助動詞 do／would，且 I likes 主詞與動詞不一致；應使用 What would you like? 和 I’d like...。',
 C:'How much eggs 把可數複數 eggs 誤用 much；Yes, I do 也沒有回答要吃什麼，應使用 How many eggs 或 What would you like。'}
};
let updated=0;
for(const [id,reasons] of Object.entries(fixes)){
 let found=false;
 for(const f of fs.readdirSync(base).filter(x=>x.endsWith('.json'))){
  const p=path.join(base,f);const qs=JSON.parse(fs.readFileSync(p,'utf8'));const q=qs.find(x=>x.id===id);if(!q)continue;
  q.explanation.wrongOptionsReason=reasons;fs.writeFileSync(p,JSON.stringify(qs,null,2)+'\n','utf8');found=true;updated++;break;
 }
 if(!found)throw new Error(`Question not found: ${id}`);
}
console.log(`Refined ${updated} English questions with option-specific explanations.`);
