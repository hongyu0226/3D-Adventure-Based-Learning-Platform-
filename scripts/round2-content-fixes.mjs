import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'public/data/subjects');
function read(subject, file) {
  const p = path.join(base, subject, file);
  return { p, data: JSON.parse(fs.readFileSync(p, 'utf8')) };
}
function save(p, data) { fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n', 'utf8'); }
function replaceQuestion(q, spec) {
  q.question = spec.question;
  q.options = spec.options.map(([id, text]) => ({ id, text }));
  q.answer = { correctOptionId: spec.correctId };
  q.hint = spec.hint;
  q.explanation = {
    ...(q.explanation ?? {}),
    summary: spec.summary,
    steps: spec.steps,
    whyCorrect: spec.summary,
    wrongOptionsReason: spec.wrongReasons,
  };
}

// English: repair stems whose wording did not match the actual task.
{
  const { p, data } = read('english', 'questions/unit-01.json');
  const q = data.find(x => x.id === 'ENGL-U01-Q013');
  replaceQuestion(q, {
    question: '下列哪一組「單字－字尾 y 的發音」配對正確？',
    options: [
      ['A', 'sky－/aɪ/'],
      ['B', 'happy－/aɪ/'],
      ['C', 'boy－/aɪ/'],
      ['D', 'cow－/i/'],
    ],
    correctId: 'A',
    hint: '比較每個單字的實際發音：sky 的字尾 y、happy 的字尾 y，以及 boy 的 oy。',
    summary: 'sky 是單音節字，字尾 y 發 /aɪ/；happy 的字尾 y 常發 /i/，boy 的 oy 發 /ɔɪ/，cow 的 ow 發 /aʊ/。',
    steps: [
      'sky 的字尾 y 發 /aɪ/。',
      'happy 是多音節字，字尾 y 常發 /i/。',
      'boy 的 oy 發 /ɔɪ/；cow 的 ow 發 /aʊ/。',
      '因此只有 A 的配對正確。',
    ],
    wrongReasons: {
      B: 'happy 是多音節字，字尾 y 通常發 /i/，不是 /aɪ/。',
      C: 'boy 的發音重點是字母組合 oy，整個 oy 發 /ɔɪ/，不是 /aɪ/。',
      D: 'cow 中的 ow 發 /aʊ/，不是 /i/。',
    },
  });
  save(p, data);
}
{
  const { p, data } = read('english', 'questions/unit-03.json');
  const q = data.find(x => x.id === 'ENGL-U03-Q020');
  replaceQuestion(q, {
    question: '下列哪一個單字的字母組合 ow 位於字首？',
    options: [
      ['A', 'brown'],
      ['B', 'down'],
      ['C', 'cow'],
      ['D', 'owl'],
    ],
    correctId: 'D',
    hint: '觀察 ow 在每個單字中的位置，是出現在開頭還是後面。',
    summary: 'owl 的開頭就是 ow；brown、down、cow 的 ow 都在字尾。',
    steps: [
      'owl 的拼字以 ow 開頭。',
      'brown、down、cow 的 ow 都出現在單字後段。',
      '因此正確答案是 owl。',
    ],
    wrongReasons: {
      A: 'brown 的 ow 位於字尾，不在字首。',
      B: 'down 的 ow 位於字尾，不在字首。',
      C: 'cow 的 ow 位於字尾，不在字首。',
    },
  });
  save(p, data);
}

// English Boss listening: replace an implausible distractor and make the audio detail explicit.
{
  const { p, data } = read('english', 'boss.json');
  const q = data.find(x => x.id === 'ENGL-BOSS-Q005');
  q.question = 'Listen to the dialogue. How many boxes of eggs does the speaker need, and what is the total price?（聽對話：需要幾盒蛋？兩盒合計多少錢？）';
  q.audioText = 'I need two boxes of eggs. The total for the two boxes is sixty dollars.';
  q.options = [
    { id: 'A', text: 'Two boxes; NT$60 in total.' },
    { id: 'B', text: 'Two boxes; NT$16 in total.' },
    { id: 'C', text: 'Six boxes; NT$60 in total.' },
    { id: 'D', text: 'One box; NT$60 in total.' },
  ];
  q.answer = { correctOptionId: 'A' };
  q.hint = '先聽清楚數量 two boxes，再確認總價 sixty dollars。';
  q.explanation = {
    ...(q.explanation ?? {}),
    summary: '對話說需要 two boxes of eggs，且兩盒合計 sixty dollars（NT$60）。',
    steps: [
      '數量：two boxes，表示兩盒。',
      '價格：the total ... is sixty dollars，表示總價 60 元。',
      '因此答案是兩盒，合計 NT$60。',
    ],
    whyCorrect: 'two boxes 表示兩盒；the total for the two boxes is sixty dollars 表示兩盒合計 60 元。',
    wrongOptionsReason: {
      B: 'B 的盒數是對的，但把 sixty（60）聽成 sixteen（16）；總價應是 NT$60。',
      C: 'C 的總價是對的，但把 two（2）聽成 six（6）；對話說的是 two boxes。',
      D: 'D 的總價是對的，但把 two（2）聽成 one（1）；對話說的是 two boxes。',
    },
  };
  save(p, data);
}

// Social: remove a near-duplicate summary question and make invented classroom statistics explicitly hypothetical.
{
  const { p, data } = read('social', 'questions/unit-05.json');
  const q = data.find(x => x.id === 'SOCI-U05-Q020');
  replaceQuestion(q, {
    question: '某市政府公布新建公園的預算與工程進度後，居民發現工程進度落後。哪一種做法最符合民主社會的監督精神？',
    options: [
      ['A', '查閱公開資料，透過正式管道詢問原因，並持續追蹤改善情形'],
      ['B', '未查證就把猜測當成事實轉傳'],
      ['C', '因為工程是政府負責，就認為民眾不應提出問題'],
      ['D', '直接破壞施工設備，要求工程立刻停止'],
    ],
    correctId: 'A',
    hint: '民主監督應以公開資訊和合法、理性的參與方式進行。',
    summary: '民主社會中，民眾可以依公開資訊了解公共工程，並透過正式管道詢問、表達意見及追蹤政府回應。',
    steps: [
      '先查閱政府公布的預算、進度與相關說明。',
      '若發現疑問，透過民意信箱、民意代表或公開說明等正式管道詢問。',
      '持續了解政府是否提出說明與改善措施。',
    ],
    wrongReasons: {
      B: '未查證就轉傳猜測，可能散播錯誤訊息，不能形成可靠監督。',
      C: '民主社會的公共事務接受人民監督，民眾並非不能提出合理問題。',
      D: '破壞設備不是合法的公共參與方式，也可能危害他人安全並觸法。',
    },
  });
  save(p, data);
}
{
  const { p, data } = read('social', 'questions/unit-06.json');
  const q6 = data.find(x => x.id === 'SOCI-U06-Q006');
  q6.question = '假設班級調查發現，過半同學平日蔬果攝取不足。班長主張「營養午餐應增加每日蔬果量」，接著補上哪一句最能加強說服力？';
  q6.explanation.summary = '主張後面應提出與議題直接相關的理由，並用題目設定的班級調查結果作為證據。';
  q6.explanation.whyCorrect = '成長期需要適量蔬果；題幹也設定班級調查發現多數同學攝取不足，兩者能支持增加蔬果的主張。';
  q6.explanation.steps = [
    '先確認主張：營養午餐應增加每日蔬果量。',
    '理由要說明蔬果對健康的幫助。',
    '證據要連結題幹設定的班級調查結果，而不是只說「大家都這麼說」。',
  ];
  q6.explanation.wrongOptionsReason = {
    A: '只重複主張，沒有補充原因或可檢查的證據。',
    B: '把蔬果說成可以取代所有主食，既不符合均衡飲食，也沒有支持增加蔬果的論證。',
    D: '只訴諸個人喜好，沒有提出與健康或調查結果相關的理由和證據。',
  };
  const q8 = data.find(x => x.id === 'SOCI-U06-Q008');
  q8.question = '假設學校公布的本學期紀錄顯示，課間違規使用手機事件共有 18 件。討論是否開放校園帶手機時，下列哪一項屬於「可查驗的事實證據」，而非單純個人感受？';
  q8.explanation.summary = '題幹設定的校方紀錄有明確來源、期間與件數，可以查閱核對，屬於事實資料。';
  q8.explanation.whyCorrect = '「學校公布的本學期紀錄共有 18 件」指出資料來源、統計期間和件數，能回到紀錄查證。';
  q8.explanation.steps = [
    '辨認選項是否提供可核對的資料。',
    '校方公布的紀錄有明確來源和統計期間。',
    '因此它是可查驗的事實證據，不只是個人感受。',
  ];
  q8.explanation.wrongOptionsReason = {
    A: '這句只表達個人感受，沒有提出可查證的資料。',
    C: '這句是對同學動機的推測，沒有提供紀錄或統計證據。',
    D: '這句是在提出價值判斷，並非可由資料核對的事實。',
  };
  save(p, data);
}

console.log('Round 2 targeted content corrections applied.');
