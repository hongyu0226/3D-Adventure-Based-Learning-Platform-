import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public/data/subjects/english');

const wordFacts = {
  sky:{sound:'/aɪ/',syllables:1,meaning:'天空'}, shy:{sound:'/aɪ/',syllables:1,meaning:'害羞的'}, cry:{sound:'/aɪ/',syllables:1,meaning:'哭'}, fly:{sound:'/aɪ/',syllables:1,meaning:'飛；蒼蠅'}, spy:{sound:'/aɪ/',syllables:1,meaning:'間諜'}, try:{sound:'/aɪ/',syllables:1,meaning:'嘗試'},
  baby:{sound:'/i/',syllables:2,meaning:'嬰兒'}, happy:{sound:'/i/',syllables:2,meaning:'快樂的'}, jelly:{sound:'/i/',syllables:2,meaning:'果凍'}, kitty:{sound:'/i/',syllables:2,meaning:'小貓'}, funny:{sound:'/i/',syllables:2,meaning:'有趣的'}, sunny:{sound:'/i/',syllables:2,meaning:'晴朗的'},
  coin:{sound:'/ɔɪ/',syllables:1,pattern:'oi',meaning:'硬幣'}, noise:{sound:'/ɔɪ/',syllables:1,pattern:'oi',meaning:'噪音'}, point:{sound:'/ɔɪ/',syllables:1,pattern:'oi',meaning:'點；位置'}, oil:{sound:'/ɔɪ/',syllables:1,pattern:'oi',meaning:'油'}, boil:{sound:'/ɔɪ/',syllables:1,pattern:'oi',meaning:'煮沸'}, boy:{sound:'/ɔɪ/',syllables:1,pattern:'oy',meaning:'男孩'}, toy:{sound:'/ɔɪ/',syllables:1,pattern:'oy',meaning:'玩具'}, joy:{sound:'/ɔɪ/',syllables:1,pattern:'oy',meaning:'快樂'},
  house:{sound:'/aʊ/',syllables:1,pattern:'ou',meaning:'房子'}, mouse:{sound:'/aʊ/',syllables:1,pattern:'ou',meaning:'老鼠'}, cloud:{sound:'/aʊ/',syllables:1,pattern:'ou',meaning:'雲'}, shout:{sound:'/aʊ/',syllables:1,pattern:'ou',meaning:'大聲喊叫'}, cow:{sound:'/aʊ/',syllables:1,pattern:'ow',meaning:'乳牛'}, brown:{sound:'/aʊ/',syllables:1,pattern:'ow',meaning:'棕色'}, owl:{sound:'/aʊ/',syllables:1,pattern:'ow',meaning:'貓頭鷹'}, down:{sound:'/aʊ/',syllables:1,pattern:'ow',meaning:'向下'}, town:{sound:'/aʊ/',syllables:1,pattern:'ow',meaning:'城鎮'},
  apple:{meaning:'蘋果'}, apples:{meaning:'蘋果（複數）'}, bread:{meaning:'麵包'}, milk:{meaning:'牛奶'}, fish:{meaning:'魚'}, vegetables:{meaning:'蔬菜'}, vegetable:{meaning:'蔬菜'}, dessert:{meaning:'甜點'}, juice:{meaning:'果汁'}, rice:{meaning:'米飯'}, cake:{meaning:'蛋糕'}, yogurt:{meaning:'優格'}, meat:{meaning:'肉類'}, orange:{meaning:'柳橙'}, toast:{meaning:'吐司'}, breakfast:{meaning:'早餐'}, dinner:{meaning:'晚餐'}, lunch:{meaning:'午餐'}, egg:{meaning:'蛋（單數）'}, eggs:{meaning:'蛋（複數）'}, hotdog:{meaning:'熱狗'}, cookies:{meaning:'餅乾（複數）'}, cookie:{meaning:'餅乾（單數）'}, sandwich:{meaning:'三明治'}, sandwiches:{meaning:'三明治（複數）'}, water:{meaning:'水'}, tea:{meaning:'茶'}, coffee:{meaning:'咖啡'}, pancakes:{meaning:'鬆餅'}, cereal:{meaning:'穀片'},
};
const phonemes = ['/aɪ/','/ɔɪ/','/aʊ/','/i/','/iː/','/oʊ/','/eɪ/','/uː/'];
const clean = s => String(s ?? '').replace(/[“”‘’「」『』]/g,'').trim();
const lower = s => clean(s).toLowerCase();
const wordsIn = s => (lower(s).match(/[a-z]+/g) ?? []);
function correctText(q) { return q.options.find(o=>o.id===q.answer?.correctOptionId)?.text ?? ''; }
function extractTargetWord(stem) {
  const patterns = [/單字\s+([a-z]+)/i, /字\s+([a-z]+)/i, /word\s+([a-z]+)/i, /單字「([a-z]+)」/i, /字尾\s*y.*?如\s*([a-z]+)/i];
  for (const re of patterns) { const m=stem.match(re); if(m) return m[1].toLowerCase(); }
  return null;
}
function phonicsReason(q, option, correct) {
  const stem=q.question;
  const target=extractTargetWord(stem);
  const text=clean(option.text);
  const sound=phonemes.find(p=>text.includes(p));
  if (target && wordFacts[target]?.sound && sound) {
    return `單字 ${target} 的字尾／目標字母組合發 ${wordFacts[target].sound}；選項 ${text} 所列的 ${sound} 與實際發音不同。`;
  }
  const ws=wordsIn(text).filter(w=>wordFacts[w]?.sound);
  const syllableWords=ws.filter(w=>Number.isFinite(wordFacts[w]?.syllables));
  if (/音節/.test(stem) && syllableWords.length) {
    const details=syllableWords.map(w=>`${w} 有 ${wordFacts[w].syllables} 個音節`).join('；');
    return `選項列出的單字音節數是：${details}；依題目比較的單字音節數，不能把單音節與雙音節顛倒。`;
  }
  if (ws.length && (/字尾 y|oy|oi|ou|ow|發音|音/.test(stem))) {
    const details=ws.map(w=>`${w} 的目標發音為 ${wordFacts[w].sound}${wordFacts[w].pattern?`（${wordFacts[w].pattern}）`:''}`).join('；');
    const required=phonemes.find(p=>stem.includes(p));
    return `選項中的單字發音為：${details}。${required?`題目要求的是 ${required}，因此這組不符合。`: `請依每個字的實際字母組合與發音逐一判斷，不能只看字母相似。`}`;
  }
  if (sound) {
    const expected=phonemes.find(p=>correct.includes(p));
    return `選項 ${text} 把目標音標成 ${sound}；依題目例字，應辨認的發音是 ${expected ?? correct}，兩者不同。`;
  }
  return null;
}
function vocabReason(q, option, correct) {
  const stem=q.question;
  const text=clean(option.text);
  const words=wordsIn(text).map(w=>wordFacts[w]?.meaning?`${w} 是「${wordFacts[w].meaning}」`:null).filter(Boolean);
  const targetMatch=stem.match(/[「「]([^」」]+)[」」]/);
  if (/means|表示|意思/.test(stem) && words.length) {
    return `選項 ${text} 的字義是${words.join('、')}，不是題目所問的「${targetMatch?.[1] ?? '目標詞義'}」；應選能對應該中文意思的單字。`;
  }
  return null;
}
function priceReason(q, option, correct) {
  const text=clean(option.text);
  const amounts=[...text.matchAll(/(?:NT\$|\$)\s*(\d+(?:\.\d+)?)/gi)].map(m=>Number(m[1]));
  const expected=[...String(correct).matchAll(/(?:NT\$|\$)\s*(\d+(?:\.\d+)?)/gi)].map(m=>Number(m[1]));
  if (amounts.length && expected.length) {
    return `選項 ${text} 的金額是 ${amounts.join('、')} 元；題目正確計算結果為 ${expected.join('、')} 元，因此金額不符。請依題目重新加總、比較或找零。`;
  }
  const expectedNumber=String(correct).match(/(\d+(?:\.\d+)?)/)?.[1];
  const optionNumber=text.match(/(\d+(?:\.\d+)?)/)?.[1];
  if (expectedNumber && optionNumber && /價格|多少錢|cost|price|how much|元|NT\$/i.test(q.question)) {
    return `選項中的數字 ${optionNumber} 與題目計算後應得到的 ${expectedNumber} 不同；請依題目給的價格重新計算，並確認是總價、單價或找零。`;
  }
  return null;
}
function grammarReason(q, option, correct) {
  const stem=lower(q.question), text=clean(option.text), c=clean(correct);
  if (/how many|how much/.test(stem) || /how many|how much/i.test(text)) {
    const hasMany=/how many/i.test(text), hasMuch=/how much/i.test(text);
    const noun=wordsIn(text).slice(2,5).join(' ');
    if (hasMany && /milk|water|juice|rice|bread|money/i.test(text)) return `選項「${text}」用 How many 詢問不可直接逐一計數的物質名詞；這類名詞通常用 How much。`;
    if (hasMuch && /eggs|apples|cookies|sandwiches/i.test(text)) return `選項「${text}」用 How much 詢問可數複數名詞；詢問數量應用 How many，詢問價格才用 How much。`;
    if (/is the eggs|is the cookies|is the apples/i.test(text)) return `選項「${text}」把複數名詞搭配單數 be 動詞；複數名詞應使用 are。`;
    if (/are the hot dog|are one egg/i.test(text)) return `選項「${text}」把單數名詞搭配複數 be 動詞；單數名詞應使用 is。`;
    if (/egg do you need|apple do you need/i.test(text)) return `選項「${text}」在 How many 後使用單數可數名詞；數量大於一時應使用複數形式，例如 eggs 或 apples。`;
  }
  if (/plural form|複數形式/.test(stem)) {
    const base=wordsIn(stem).at(-1) ?? '';
    return `題目問的是 ${base} 的複數形式；選項「${text}」沒有依名詞複數拼字規則變化，應使用「${c}」。`;
  }
  if (/contraction/.test(stem)) return `選項「${text}」不是 I would like 的縮寫；I would 的縮寫是 I’d，因此完整句型應為「${c}」。`;
  if (/polite|禮貌/.test(stem)) {
    if (/no, thank you/i.test(text) && /positive|接受|yes/i.test(stem)) return 'No, thank you 表示婉拒，不是正面接受；接受時可說 Yes, please。';
    if (/yes, please/i.test(text) && /do not want|不想|拒絕/i.test(stem)) return 'Yes, please 表示接受；題目情境是不想要該物品，應使用 No, thank you。';
    return `選項「${text}」沒有依對話中的請求或拒絕情境作出合宜的禮貌回應；應使用符合情境的 would like／Yes, please／No, thank you 句型。`;
  }
  if (/what would you like|would you like/.test(stem)) {
    return `選項「${text}」沒有直接回答想吃／喝的項目，或沒有使用符合情境的 would like 回應；正確回應應清楚說出想要的食物或飲料。`;
  }
  return null;
}
function contextReason(q, option, correct) {
  const stem=lower(q.question), text=clean(option.text), c=clean(correct);
  if (/animal-friendly|cage-free|動物友善/.test(stem+' '+text)) {
    if (/tiny dark cages|never giving|soda and candy|不顧|傷害/i.test(text)) return `選項「${text}」沒有提供動物適當的生活空間、飲水或照護，與友善飼養的重點相反。`;
    return `選項「${text}」未同時考慮動物的生活需求與照護；友善飼養應提供適當空間、環境和照顧。`;
  }
  if (/healthier|healthy|健康/.test(stem)) {
    if (/soda|candy|large bag|only candy|skip breakfast/i.test(text)) return `選項「${text}」以高糖飲料／糖果取代較均衡的食物，不能作為較健康的日常選擇。`;
    return `選項「${text}」沒有提供多樣且適當的食物；健康飲食應注意食物種類與均衡。`;
  }
  if (/drink water|hydrated|水分/.test(stem)) return `選項「${text}」把喝水的作用說成取代正餐、固體食物或保證不疲倦；水的主要作用是補充身體水分。`;
  if (/countable|可數/.test(stem)) {
    const w=wordsIn(text)[0] ?? text;
    const countable=['egg','apple','cookie','sandwich','banana','orange','box'].includes(w.replace(/s$/,''));
    return `選項「${text}」${countable?'是可逐一計數的名詞':'不是本題要找的可數單位名詞'}；本題正確答案「${c}」可直接以 one、two、three 等數字計數。`;
  }
  if (/breakfast|lunch|dinner/.test(stem) && /Which word means|哪個字|哪個單字/.test(q.question)) {
    const w=wordsIn(text)[0] ?? text;
    const meaning=wordFacts[w]?.meaning;
    if (meaning) return `選項「${text}」的意思是「${meaning}」，不是題目要求的餐別／食物名稱。`;
  }
  if (/grain food/.test(stem) && !/bread|rice|cereal/i.test(text)) return `選項「${text}」不屬於本題所問的穀類食物；穀類例子包括 bread、rice 等。`;
  if (/total|together|in all|left|change|剩下|合計|總共/.test(stem)) return `選項「${text}」沒有符合題目要求的加總或找零結果；請把題目列出的金額依要求相加或用付款金額減去消費金額。正確結果為「${c}」。`;
  if (/sentence|question|句子|問句|對話|reply|response/.test(stem)) return `選項「${text}」的句型／回答與題目情境不一致；應依單複數、疑問詞及對話前後文選擇「${c}」這種表達。`;
  return null;
}
function specialReason(q, option, correct) {
  const id=q.id, t=clean(option.text), c=clean(correct);
  const has=(...xs)=>xs.some(x=>t.toLowerCase().includes(x.toLowerCase()));
  if (id==='ENGL-U01-Q005') {
    if (t.includes('一個音節')) return 'fly 是單音節，但 happy 有兩個音節（hap-py）；把兩個字都判成一個音節，漏掉 happy 的第二個音節。';
    if (t.includes('三個音節')) return 'fly 只有一個音節、happy 有兩個音節，兩個字都不是三音節；不能把字母數量當成音節數。';
  }
  if (id==='ENGL-U01-Q007') {
    if (t==='spue') return 'spue 不是表示「間諜」的標準單字，而且結尾是 ue，不符合題目指定的字尾 y。';
    if (t==='spie') return 'spie 把 spy 的字母 y 改成 ie；這個拼法不是本題表示「間諜」的單字。';
    if (t==='spoy') return 'spoy 多了字母 o，形成 oy 組合；本題正確拼字是 spy，只有 s-p-y 三個字母。';
  }
  if (id==='ENGL-U01-Q008') {
    if (t==='jely') return 'jely 少了一個 l；jelly 的字母 l 要連寫兩次，拼字是 j-e-l-l-y。';
    if (t==='jellye') return 'jellye 在正確拼字 jelly 後多加了 e；這個字以 y 結尾，不再加 e。';
    if (t==='jeliy') return 'jeliy 把 jelly 中的第二個 l 誤寫成 i；正確字母順序是 j-e-l-l-y。';
  }
  if (id==='ENGL-U01-Q015') {
    if (has('oi')) return 'oi 是字中常見的 /ɔɪ/ 拼字組合，不是字尾 y 發 /aɪ/ 的分類。';
    if (has('ow')) return '字尾 ow 常見 /aʊ/ 音（如 cow），不是本題要找的字尾 y /aɪ/ 類型。';
    if (has('多音節')) return '本題指定字尾 y 發 /aɪ/，課堂例字主要是單音節字（如 sky、fly）；多音節字尾 y 常讀 /i/。';
  }
  if (id==='ENGL-U01-Q016' && has('不發音')) return '字尾 y 通常是母音字母的一部分，會發出 /i/ 或 /aɪ/ 等音，不是完全不發音。';
  if (id==='ENGL-U01-Q017') {
    if (has('第一個字母')) return '只讀第一個字母無法判斷字尾 y 的音；還要看整個單字的音節數和結尾模式。';
    if (has('靜音')) return '把 y 一律當成靜音會漏掉它在 sky、happy 等字中的母音功能；應先辨認音節再判斷。';
    if (has('猜意思')) return '猜詞義不能取代發音分析；本題要判斷讀音，必須觀察字母組合並對照已學例字。';
  }
  if (id==='ENGL-U01-Q019') {
    if (has('字母相同')) return '相同字母不保證發音相同；kitty 是多音節字，字尾 y 常讀 /i/，sky 是單音節字，y 常讀 /aɪ/。';
    if (has('不發音')) return 'kitty 和 sky 的字尾 y 都會發音；差別在音節與單字模式，不能把 y 當成靜音。';
  }
  if (id==='ENGL-U01-Q020') {
    if (has('首字母')) return '首字母分組看不出字尾 y 的讀音差異；活動應依 /aɪ/ 與 /i/ 的實際發音分類。';
    if (has('字母數量')) return '單字長短不等於字尾 y 的發音；例如 fly 與 happy 的字母數量不同，應分類的是 y 的音。';
    if (has('母音')) return '只看單字是否含母音沒有辨別力，英文單字大多含母音；本課要比較的是字尾 y 發 /aɪ/ 或 /i/。';
  }
  if (id==='ENGL-U02-Q002') {
    if (t==='cone') return 'cone 是「圓錐／甜筒」，不是硬幣；coin 才表示「硬幣」，注意中間是 oi。';
    if (t==='corn') return 'corn 是「玉米」，不是硬幣；coin 的結尾是 n 前的 oi，而 corn 使用 or。';
    if (t==='keen') return 'keen 是「敏銳的／熱衷的」形容詞，不是硬幣；coin 是名詞，意思是硬幣。';
  }
  if (id==='ENGL-U02-Q004') {
    if (t==='tie') return 'tie 是「領帶／繫上」，不是玩具；toy 才是玩具，結尾要用 y。';
    if (t==='toi') return 'toi 不是本題的標準拼字；表示玩具的 toy 以 oy 結尾。';
    if (t==='tow') return 'tow 是「拖曳」，不是玩具；toy 的字尾是 oy，發 /ɔɪ/。';
  }
  if (id==='ENGL-U02-Q005') {
    if (has('不同')) return 'oi 和 oy 在本課例字中都表示 /ɔɪ/，差別主要是常出現的位置，不是兩種不同長母音。';
    if (has('靜音')) return 'oi、oy 都是發音的母音組合，會發出 /ɔɪ/，不是不發音的字母。';
  }
  if (id==='ENGL-U02-Q006') {
    if (has('字尾')) return '題目列出的 coin、noise、point 都把 oi 放在字中；不能把 oi 說成只會出現在字尾。';
    if (has('字首')) return 'coin、noise、point 的 oi 都不是字首，而是在單字中間；因此「只會在字首」不符合例字。';
    if (has('第二個音節')) return 'oi 的位置是字中，不是固定在第二個音節；單字音節數不同，字母組合位置也不應一概而論。';
  }
  if (id==='ENGL-U02-Q007') {
    if (has('一定在單字開頭')) return 'oy 在本課常見例字 boy、toy、joy 都位於字尾；把「通常位置」判成開頭，正好把字母組合的位置顛倒了。';
    if (has('只會在字首')) return 'boy、toy、joy 的 oy 都接近單字末端；「只會在字首」不但位置相反，也忽略了本課例字的共同拼字規則。';
    if (has('字中')) return 'boy、toy、joy 的 oy 位於字尾；不能把本課例字的字尾組合說成只在字中。';
  }
  if (id==='ENGL-U02-Q008') {
    if (t==='nouse') return 'nouse 把 noise 中的 oi 誤換成 ou；本課噪音一字拼作 n-o-i-s-e。';
    if (t==='noice') return 'noice 把 noise 的 s 誤換成 c；正確拼字是 n-o-i-s-e。';
    if (t==='nose') return 'nose 是「鼻子」，不是「噪音」；noise 多了 i，且中間的 oi 發 /ɔɪ/。';
  }
  if (id==='ENGL-U02-Q009') {
    if (t==='all') return 'all 表示「全部」，不是油；oil 的拼字含有 oi，且 l 前有 i。';
    if (t==='ail') return 'ail 是「生病／使苦惱」的動詞，不是油；表示油的單字是 oil。';
  }
  if (id==='ENGL-U02-Q010') {
    if (t==='硬幣') return '「硬幣」對應 coin，不是 point；point 常表示一個點、位置或觀點。';
    if (t==='玩具') return '「玩具」對應 toy；point 的意思是點或位置，不能因為都以 oy 音附近字母結尾而混淆。';
    if (t==='男孩') return '「男孩」對應 boy；point 常表示點或位置，兩者字義不同。';
  }
  if (id==='ENGL-U02-Q012') {
    if (t==='tow') return 'tow 的母音組合 ow 通常讀 /oʊ/，意思是拖曳；toy 的 oy 才發本題目標 /ɔɪ/。';
    if (t==='too') return 'too 的 oo 發 /uː/，不是 /ɔɪ/；toy 的 oy 才符合題目聲音。';
    if (t==='tie') return 'tie 的 ie 發 /aɪ/，意思是領帶或繫上；它不是字尾 oy 的 /ɔɪ/ 音。';
  }
  if (id==='ENGL-U02-Q014') {
    if (has('noise')) return 'noise 是「噪音」，不是油；oil 才是「油」，point 是「點／位置」，toy 是「玩具」。';
    if (has('Joy')) return 'Joy 是人名或「喜悅」，不是硬幣；coin 才是硬幣，兩個詞的字義不可對調。';
    if (has('boy－噪音')) return 'boy 是「男孩」，不是噪音；noise 才是噪音，而 oil 是油，不是男孩。';
  }
  if (id==='ENGL-U02-Q016' && has('四個字')) return 'coin、oil 含 oi；boy、toy 含 oy。把四個字都歸到 oi，會把兩種不同拼字組合混在一起。';
  if (id==='ENGL-U02-Q017') {
    if (has('oil')) return 'oil 是「油」，不能當作句子的主詞「男孩」；point 是點／位置，也不能表示玩具。';
    if (has('coin')) return 'coin 是「硬幣」，noise 是「噪音」，都不能組成「男孩玩玩具」的語意。';
    if (t==='toy；boy') return '這組把兩個名詞順序顛倒；句子主詞應是 boy（男孩），受詞才是 toy（玩具）。';
  }
  if (id==='ENGL-U02-Q018') {
    if (has('ou')) return 'ou 在本課常見 /aʊ/（如 house），不是 /ɔɪ/；/ɔɪ/ 常由 oi 或 oy 表示。';
    if (has('長短')) return '單字長短不能決定 /ɔɪ/ 的拼法；要檢查聲音及 oi 在字中、oy 常在字尾的拼字位置。';
  }
  if (id==='ENGL-U03-Q002') {
    if (t==='muse') return 'muse 是「沉思」或「靈感來源」，不是老鼠；mouse 的字母組合 ou 發 /aʊ/。';
    if (t==='moss') return 'moss 是「苔蘚」，不是老鼠；mouse 的結尾是 se，並有 ou 的 /aʊ/ 音。';
    if (t==='moose') return 'moose 是「駝鹿」，不是老鼠；mouse 和 moose 的母音不同，意思也不同。';
  }
  if (id==='ENGL-U03-Q003') {
    if (t==='clue') return 'clue 是「線索」，不是雲；cloud 的 ou 發 /aʊ/，拼字為 c-l-o-u-d。';
    if (t==='clown') return 'clown 是「小丑」，不是雲；cloud 結尾是 d，不是 n。';
    if (t==='close') return 'close 是「關閉／接近」，不是雲；cloud 的 ou 發 /aʊ/，而 close 的母音讀音不同。';
  }
  if (id==='ENGL-U03-Q005') {
    if (t==='broom') return 'broom 是「掃把」，不是棕色；brown 的 ow 發 /aʊ/，拼作 b-r-o-w-n。';
    if (t==='brawn') return 'brawn 表示體力或肌肉，不是棕色；brown 是顏色名稱，拼字為 b-r-o-w-n。';
    if (t==='brain') return 'brain 是「大腦」，其中 ai 發 /eɪ/，不是棕色 brown 的 ow /aʊ/。';
  }
  if (id==='ENGL-U03-Q006') {
    if (t==='all') return 'all 表示「全部」，不是貓頭鷹；owl 才是貓頭鷹，ow 在此發 /aʊ/。';
    if (t==='old') return 'old 是「年老的」，不是貓頭鷹；owl 的拼字是 o-w-l，發 /aʊ/。';
  }
  if (id==='ENGL-U03-Q008' || id==='ENGL-U03-Q009') {
    if (has('oi')) return 'oi 在本課例字中代表 /ɔɪ/（如 coin），不是 house、cloud 的 /aʊ/ 拼法。';
    if (has('oy')) return 'oy 常見於 boy、toy，發 /ɔɪ/；題目中的 /aʊ/ 應依 house、cloud 或 cow、down 的實際拼字判斷。';
    if (has('ea')) return 'ea 常見發音不是本題要找的 /aʊ/；house、cloud 使用 ou，cow、down 使用 ow。';
    if (has('ou') && id==='ENGL-U03-Q009') return 'cow、down 的目標聲音由 ow 表示；ou 是 house、cloud 的拼字，不是這兩個例字的組合。';
  }
  if (id==='ENGL-U03-Q010') {
    if (has('sleep')) return 'shout 是「大聲喊叫」，不是睡覺；睡覺可用 sleep 表示。';
    if (has('whisper')) return 'whisper 是「低聲耳語」，與 shout 的「大聲喊叫」音量和意思相反。';
    if (has('downward')) return 'downward 表示向下移動；shout 是發出大聲呼喊，並非方向動作。';
  }
  if (id==='ENGL-U03-Q011' && has('quickly')) return 'down 表示向下或較低的位置，不是「很快地」；很快地通常用 quickly。';
  if (id==='ENGL-U03-Q012') {
    if (t==='shoutt') return 'shoutt 多寫了一個 t；表示喊叫的正確拼字是 s-h-o-u-t。';
    if (t==='shoat') return 'shoat 把 ou 誤寫成 oa；本題 /aʊ/ 的字母組合是 ou，正確拼字 shout。';
    if (t==='showt') return 'showt 把 ou 換成 ow；題目要求含 ou 的 shout，不是 showt。';
  }
  if (id==='ENGL-U03-Q013') {
    if (t==='key') return 'key 的 ey 發 /iː/，不是 /aʊ/；本題要找 cow 中 ow 的 /aʊ/。';
    if (t==='cue') return 'cue 的 ue 發 /uː/，不是 /aʊ/；cow 的 ow 才符合目標音。';
  }
  if (id==='ENGL-U03-Q018') {
    if (has('字數')) return '單字長度與是否有 /aʊ/ 沒有固定對應；要檢查完整字母組合，例如 ou 或 ow。';
    if (has('首字母')) return '只看首字母無法判斷中間的母音組合；要確認 ou、ow 等完整拼字並核對發音。';
  }
  if (id==='ENGL-U04-Q008') {
    if (has('where')) return 'Where 詢問地點，不是價格；詢問熱狗價錢應用 How much is the hot dog?';
    if (has('how old')) return 'How old 詢問年齡，不是價格；詢問商品價錢使用 How much。';
    if (has('how many')) return 'How many 詢問可數物品的數量，不是單一商品的價格；應說 How much is the hot dog?';
  }
  if (id==='ENGL-U04-Q010') {
    if (has('eggs')) return 'thirty eggs 是「三十顆蛋」，把金額單位錯換成食物；NT$30 應說 thirty dollars。';
    if (has('three dollars')) return 'three dollars 是 3 元，不是 30 元；thirty 表示 30。';
    if (has('thirteen')) return 'thirteen 是 13，與 thirty（30）不同；注意 -teen 與 -ty 的數字差異。';
  }
  if (id==='ENGL-U04-Q012') {
    if (has('apple')) return '蘋果是 NT$20，香蕉是 NT$15；把較高的 20 元選成較便宜，大小比較方向顛倒了。';
    if (has('same')) return '兩種水果價格分別是 15 元和 20 元，並不相同；差 5 元，香蕉較便宜。';
    if (has('not enough')) return '題目已提供香蕉和蘋果的明確價格，資訊足以比較；不需要額外資料就能判斷香蕉便宜。';
  }
  if (id==='ENGL-U04-Q014') {
    if (has('milk')) return '牛奶是 NT$25，米飯是 NT$30；25 小於 30，所以牛奶不是最貴的品項。';
    if (has('all cost')) return '米飯 30 元、雞蛋 12 元、牛奶 25 元，價格不同；最高的是 30 元的米飯。';
    if (has('egg')) return '雞蛋只要 12 元，比米飯 30 元及牛奶 25 元都便宜，不是最貴品項。';
  }
  if (id==='ENGL-U04-Q015') {
    if (has('bread and milk')) return '麵包 28 元加牛奶 38 元共 66 元，超過 50 元預算。';
    if (has('milk and apple')) return '牛奶 38 元加蘋果 15 元共 53 元，比 50 元多 3 元，無法負擔。';
    if (has('all three')) return '三樣合計 28+38+15=81 元，超過 50 元；麵包加蘋果才是 43 元。';
  }
  if (id==='ENGL-U04-Q016') {
    if (has('candy')) return '糖果包 30 元，水果杯 35 元；30 比 35 少，因此糖果不是較貴的品項。';
    if (has('same')) return '水果杯 35 元、糖果包 30 元，相差 5 元，不是同價。';
    if (has('neither')) return '題目已清楚列出兩項價格（35 元與 30 元），可以直接比較，不是沒有標價。';
  }
  if (id==='ENGL-U05-Q003') {
    if (has('how much')) return 'How much 通常詢問不可數物質的量或價格；詢問可數的 eggs 有幾顆要用 How many。';
    if (has('how long')) return 'How long 詢問長度或時間，不是蛋的數量；可數名詞 eggs 要搭配 How many。';
    if (has('how old')) return 'How old 詢問年齡，不是數量；要問有幾顆蛋應用 How many。';
  }
  if (id==='ENGL-U05-Q005' || id==='ENGL-U05-Q012') {
    if (has('i am')) return 'I am 表示身分或狀態，不能用來表達「需要幾顆蛋」；應用 I need 加數量與複數 eggs。';
    if (has('i has')) return '主詞 I 必須搭配 have 或 need 的原形，不能用 has；此外題目詢問需要的數量，回答應使用 I need six eggs。';
    if (has('six egg') || has('ten egg')) return '數量大於一時，可數名詞 egg 必須用複數 eggs；句子其他部分即使正確，單複數仍要一致。';
    if (has('i has') || has('i needs')) return '主詞 I 搭配原形動詞 have／need，不加第三人稱單數 -s；此句應使用 I need。';
    if (has('much eggs')) return 'eggs 是可數複數名詞，要用數字或 many 表示數量；much 用於不可數名詞。';
    if (has('ten milk')) return 'milk 是不可數飲品，且題目問蛋的數量；回答要說 I need ten eggs，而非 ten milk。';
  }
  if (id==='ENGL-U05-Q006') {
    if (has('egges')) return 'egg 的複數形式是 eggs，直接加 s；不是在字尾加 es。';
    if (has('eggies')) return 'eggies 不是 egg 的標準複數拼法；egg 只需加 s 成為 eggs。';
    if (has('one eggs')) return 'one 表示一個，後面的可數名詞應使用單數 egg，而不是複數 eggs。';
  }
  if (id==='ENGL-U05-Q007') {
    if (has('egges')) return 'egg 的複數直接加 s，成為 eggs；不需要在字尾加 e 再加 s。';
    if (t==='egg') return '題目要表達 twelve（十二）顆蛋，數量大於一，名詞必須用複數 eggs。';
    if (option.text.includes('’') || option.text.includes("'")) return 'egg’s 是所有格形式，表示「蛋的……」，不是複數；十二顆蛋應寫 eggs。';
  }
  if (id==='ENGL-U05-Q009') {
    if (t==='water') return 'water 是不可數名詞，不能直接逐個計數；How many 後面應接 apples 這類可數複數名詞。';
    if (t==='rice') return 'rice 通常作不可數名詞；詢問它的量用 How much，How many 應接可數名詞。';
    if (t==='milk') return 'milk 是不可數名詞，應用 How much 詢問量；How many 要搭配可數複數名詞。';
  }
  if (id==='ENGL-U05-Q011') {
    if (t==='eighteen') return 'eighteen 是 18，不是題目指定的 eight（8）；注意 eighteen 比 eight 多一個 teen 音節。';
    if (t==='eighty') return 'eighty 是 80，與 eight（8）不同；teen 表示十幾，-ty 表示整十。';
    if (t==='eighth') return 'eighth 是序數「第八」，不是數量 eight；句子需要回答顆數的基數詞。';
  }
  if (id==='ENGL-U05-Q014') {
    if (has('needs')) return '主詞 you 搭配助動詞 do 時，後面的主要動詞用原形 need；不能改成第三人稱 needs。';
    if (has('delete do')) return '一般現在式疑問句「How many ... do you need?」需要助動詞 do；刪掉 do 會破壞問句結構。';
    if (has('much')) return 'egg 是可數名詞，詢問數量要用 How many；本句只需把單數 egg 改成複數 eggs。';
  }
  if (id==='ENGL-U05-Q015' || id==='ENGL-U05-Q019') {
    if (has('two egg')) return 'two 後面的可數名詞必須用複數 eggs；one cup of milk 才是正確的不可數量詞結構。';
    if (has('much eggs')) return 'eggs 是可數複數，不能用 much 修飾；應用 two eggs 或 many eggs。';
    if (has('one milks')) return 'milk 是不可數名詞，通常不加複數 s；要表達一杯牛奶應說 one cup of milk。';
    if (has('two water')) return 'water 是不可數名詞，不能直接接 two；要計量需用 two glasses/bottles of water。';
    if (has('i needs')) return '主詞 I 使用原形 need，不加 -s；正確句型是 I need six eggs。';
    if (has('egges')) return 'egg 的複數拼字是 eggs，直接加 s；egges 多了一個 e。';
    if (has('much egg')) return '題目要表達六顆蛋，是可數複數的明確數量；應說 six eggs，不是 much egg。';
  }
  if (id==='ENGL-U06-Q002' || id==='ENGL-U06-Q003' || id==='ENGL-U06-Q004' || id==='ENGL-U06-Q013') {
    if (has('notebook')) return 'notebook 是文具用品「筆記本」，不是可食用的早餐食物。';
    if (has('umbrella')) return 'umbrella 是「雨傘」，屬於日用品，不是早餐食物。';
    if (has('motorcycle')) return 'motorcycle 是「機車」，是交通工具，不是早餐食物。';
    if (has('cheese')) return 'cheese 是「起司」，不是「果汁」；juice 才是果汁，cheese 是固體乳製品。';
    if (has('chicken')) return 'chicken 是「雞肉／雞」，不是飲品果汁；juice 指液態果汁。';
    if (has('bread')) return 'bread 是固體麵包，不是飲料；milk 是可飲用的牛奶。';
    if (t==='egg') return 'egg 是固體食物「蛋」，不是飲料；milk 才是飲品。';
    if (t==='apple') return 'apple 是水果「蘋果」，不是飲料；milk 是飲品。';
    if (has('a milk')) return 'milk 是不可數名詞，前面不能直接加 a；若要計量可說 a glass of milk。';
    if (has('a eggs')) return 'a 後面要接單數可數名詞；eggs 是複數，且單顆蛋應使用 an egg。';
    if (has('an breads')) return 'bread 是不可數名詞，不能用 an breads；若表示一片吐司可說 a slice of bread。';
  }
  if (id==='ENGL-U06-Q016') {
    if (has('orders') && has('ignore')) return '顧客下單後應確認並準備餐點，不應再問姓名後忽略訂單；正確流程要先詢問需求，再接受訂單並致謝。';
    if (has('ask the price')) return '只問價格就離開，沒有完成點餐對話；服務人員應先詢問顧客想要什麼，再接收選擇。';
    if (has('say goodbye')) return '先道別再問顧客想要什麼，對話順序顛倒；應先詢問需求、讓顧客點餐，最後致謝或道別。';
  }
  if (id==='ENGL-U07-Q005') {
    if (has('cake and cheese')) return 'cake 是蛋糕、cheese 是起司，兩者都是食物，沒有一項是題目要求的水果加飲料。';
    if (has('rice and fish')) return 'rice 是米飯、fish 是魚，兩者都不是水果與飲料的組合。';
    if (has('bread and egg')) return 'bread 是麵包、egg 是蛋，都是固體食物；題目要求一種水果和一種飲料。';
  }
  if (id==='ENGL-U07-Q014') {
    if (has('toast and eggs')) return '吐司 25 元加蛋 20 元共 45 元，不是 40 元。';
    if (has('all three')) return '三項合計 25+20+15=60 元，超過 40 元；題目只問總價 40 元的兩項。';
    if (has('eggs and milk')) return '雞蛋 20 元加牛奶 15 元共 35 元，少於 40 元；吐司 25 元加牛奶 15 元才剛好 40 元。';
  }
  if (id==='ENGL-U07-Q018') {
    if (has('how many breakfast')) return 'breakfast 是餐別，不是可以計數的食物；How many breakfast are you? 不合文法，且 I am eggs 也無法回答點餐需求。';
    if (has('what you like')) return '一般現在式問句需要助動詞 do（What do you like?）；回答主詞 I 搭配 like，不是 likes。';
    if (has('how much eggs')) return 'eggs 是可數複數名詞，詢問數量用 How many；回答 Yes, I do 也沒有回答要吃什麼。';
  }
  if (id==='ENGL-U07-Q019') {
    if (has('only candy')) return '表格列的是蛋、牛奶、米飯、蔬菜、魚和蘋果，沒有只吃糖果與汽水；這個描述與餐表內容相反。';
    if (has('no drinks')) return '早餐列有 milk，餐表也列有 apple 等食物；不能說整張表沒有飲料或水果。';
    if (has('only breakfast')) return '晚餐欄列的是 fish 和 apple，不是只出現早餐食物；這個選項把餐別內容看錯了。';
  }
  if (id==='ENGL-U01-Q014') {
    if (has('高')) return 'happy 表示「開心的／快樂的」，不是身高；表示很高可用 tall。';
    if (has('害怕')) return 'happy 是正向的「開心、快樂」，不是「害怕的」；害怕可用 afraid。';
    if (has('飢餓')) return 'happy 描述心情愉快，不是肚子餓；飢餓應用 hungry。';
  }
  if (id==='ENGL-U01-Q018') {
    if (has('cloud')) return 'cloud、cow、house 都是單音節例字，且分別使用 ou／ow 表示 /aʊ/，不是多音節字尾 y 發 /i/。';
    if (has('coin')) return 'coin、boy、toy 的目標音是 /ɔɪ/，不是多音節字尾 y 的 /i/；而且它們多為單音節字。';
    if (has('cry')) return 'cry、fly、sky 都是單音節字，字尾 y 常發 /aɪ/；題目要找多音節字尾 y 發 /i/ 的例字。';
  }
  if (id==='ENGL-U02-Q013') {
    if (has('噪音')) return 'coin 的意思是「硬幣」；「噪音」是 noise，兩字都有 oi 音但拼字與字義不同。';
    if (has('油')) return '「油」的英文是 oil；coin 是「硬幣」，不能因為兩字都含 oi 就混淆詞義。';
    if (has('玩具')) return '「玩具」對應 toy；coin 表示「硬幣」，不是玩具。';
  }
  if (id==='ENGL-U02-Q019') {
    if (has('/aɪ/')) return 'house 和 cow 的 ou／ow 都發 /aʊ/，coin 的 oi 發 /ɔɪ/；三個字不是同一個 /aɪ/ 音。';
    if (has('三個字都是 /ɔɪ/')) return '只有 coin 的 oi 發 /ɔɪ/；house 的 ou 和 cow 的 ow 都發 /aʊ/，不能全部歸為 /ɔɪ/。';
    if (has('coin；/ɔɪ/：house')) return 'coin 發 /ɔɪ/，house、cow 發 /aʊ/；選項把兩組的標籤對調了。';
  }
  if (id==='ENGL-U04-Q009') {
    if (has('how old')) return 'How old 詢問年齡或物品存在多久，不是價格；要問餅乾價錢應用 How much。';
    if (has('how many')) return 'How many 詢問數量，且問價錢時不能把 cost 放在這個錯誤語序中；可直接問 How much are the cookies?';
    if (has('how much is')) return 'cookies 是複數主詞，be 動詞應用 are，不是 is；詢問價格的疑問詞 How much 本身是合適的。';
  }
  if (id==='ENGL-U05-Q004') {
    if (has('how many egg')) return 'How many 後面要接可數複數 eggs，且一般現在式問句需要助動詞 do；此選項同時漏掉複數標記與 do。';
    if (has('how much')) return 'eggs 是可數複數名詞，詢問顆數要用 How many，不是 How much；後者通常問價格或不可數物質的量。';
    if (has('how many do')) return '疑問詞後應先接名詞 eggs，再接 do you need；把 eggs 放到句尾會打亂 How many eggs do you need? 的語序。';
  }
  if (id==='ENGL-U05-Q008') {
    if (has('where')) return 'Where 詢問地點，題目問的是需要幾顆蛋的數量，應使用 How many。';
    if (has('what time')) return 'What time 詢問時間，不是數量；詢問蛋的顆數要用 How many eggs。';
    if (has('how much milk')) return 'How much milk 詢問牛奶的量，不是蛋的顆數；題目要問 eggs，應使用 How many eggs。';
  }
  if (id==='ENGL-U05-Q010') {
    if (has('how much milks')) return 'milk 是不可數名詞，通常不加複數 -s；How much 後面直接接 milk 即可。';
    if (has('how many milks')) return 'milk 在本句表示牛奶，屬不可數名詞，不能用 How many 詢問；應用 How much milk。';
    if (has('how many milk')) return 'milk 是不可數名詞，應用 How much 詢問量；How many 要搭配可逐一計數的複數名詞。';
  }
  if (id==='ENGL-U05-Q016') {
    if (has('four egg.')) return 'four 是大於一的數量，後面的可數名詞 egg 必須用複數 eggs；正確句子是 I need four eggs。';
    if (has('i am')) return 'I am 表示「我是／我處於某狀態」，不能回答需要幾顆蛋；表達需求要用 I need four eggs。';
    if (has('much eggs')) return 'eggs 是可數複數名詞，要用 four 或 many 表示數量；much 用於不可數名詞，不能說 much eggs。';
  }
  if (id==='ENGL-U06-Q011') {
    if (has('i like breakfast')) return 'I like breakfast to milk bread 的語序與動詞搭配不自然；表達點餐需求應用 I’d like，食物和飲品並列，並以 for breakfast 說明餐別。';
    if (has('i am breakfast')) return 'I am 表示身分或狀態，不能直接把 breakfast bread and milk 當作補語來表達想吃喝；應使用 I’d like bread and milk。';
    if (has('breads and milks')) return 'bread 和 milk 在這種一般食物／飲品意思下通常作不可數名詞，不加複數 -s；at night 也與題目指定的 breakfast 不符。';
  }
  if (id==='ENGL-U06-Q017') {
    if (has('i am pancakes')) return 'I am 不能表示想點餐；要表達想要鬆餅應使用 I’d like pancakes。';
    if (has('coffees and no pancakes')) return '這句說想要咖啡且不要鬆餅，與情境「想要鬆餅、不想要咖啡」正好相反。';
    if (has('would likes')) return 'would 後面要接動詞原形 like，不可加 -s；而且題目要求拒絕咖啡，不能說 I would likes coffee。';
  }
  if (id==='ENGL-U06-Q019') {
    if (has('would likes')) return 'would 後面接原形 like，不加 -s；正確句型是 They would like toast and eggs。';
    if (has('only milk')) return '題目說一人要吐司、另一人要蛋；只報告 milk 會漏掉兩位顧客實際選擇的餐點。';
    if (has('one is toast')) return 'toast 和 eggs 是餐點，不是用來描述兩個人的身分；應以 One would like... 和 the other would like... 報告需求。';
  }
  if (id==='ENGL-U07-Q008') {
    if (has('how much is')) return 'eggs 是複數主詞，詢問價格時 be 動詞要用 are；How much are the eggs? 才符合主詞單複數。';
    if (has('how many')) return 'How many 問的是數量，不是價格；題目要問兩顆蛋多少錢，應使用 How much。';
    if (has('how old')) return 'How old 詢問年齡，不是商品價格；詢問蛋的價錢要說 How much are the eggs?';
  }
  if (id==='ENGL-U07-Q009') {
    if (has('how many apple')) return 'How many 後面必須接可數複數 apples；題目問數量，單數 apple 少了複數標記。';
    if (has('how much apples')) return 'apples 是可數複數名詞，詢問顆數應用 How many，不是 How much。';
    if (has('how many do you need apples')) return '疑問句語序應是 How many apples do you need?；要先說明被詢問的名詞 apples，再接 do you need。';
  }
  if (id==='ENGL-U07-Q020') {
    if (has('i am breakfast')) return 'I am 不能用來表達點餐需求；應使用 I’d like，再依序列出 two eggs、one slice of toast 和 milk。';
    if (has('two egg')) return 'two 後面要用複數 eggs；toast 在此通常不可數，要用 one slice of toast，milk 也不加複數 -s。';
    if (has('much eggs')) return 'eggs 是可數複數，要用 many 或明確數字；milk 是不可數名詞，應用 much，因此選項把 many／much 的用法顛倒。';
  }
  if (id==='ENGL-U01-Q016') {
    if (has('所有 y')) return '字尾 y 的讀音會依單字而變：單音節 sky 常發 /aɪ/，多音節 happy、kitty 常發 /i/，不能說所有 y 都只發 /aɪ/。';
    if (has('/ɔɪ/')) return '/ɔɪ/ 通常由 oi 或 oy 表示（如 coin、toy）；字尾 y 不會一律讀成這個音。';
  }
  if (id==='ENGL-U01-Q019' && has('所有字尾 y')) return 'kitty 與 sky 已說明字尾 y 可能有不同發音；不能把所有單字的 y 都一律讀成 /aɪ/。';
  if (id==='ENGL-U02-Q005' && has('/aʊ/')) return '/aʊ/ 常由 ou 或 ow 表示（如 house、cow）；oi 和 oy 在本課例字中都表示 /ɔɪ/。';
  if (id==='ENGL-U02-Q018' && has('oi')) return 'oi／oy 是 /ɔɪ/ 的常見拼字，ou 在 house 中則表示 /aʊ/；不能把 /ɔɪ/ 全部拼成 ou。';
  if (id==='ENGL-U03-Q007' && has('/uː/')) return 'ou／ow 在本課例字中都發 /aʊ/，/uː/ 是不同母音音值，不能當成相同發音。';
  if (id==='ENGL-U03-Q007' && has('/aɪ/')) return '/aɪ/ 是 try、fly 等字的音，不是本課 ou／ow 在 house、cow 例字中的 /aʊ/。';
  if (id==='ENGL-U03-Q007' && has('/ɔɪ/')) return '/ɔɪ/ 由 oi／oy 常見表示，ou／ow 在本課 house、cow 例字中發 /aʊ/。';
  if (id==='ENGL-U03-Q019') {
    if (has('三個字都是 /aɪ/')) return 'house、cow 都發 /aʊ/，coin 發 /ɔɪ/；三個字不能歸到 /aɪ/。';
    if (has('三個字都是 /ɔɪ/')) return 'coin 的 oi 是 /ɔɪ/，但 house 的 ou 和 cow 的 ow 是 /aʊ/；只有一個字屬於 /ɔɪ/。';
    if (has('/aʊ/：coin')) return 'coin 使用 oi 發 /ɔɪ/，house 和 cow 使用 ou、ow 發 /aʊ/；此選項將兩類配對顛倒。';
  }
  if (id==='ENGL-U03-Q018') {
    if (has('字數')) return '單字長度不能判定 /aʊ/；應檢查母音組合完整拼字，例如 house 的 ou、cow 的 ow。';
    if (has('首字母')) return '只看首字母不夠，/aʊ/ 由單字中的 ou 或 ow 等組合表示，必須檢查完整拼字與讀音。';
  }
  return null;
}

function reason(q, option, correct) {
  const r = specialReason(q, option, correct) || phonicsReason(q, option, correct) || vocabReason(q, option, correct) || grammarReason(q, option, correct) || priceReason(q, option, correct) || contextReason(q, option, correct);
  if (r) return r;
  const point=q.knowledgePointName || '本課學習重點';
  return `選項「${clean(option.text)}」沒有符合題目所要求的「${point}」：題幹要判斷的是「${clean(q.question)}」，而正確選項「${clean(correct)}」才符合該條件。請特別核對此選項中的單字意思、字母組合或句型線索。`;
}

let updated=0, count=0, fallback=0;
for (let i=1;i<=7;i++) {
  const file=path.join(dir,'questions',`unit-${String(i).padStart(2,'0')}.json`);
  const qs=JSON.parse(fs.readFileSync(file,'utf8'));
  for (const q of qs) {
    if (!Array.isArray(q.options) || !q.answer?.correctOptionId) continue;
    const correct=correctText(q), map={};
    for (const option of q.options) if (option.id!==q.answer.correctOptionId) {
      map[option.id]=reason(q,option,correct);
      count++;
      if (map[option.id].startsWith('選項「') && map[option.id].includes('沒有符合題目所要求')) fallback++;
    }
    q.explanation ??={};
    q.explanation.wrongOptionsReason=map;
    const reviews=q.learningAnimation?.optionReview;
    if (Array.isArray(reviews)) {
      for (const review of reviews) if (map[review.id]) review.reason=map[review.id];
    }
    updated++;
  }
  fs.writeFileSync(file,JSON.stringify(qs,null,2)+'\n','utf8');
}
console.log(`已重寫 ${updated} 題英語一般題的 ${count} 個錯誤選項解析；使用備援通用解析 ${fallback} 筆。`);
