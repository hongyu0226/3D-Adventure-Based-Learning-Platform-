// 翰林國小六年級數學題庫自動生成與公式驗算模組
import { PI, roundTo, fmt, buildChoiceOptions, buildWrongReasons, makeQuestion } from './helpers.mjs';

/**
 * 建置數學六個單元（每單元 15 題：基礎 6、進階 6、挑戰 3）與魔王關 6 題
 */
export function buildMathAll() {
  const units = {};

  // =========================================================
  // 單元 1：5-2、5-3 兩量和問題、兩量差問題
  // =========================================================
  const u1Name = '5-2、5-3：兩量和問題、兩量差問題';
  const u1 = [];

  // 基礎題 1-6
  {
    // Q1 觀念選擇
    const { options, correctOptionId } = buildChoiceOptions(
      '基準量 × (1 ＋ 比值)',
      ['基準量 × 比值', '基準量 × (1 － 比值)', '基準量 ÷ (1 ＋ 比值)'],
      1
    );
    u1.push(
      makeQuestion({
        id: 'MATH-U01-Q001',
        subjectId: 'math',
        unitId: 'math-unit-01',
        knowledgePointId: 'math-sum-ratio',
        knowledgePointName: '兩量和問題 (基準量×(1+比值))',
        difficulty: 'basic',
        type: 'singleChoice',
        question: '當比較量是基準量的 k 倍時，若想一次算出「基準量與比較量的和」，應該使用哪個算式？',
        options,
        answer: { correctOptionId },
        hint: '把基準量看成 1，比較量看成 k，兩者合起來就是幾個基準量呢？',
        explanation: {
          summary: '基準量為 1 倍，比較量為 k 倍，兩量和等於基準量的 (1 ＋ k) 倍。',
          steps: ['把基準量當作 1。', '比較量是基準量的 k 倍（比值）。', '兩量和＝基準量 × (1 ＋ 比值)。'],
          whyCorrect: '將兩量倍數相加 (1 ＋ 比值)，再乘上基準量即可得到總和。',
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              '基準量 × 比值': '這只算出「比較量」，沒有加上基準量本身。',
              '基準量 × (1 － 比值)': '這是計算兩量相差多少的「兩量差」算式。',
              '基準量 ÷ (1 ＋ 比值)': '除法是用在已知總和反推基準量時才使用。',
            },
            '請區分「和」要用加法倍數 (1＋比值)，「差」才用減法。'
          ),
          visualDiagram: { kind: 'math-sum-diff', params: { base: 100, ratio: 0.6, mode: 'sum' }, caption: '基準量 1 倍 ＋ 比較量 0.6 倍' },
          similarQuestion: {
            prompt: '若基準量是 1，比較量是基準量的 0.8 倍，兩量的總和是基準量的幾倍？',
            options: [
              { id: 'A', text: '0.8 倍' },
              { id: 'B', text: '1.8 倍' },
              { id: 'C', text: '0.2 倍' },
              { id: 'D', text: '8 倍' },
            ],
            correctOptionId: 'B',
            feedback: '1 ＋ 0.8 ＝ 1.8 倍，答對了！',
          },
        },
        textbook: '翰林',
        unitName: u1Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // Q2-Q6 程式計算兩量和／差基礎計算
  const u1BasicSpecs = [
    { qNum: 2, itemA: '哥哥的零用錢', itemB: '弟弟的零用錢', base: 240, ratio: 0.5, mode: 'sum', kp: 'math-sum-ratio', kpName: '兩量和問題' },
    { qNum: 3, itemA: '紅繩長度（公尺）', itemB: '藍繩長度（公尺）', base: 60, ratio: 1.4, mode: 'diff', kp: 'math-diff-ratio', kpName: '兩量差問題' },
    { qNum: 4, itemA: '大水桶容量（公升）', itemB: '小水桶容量（公升）', base: 30, ratio: 0.4, mode: 'diff', kp: 'math-diff-ratio', kpName: '兩量差問題' },
    { qNum: 5, itemA: '故事書頁數', itemB: '漫畫書頁數', base: 150, ratio: 1.2, mode: 'sum', kp: 'math-sum-ratio', kpName: '兩量和問題' },
    { qNum: 6, itemA: '六年甲班人數', itemB: '六年乙班人數', base: 25, ratio: 1.2, mode: 'sum', kp: 'math-sum-ratio', kpName: '兩量和問題' },
  ];
  for (const s of u1BasicSpecs) {
    const comp = roundTo(s.base * s.ratio, 2);
    const ans = s.mode === 'sum' ? roundTo(s.base + comp, 2) : roundTo(Math.abs(comp - s.base), 2);
    const unitLabel = s.itemA.includes('公尺') ? ' 公尺' : s.itemA.includes('公升') ? ' 公升' : s.itemA.includes('頁') ? ' 頁' : s.itemA.includes('人') ? ' 人' : ' 元';
    const askText = s.mode === 'sum' ? '兩者合起來一共有多少？' : '兩者相差多少？';
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(ans)}${unitLabel}`,
      [
        `${fmt(comp)}${unitLabel}`,
        `${fmt(s.mode === 'sum' ? Math.abs(comp - s.base) : s.base + comp)}${unitLabel}`,
        `${fmt(roundTo(s.base * (s.ratio + 2), 2))}${unitLabel}`,
        `${fmt(roundTo(s.base * (s.mode === 'sum' ? 2 : 0.5), 2))}${unitLabel}`,
      ],
      s.qNum
    );
    u1.push(
      makeQuestion({
        id: `MATH-U01-Q00${s.qNum}`,
        subjectId: 'math',
        unitId: 'math-unit-01',
        knowledgePointId: s.kp,
        knowledgePointName: s.kpName,
        difficulty: 'basic',
        type: 'singleChoice',
        question: `${s.itemA}是 ${s.base}${unitLabel.trim()}，${s.itemB}是${s.itemA}的 ${s.ratio} 倍，請問${askText}`,
        options,
        answer: { correctOptionId },
        hint: s.mode === 'sum' ? `先想成基準量×(1＋${s.ratio})，算出倍數和再乘。` : `差值是 |1 － ${s.ratio}| 倍，乘上基準量 ${s.base} 即可。`,
        explanation: {
          summary: `${s.itemA}是基準量（${s.base}），${s.itemB}是 ${comp}，因此${s.mode === 'sum' ? '總和' : '相差'}為 ${fmt(ans)}${unitLabel}。`,
          steps: [
            `基準量＝${s.base}，比值＝${s.ratio}。`,
            s.mode === 'sum'
              ? `倍數和＝1 ＋ ${s.ratio} ＝ ${fmt(roundTo(1 + s.ratio, 2))}。`
              : `倍數差＝|1 － ${s.ratio}| ＝ ${fmt(roundTo(Math.abs(1 - s.ratio), 2))}。`,
            `計算：${s.base} × ${fmt(roundTo(s.mode === 'sum' ? 1 + s.ratio : Math.abs(1 - s.ratio), 2))} ＝ ${fmt(ans)}${unitLabel}。`,
          ],
          whyCorrect: `先求倍數${s.mode === 'sum' ? '和' : '差'}再乘以基準量，可得正確結果 ${fmt(ans)}${unitLabel}。`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(comp)}${unitLabel}`]: '這只是比較量本身，題目問的是兩量的總和或差。',
            },
            '請重新檢查加減倍數是否用反或忘記加上基準量 1 倍。'
          ),
          visualDiagram: { kind: 'math-sum-diff', params: { base: s.base, ratio: s.ratio, mode: s.mode }, caption: `基準量 ${s.base} 與 ${s.ratio} 倍比較量` },
          similarQuestion: {
            prompt: `若基準量為 100，比較量為基準量的 ${s.ratio} 倍，兩量${s.mode === 'sum' ? '和' : '差'}是多少？`,
            options: [
              { id: 'A', text: fmt(roundTo(s.mode === 'sum' ? 100 * (1 + s.ratio) : 100 * Math.abs(1 - s.ratio), 2)) },
              { id: 'B', text: fmt(roundTo(100 * s.ratio, 2)) },
              {
                id: 'C',
                text: fmt(
                  roundTo(
                    s.ratio === 0.5 && s.mode === 'sum'
                      ? 100 * (s.ratio + 0.3)
                      : s.mode === 'sum'
                        ? 100 * Math.abs(1 - s.ratio)
                        : 100 * (1 + s.ratio),
                    2
                  )
                ),
              },
              { id: 'D', text: '100' },
            ],
            correctOptionId: 'A',
            feedback: `基準量 100 乘以 ${fmt(roundTo(s.mode === 'sum' ? 1 + s.ratio : Math.abs(1 - s.ratio), 2))} 即得答案！`,
          },
        },
        textbook: '翰林',
        unitName: u1Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // 進階題 7-12（含反推基準量與分數/百分率）
  const u1InterSpecs = [
    { qNum: 7, text: '媽媽買了一件外套和一雙鞋子，鞋子價錢是外套的 0.6 倍，兩件共花了 3200 元，外套是多少元？', base: 2000, ratio: 0.6, mode: 'sum', unit: '元', type: 'fillBlank' },
    { qNum: 8, text: '甲數是乙數的 1.5 倍，甲、乙兩數相差 45，請問乙數是多少？', base: 90, ratio: 1.5, mode: 'diff', unit: '', type: 'singleChoice' },
    { qNum: 9, text: '六年級參加游泳營的男生是女生的 75%，男女生共有 70 人，女生有幾人？', base: 40, ratio: 0.75, mode: 'sum', unit: '人', type: 'singleChoice' },
    { qNum: 10, text: '水果店裡蘋果箱數比橘子箱數多 25%，已知蘋果比橘子多 12 箱，橘子有幾箱？', base: 48, ratio: 1.25, mode: 'diff', unit: '箱', type: 'singleChoice' },
    { qNum: 11, text: '妹妹存的錢是姊姊的 0.4 倍，姊姊比妹妹多存了 360 元，姊姊存了多少元？', base: 600, ratio: 0.4, mode: 'diff', unit: '元', type: 'fillBlank' },
    { qNum: 12, text: '「已知兩量和與比值時，基準量 ＝ 兩量和 ÷ (1 ＋ 比值)。」這個說法正確嗎？', base: 1, ratio: 1, mode: 'concept', unit: '', type: 'trueFalse' },
  ];

  for (const s of u1InterSpecs) {
    if (s.mode === 'concept') {
      u1.push(
        makeQuestion({
          id: 'MATH-U01-Q012',
          subjectId: 'math',
          unitId: 'math-unit-01',
          knowledgePointId: 'math-sum-ratio',
          knowledgePointName: '反推基準量公式',
          difficulty: 'intermediate',
          type: 'trueFalse',
          question: s.text,
          options: [
            { id: 'T', text: '正確 (O)' },
            { id: 'F', text: '錯誤 (X)' },
          ],
          answer: { correctOptionId: 'T' },
          hint: '原本「基準量 × (1＋比值) ＝ 兩量和」，反過來求基準量時要用除法。',
          explanation: {
            summary: '正確！已知兩量和要反推基準量（1 倍），必須除以倍數和 (1 ＋ 比值)。',
            steps: ['列出關係式：基準量 × (1 ＋ 比值) ＝ 兩量和。', '移項反推：基準量 ＝ 兩量和 ÷ (1 ＋ 比值)。'],
            whyCorrect: '乘法關係的逆運算就是除法。',
            wrongOptionsReason: { F: '乘除互逆，求 1 倍量確實在已知總和時要除以 (1＋比值)。' },
            visualDiagram: { kind: 'math-sum-diff', params: { base: 100, ratio: 0.5, mode: 'sum' }, caption: '總和 ÷ 倍數和 ＝ 基準量' },
            similarQuestion: {
              prompt: '若已知兩量差與比值（比較量＞基準量），如何反推基準量？',
              options: [
                { id: 'A', text: '兩量差 ÷ (比值 － 1)' },
                { id: 'B', text: '兩量差 × (比值 － 1)' },
              ],
              correctOptionId: 'A',
              feedback: '沒錯，先算相差倍數再相除！',
            },
          },
          textbook: '翰林',
          unitName: u1Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    const totalOrDiff = s.mode === 'sum' ? roundTo(s.base * (1 + s.ratio), 2) : roundTo(s.base * Math.abs(1 - s.ratio), 2);
    const mult = s.mode === 'sum' ? roundTo(1 + s.ratio, 2) : roundTo(Math.abs(1 - s.ratio), 2);
    // 驗算基準量與題目數字吻合
    if (roundTo(totalOrDiff / mult, 2) !== s.base) {
      throw new Error(`Math U1 Q${s.qNum} 驗算失敗`);
    }
    const { options, correctOptionId } = buildChoiceOptions(
      `${s.base}${s.unit}`,
      [`${roundTo(s.base * s.ratio, 2)}${s.unit}`, `${roundTo(totalOrDiff * mult, 2)}${s.unit}`, `${s.base + 20}${s.unit}`],
      s.qNum
    );
    u1.push(
      makeQuestion({
        id: `MATH-U01-Q0${String(s.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-01',
        knowledgePointId: s.mode === 'sum' ? 'math-sum-ratio' : 'math-diff-ratio',
        knowledgePointName: s.mode === 'sum' ? '兩量和反推基準量' : '兩量差反推基準量',
        difficulty: 'intermediate',
        type: s.type,
        question: s.text,
        options: s.type === 'fillBlank' ? [] : options,
        answer: s.type === 'fillBlank' ? { acceptableText: [String(s.base), `${s.base}${s.unit}`] } : { correctOptionId },
        hint: `把題目中的「的」前面那個量當成基準量 (1 倍)，用 ${totalOrDiff} 除以倍數${s.mode === 'sum' ? '和' : '差'} (${mult})。`,
        explanation: {
          summary: `基準量為 ${s.base}${s.unit}。`,
          steps: [
            `找出基準量（當作 1），另一量為 ${s.ratio}。`,
            `倍數${s.mode === 'sum' ? '和' : '差'} ＝ ${mult}。`,
            `基準量 ＝ ${totalOrDiff} ÷ ${mult} ＝ ${s.base}${s.unit}。`,
          ],
          whyCorrect: `${totalOrDiff} 對應的是基準量的 ${mult} 倍，相除即得 1 倍的基準量 ${s.base}。`,
          wrongOptionsReason: s.type === 'fillBlank' ? {} : buildWrongReasons(options, correctOptionId, {}, '小心確認哪一個量才是「基準量」，並且反推時要用除法。'),
          visualDiagram: { kind: 'math-sum-diff', params: { base: s.base, ratio: s.ratio, mode: s.mode }, caption: `${totalOrDiff} ÷ ${mult} ＝ ${s.base}` },
          similarQuestion: {
            prompt: `如果兩量${s.mode === 'sum' ? '和' : '差'}為 ${totalOrDiff * 2}，倍數關係相同（${s.ratio}倍），基準量會變成多少？`,
            options: [
              { id: 'A', text: `${s.base * 2}${s.unit}` },
              { id: 'B', text: `${s.base}${s.unit}` },
              { id: 'C', text: `${roundTo(s.base / 2, 2)}${s.unit}` },
              { id: 'D', text: `${s.base + 10}${s.unit}` },
            ],
            correctOptionId: 'A',
            feedback: `總量變 2 倍，基準量也跟著變 2 倍（${s.base * 2}）！`,
          },
        },
        textbook: '翰林',
        unitName: u1Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // 挑戰題 13-15
  const u1Challenge = [
    {
      qNum: 13,
      question: '圖書館裡文學書是科學書的 1.6 倍，後來又買進 30 本文學書，結果兩類書共 290 本。請問原本科學書有多少本？',
      // (290 - 30) / (1 + 1.6) = 260 / 2.6 = 100
      calc: () => 100,
      wrong: [110, 160, 120],
      unit: '本',
      hint: '先把後來多買的 30 本文學書從總數 290 扣掉，找出原本兩類書的總和！',
      steps: ['原本兩類書總和 ＝ 290 － 30 ＝ 260 本。', '倍數和 ＝ 1 ＋ 1.6 ＝ 2.6 倍。', '原本科學書（基準量）＝ 260 ÷ 2.6 ＝ 100 本。'],
    },
    {
      qNum: 14,
      question: '甲、乙兩條彩帶，甲是乙的 2.2 倍。若從甲剪掉 18 公分後，甲還比乙長 42 公分，請問乙彩帶原本長多少公分？',
      // 原差 = 42 + 18 = 60, 60 / (2.2 - 1) = 50
      calc: () => 50,
      wrong: [35, 60, 110],
      unit: '公分',
      hint: '甲剪掉 18 公分後還長 42 公分，代表原本甲比乙多 42 ＋ 18 公分！',
      steps: ['原本兩條彩帶的長度差 ＝ 42 ＋ 18 ＝ 60 公分。', '倍數差 ＝ 2.2 － 1 ＝ 1.2 倍。', '乙彩帶（基準量）＝ 60 ÷ 1.2 ＝ 50 公分。'],
    },
    {
      qNum: 15,
      question: '小宇買一顆籃球和一雙球襪，籃球價錢比球襪的 4 倍多 80 元，兩件共花了 980 元，請問籃球是多少元？',
      // (980 - 80) / (1 + 4) = 180 (球襪), 籃球 = 980 - 180 = 800
      calc: () => 800,
      wrong: [180, 720, 820],
      unit: '元',
      hint: '先從 980 元減掉多出來的 80 元，就能算出球襪（1倍）的價錢，別忘了題目最後問的是「籃球」喔！',
      steps: ['先扣掉多出的 80 元：980 － 80 ＝ 900 元。', '倍數和 ＝ 1 ＋ 4 ＝ 5 倍。', '球襪 ＝ 900 ÷ 5 ＝ 180 元。', '籃球 ＝ 980 － 180 ＝ 800 元。'],
    },
  ];
  for (const c of u1Challenge) {
    const ans = c.calc();
    const { options, correctOptionId } = buildChoiceOptions(
      `${ans} ${c.unit}`,
      c.wrong.map((w) => `${w} ${c.unit}`),
      c.qNum
    );
    u1.push(
      makeQuestion({
        id: `MATH-U01-Q0${c.qNum}`,
        subjectId: 'math',
        unitId: 'math-unit-01',
        knowledgePointId: 'math-sum-ratio',
        knowledgePointName: '多步驟兩量和差應用',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: c.question,
        options,
        answer: { correctOptionId },
        hint: c.hint,
        explanation: {
          summary: `依題意調整多餘或缺少的常數後，再用倍數和或差求解，答案為 ${ans} ${c.unit}。`,
          steps: c.steps,
          whyCorrect: `驗算：將結果 ${ans} ${c.unit} 代回題目條件完全符合！`,
          wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '注意題目最後問的是基準量還是比較量，且要先處理多或少的數值。'),
          visualDiagram: { kind: 'math-sum-diff', params: { base: ans, ratio: 1.6, mode: 'sum' }, caption: '畫出線段圖把多出或剪掉的部分標記出來' },
          similarQuestion: {
            prompt: '一枝鋼筆比一枝鉛筆的 3 倍多 10 元，兩枝共 90 元，鉛筆多少元？',
            options: [
              { id: 'A', text: '20 元' },
              { id: 'B', text: '30 元' },
              { id: 'C', text: '70 元' },
              { id: 'D', text: '25 元' },
            ],
            correctOptionId: 'A',
            feedback: '(90 － 10) ÷ (1 ＋ 3) ＝ 20 元，答對了！',
          },
        },
        textbook: '翰林',
        unitName: u1Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-01'] = u1;

  // =========================================================
  // 單元 2：6-1、6-2 圓周率、圓周長
  // =========================================================
  const u2Name = '6-1、6-2：圓周率、圓周長';
  const u2 = [];
  {
    const { options, correctOptionId } = buildChoiceOptions(
      '直徑',
      ['面積', '半徑平方', '扇形角度'],
      1
    );
    u2.push(
      makeQuestion({
        id: 'MATH-U02-Q001',
        subjectId: 'math',
        unitId: 'math-unit-02',
        knowledgePointId: 'math-pi-concept',
        knowledgePointName: '圓周率定義與性質',
        difficulty: 'basic',
        type: 'singleChoice',
        question: '圓周長與哪一個量有固定的倍數關係（大約 3.14 倍）？',
        options,
        answer: { correctOptionId },
        hint: '想想「圓周率」是圓周長除以哪個長度的比值？',
        explanation: {
          summary: '任何大小的圓，圓周長 ÷ 直徑 都會是一個固定的常數，稱為圓周率（約 3.14）。',
          steps: ['圓周率 ＝ 圓周長 ÷ 直徑。', '所以圓周長 ＝ 直徑 × 圓周率。'],
          whyCorrect: '不論圓是大是小，圓周長永遠是直徑的約 3.14 倍。',
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              面積: '圓面積與半徑平方成正比，不是與圓周長固定比值。',
              半徑平方: '半徑平方用於計算圓面積。',
              扇形角度: '角度決定扇形占幾分之幾圓，不是圓的倍數定義。',
            },
            '請記得：圓周長 ＝ 直徑 × 3.14。'
          ),
          visualDiagram: { kind: 'math-circle', params: { diameter: 10 }, caption: '直徑 10 公分的圓展開一圈約 31.4 公分' },
          similarQuestion: {
            prompt: '大圓的圓周率和小圓的圓周率比較，哪一個比較大？',
            options: [
              { id: 'A', text: '一樣大（都約 3.14）' },
              { id: 'B', text: '大圓比較大' },
            ],
            correctOptionId: 'A',
            feedback: '圓周率是固定不變的常數，大小圓都一樣！',
          },
        },
        textbook: '翰林',
        unitName: u2Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // Q2 是非題
  u2.push(
    makeQuestion({
      id: 'MATH-U02-Q002',
      subjectId: 'math',
      unitId: 'math-unit-02',
      knowledgePointId: 'math-pi-concept',
      knowledgePointName: '圓周率定義與性質',
      difficulty: 'basic',
      type: 'trueFalse',
      question: '把一個圓的半徑放大成原來的 2 倍，它的圓周率也會變成原來的 2 倍。',
      options: [
        { id: 'T', text: '正確 (O)' },
        { id: 'F', text: '錯誤 (X)' },
      ],
      answer: { correctOptionId: 'F' },
      hint: '圓周長和直徑同時放大 2 倍時，兩者相除的比值會改變嗎？',
      explanation: {
        summary: '錯誤！圓周率永遠固定約 3.14，只有「圓周長」會變成原來的 2 倍。',
        steps: ['半徑變 2 倍，直徑也變 2 倍，圓周長也變 2 倍。', '圓周率 ＝ 圓周長 ÷ 直徑，分子分母同乘 2，比值不變。'],
        whyCorrect: '圓周率是數學常數，不隨圓的大小而改變。',
        wrongOptionsReason: { T: '半徑變 2 倍時改變的是「圓周長」，不是「圓周率」。' },
        visualDiagram: { kind: 'math-circle', params: { diameter: 12 }, caption: '大小圓的圓周率皆為固定值 π ≈ 3.14' },
        similarQuestion: {
          prompt: '若圓的直徑變成 3 倍，圓周長會變成原來的幾倍？',
          options: [
            { id: 'A', text: '3 倍' },
            { id: 'B', text: '9 倍' },
          ],
          correctOptionId: 'A',
          feedback: '直徑變 3 倍，圓周長也變成 3 倍！',
        },
      },
      textbook: '翰林',
      unitName: u2Name,
      reviewStatus: 'Pending',
      verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
    })
  );

  // Q3-Q6 圓周長基礎計算
  const u2BasicCircles = [
    { qNum: 3, given: 'diameter', val: 10 },
    { qNum: 4, given: 'radius', val: 5 },
    { qNum: 5, given: 'diameter', val: 20 },
    { qNum: 6, given: 'radius', val: 15 },
  ];
  for (const c of u2BasicCircles) {
    const diameter = c.given === 'diameter' ? c.val : c.val * 2;
    const circ = roundTo(diameter * PI, 2);
    const wrong1 = roundTo(c.val * PI, 2);
    const wrong2 = roundTo((diameter / 2) * (diameter / 2) * PI, 2);
    const wrong3 = roundTo(circ + 10, 2);
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(circ)} 公分`,
      [
        `${fmt(wrong1 === circ ? circ * 2 : wrong1)} 公分`,
        `${fmt(wrong2 === circ ? circ + 3.14 : wrong2)} 公分`,
        `${fmt(wrong3)} 公分`,
      ],
      c.qNum
    );
    u2.push(
      makeQuestion({
        id: `MATH-U02-Q00${c.qNum}`,
        subjectId: 'math',
        unitId: 'math-unit-02',
        knowledgePointId: 'math-circumference',
        knowledgePointName: '圓周長計算',
        difficulty: 'basic',
        type: 'singleChoice',
        question: `一個${c.given === 'diameter' ? '直徑' : '半徑'}為 ${c.val} 公分的圓形盤子，圓周長大約是多少公分？（圓周率以 3.14 計算）`,
        options,
        answer: { correctOptionId },
        hint: c.given === 'diameter' ? '圓周長 ＝ 直徑 × 3.14' : '先算直徑＝半徑×2，再乘以 3.14！',
        explanation: {
          summary: `圓周長 ＝ 直徑 × 3.14 ＝ ${diameter} × 3.14 ＝ ${fmt(circ)} 公分。`,
          steps: [
            c.given === 'diameter' ? `題目已給直徑為 ${diameter} 公分。` : `先求直徑：${c.val} × 2 ＝ ${diameter} 公分。`,
            `圓周長 ＝ ${diameter} × 3.14 ＝ ${fmt(circ)} 公分。`,
          ],
          whyCorrect: `代入公式 直徑 × 3.14 得 ${fmt(circ)} 公分。`,
          wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '記得圓周長要用「直徑」乘 3.14，不要直接拿半徑乘 3.14 喔！'),
          visualDiagram: { kind: 'math-circle', params: { diameter }, caption: `直徑 ${diameter} cm → 圓周長 ${fmt(circ)} cm` },
          similarQuestion: {
            prompt: `直徑為 4 公分的圓，圓周長大約是多少公分？`,
            options: [
              { id: 'A', text: '12.56 公分' },
              { id: 'B', text: '6.28 公分' },
              { id: 'C', text: '25.12 公分' },
              { id: 'D', text: '15.7 公分' },
            ],
            correctOptionId: 'A',
            feedback: '4 × 3.14 ＝ 12.56 公分！',
          },
        },
        textbook: '翰林',
        unitName: u2Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // Q7-Q12 進階：反推直徑/半徑與滾輪距離
  const u2Inter = [
    { qNum: 7, type: 'fillBlank', q: '一個圓形花圃的圓周長大約是 62.8 公尺，它的「直徑」大約是多少公尺？（圓周率以 3.14 計算，只填數字）', ans: 20, unit: '公尺', steps: ['直徑 ＝ 圓周長 ÷ 3.14', '62.8 ÷ 3.14 ＝ 20 公尺'] },
    { qNum: 8, type: 'singleChoice', q: '一條長 94.2 公分的繩子剛好圍成一個圓，這個圓的「半徑」大約是多少公分？', ans: 15, wrong: [30, 10, 45], unit: '公分', steps: ['先求直徑 ＝ 94.2 ÷ 3.14 ＝ 30 公分。', '再求半徑 ＝ 30 ÷ 2 ＝ 15 公分。'] },
    { qNum: 9, type: 'singleChoice', q: '腳踏車輪胎的直徑是 50 公分，往前轉動剛好 4 圈，車子大約前進多少公分？', ans: roundTo(50 * PI * 4, 2), wrong: [roundTo(50 * PI, 2), roundTo(25 * PI * 4, 2), 200], unit: '公分', steps: ['轉 1 圈的距離＝圓周長＝ 50 × 3.14 ＝ 157 公分。', '轉 4 圈＝ 157 × 4 ＝ 628 公分。'] },
    { qNum: 10, type: 'singleChoice', q: '大圓直徑 18 公分，小圓半徑 6 公分，大圓周長和小圓周長相差多少公分？', ans: roundTo((18 - 12) * PI, 2), wrong: [roundTo((18 - 6) * PI, 2), roundTo(18 * PI, 2), 12], unit: '公分', steps: ['小圓直徑 ＝ 6 × 2 ＝ 12 公分。', '兩圓直徑差 ＝ 18 － 12 ＝ 6 公分。', '圓周長差 ＝ 6 × 3.14 ＝ 18.84 公分。'] },
    { qNum: 11, type: 'fillBlank', q: '用鐵絲圍成一個半徑 25 公分的圓形呼拉圈，至少需要幾公分長的鐵絲？（填數字）', ans: 157, unit: '公分', steps: ['直徑 ＝ 25 × 2 ＝ 50 公分。', '圓周長 ＝ 50 × 3.14 ＝ 157 公分。'] },
    { qNum: 12, type: 'singleChoice', q: '把正方形內接一個最大的圓（正方形邊長為 10 公分），這個圓的圓周長大約是多少公分？', ans: 31.4, wrong: [40, 15.7, 62.8], unit: '公分', steps: ['正方形內最大的圓，其直徑等於正方形邊長 10 公分。', '圓周長 ＝ 10 × 3.14 ＝ 31.4 公分。'] },
  ];
  for (const item of u2Inter) {
    const { options, correctOptionId } = item.type === 'fillBlank'
      ? { options: [], correctOptionId: '' }
      : buildChoiceOptions(
          `${fmt(item.ans)} ${item.unit}`,
          (item.wrong || [10, 20, 30]).map((w) => `${fmt(w)} ${item.unit}`),
          item.qNum
        );
    u2.push(
      makeQuestion({
        id: `MATH-U02-Q0${String(item.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-02',
        knowledgePointId: 'math-circumference',
        knowledgePointName: '圓周長進階應用',
        difficulty: 'intermediate',
        type: item.type,
        question: item.q,
        options: item.type === 'fillBlank' ? [] : options,
        answer: item.type === 'fillBlank' ? { acceptableText: [fmt(item.ans), `${fmt(item.ans)}${item.unit}`] } : { correctOptionId },
        hint: item.steps[0],
        explanation: {
          summary: `依圓周長與直徑的關係算出答案為 ${fmt(item.ans)} ${item.unit}。`,
          steps: item.steps,
          whyCorrect: `代入公式驗算完全正確。`,
          wrongOptionsReason: item.type === 'fillBlank' ? {} : buildWrongReasons(options, correctOptionId, {}, '記得確認半徑與直徑的 2 倍關係喔！'),
          visualDiagram: { kind: 'math-circle', params: { diameter: 20 }, caption: '直徑 ＝ 圓周長 ÷ 3.14 ＝ 半徑 × 2' },
          similarQuestion: {
            prompt: '圓周長是 31.4 公分的圓，半徑是多少公分？',
            options: [
              { id: 'A', text: '5 公分' },
              { id: 'B', text: '10 公分' },
            ],
            correctOptionId: 'A',
            feedback: '直徑 31.4 ÷ 3.14 ＝ 10，半徑就是 5 公分！',
          },
        },
        textbook: '翰林',
        unitName: u2Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }

  // Q13-Q15 挑戰題
  const u2Chal = [
    {
      qNum: 13,
      q: '一個「半圓形」公園（包含半圓弧線和一條直徑步道），已知直徑是 20 公尺，沿著外圍走一圈的周長是多少公尺？',
      ans: roundTo(20 * PI / 2 + 20, 2), // 31.4 + 20 = 51.4
      wrong: [31.4, 62.8, 41.4],
      unit: '公尺',
      hint: '半圓形的「周長」不只有半圓弧長，還要加上封口的那一條直徑喔！',
      steps: ['半圓弧長 ＝ 20 × 3.14 ÷ 2 ＝ 31.4 公尺。', '再加上一條直徑 20 公尺。', '總周長 ＝ 31.4 ＋ 20 ＝ 51.4 公尺。'],
    },
    {
      qNum: 14,
      q: '一條操場跑道由兩條 50 公尺的直線跑道，以及左右兩個直徑 40 公尺的半圓組成，跑道一圈長多少公尺？',
      ans: roundTo(50 * 2 + 40 * PI, 2), // 100 + 125.6 = 225.6
      wrong: [125.6, 175.6, 265.6],
      unit: '公尺',
      hint: '左右兩個一樣大的半圓合起來剛好就是一個完整的圓！',
      steps: ['兩個半圓合起來是一個直徑 40 公尺的圓，圓周長 ＝ 40 × 3.14 ＝ 125.6 公尺。', '兩條直線 ＝ 50 × 2 ＝ 100 公尺。', '總長 ＝ 125.6 ＋ 100 ＝ 225.6 公尺。'],
    },
    {
      qNum: 15,
      q: '小輪直徑 30 公分、大輪直徑 60 公分，同時在 1884 公分長的筆直跑道滾到底，小輪比大輪多轉了幾圈？',
      ans: Math.round(1884 / (30 * PI) - 1884 / (60 * PI)), // 20 - 10 = 10
      wrong: [20, 5, 30],
      unit: '圈',
      hint: '分別算出大輪與小輪一圈的圓周長，再用總距離 1884 除以各自的一圈長度。',
      steps: ['小輪圓周長 ＝ 30 × 3.14 ＝ 94.2 公分；轉動 1884 ÷ 94.2 ＝ 20 圈。', '大輪圓周長 ＝ 60 × 3.14 ＝ 188.4 公分；轉動 1884 ÷ 188.4 ＝ 10 圈。', '相差 ＝ 20 － 10 ＝ 10 圈。'],
    },
  ];
  for (const c of u2Chal) {
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(c.ans)} ${c.unit}`,
      c.wrong.map((w) => `${fmt(w)} ${c.unit}`),
      c.qNum
    );
    u2.push(
      makeQuestion({
        id: `MATH-U02-Q0${c.qNum}`,
        subjectId: 'math',
        unitId: 'math-unit-02',
        knowledgePointId: 'math-circumference',
        knowledgePointName: '複合圖形圓周長',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: c.q,
        options,
        answer: { correctOptionId },
        hint: c.hint,
        explanation: {
          summary: `計算複合圖形外圍周長時，要確認哪些邊線屬於「外圍」，答案為 ${fmt(c.ans)} ${c.unit}。`,
          steps: c.steps,
          whyCorrect: `各段外圍邊線相加準確無誤。`,
          wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '檢查有沒有忘記加直徑或誤算內部重疊的線段。'),
          visualDiagram: { kind: 'math-circle', params: { diameter: 20 }, caption: '複合圖形周長＝弧線＋外圍直線邊' },
          similarQuestion: {
            prompt: '直徑 10 公分的半圓形周長是多少公分？',
            options: [
              { id: 'A', text: '25.7 公分' },
              { id: 'B', text: '15.7 公分' },
              { id: 'C', text: '31.4 公分' },
              { id: 'D', text: '20.7 公分' },
            ],
            correctOptionId: 'A',
            feedback: '10 × 3.14 ÷ 2 ＋ 10 ＝ 25.7 公分！',
          },
        },
        textbook: '翰林',
        unitName: u2Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-02'] = u2;

  // =========================================================
  // 單元 3：6-3、6-4 扇形弧長與周長
  // =========================================================
  const u3Name = '6-3、6-4：扇形弧長與周長';
  const u3 = [];
  const u3Specs = [
    // basic 6
    { qNum: 1, diff: 'basic', type: 'singleChoice', r: 10, angle: 90, mode: 'fraction', q: '圓心角為 90° 的扇形，是幾分之幾圓？', ansText: '1/4 圓', wrong: ['1/2 圓', '1/3 圓', '1/6 圓'] },
    { qNum: 2, diff: 'basic', type: 'singleChoice', r: 10, angle: 60, mode: 'fraction', q: '一個 1/6 圓的扇形，它的圓心角是多少度？', ansText: '60°', wrong: ['45°', '90°', '120°'] },
    { qNum: 3, diff: 'basic', type: 'singleChoice', r: 10, angle: 180, mode: 'arc' },
    { qNum: 4, diff: 'basic', type: 'singleChoice', r: 8, angle: 90, mode: 'arc' },
    { qNum: 5, diff: 'basic', type: 'trueFalse', r: 10, angle: 120, mode: 'concept', q: '「扇形的周長」只等於扇形的「弧長」，不需要加兩條半徑。' },
    { qNum: 6, diff: 'basic', type: 'singleChoice', r: 12, angle: 60, mode: 'arc' },
    // intermediate 6
    { qNum: 7, diff: 'intermediate', type: 'singleChoice', r: 10, angle: 90, mode: 'perimeter' },
    { qNum: 8, diff: 'intermediate', type: 'singleChoice', r: 12, angle: 120, mode: 'perimeter' },
    { qNum: 9, diff: 'intermediate', type: 'fillBlank', r: 20, angle: 72, mode: 'arc' },
    { qNum: 10, diff: 'intermediate', type: 'singleChoice', r: 15, angle: 120, mode: 'perimeter' },
    { qNum: 11, diff: 'intermediate', type: 'fillBlank', r: 9, angle: 40, mode: 'arc' },
    { qNum: 12, diff: 'intermediate', type: 'singleChoice', r: 10, angle: 270, mode: 'arc' },
    // challenge 3
    { qNum: 13, diff: 'challenge', type: 'singleChoice', r: 10, angle: 270, mode: 'perimeter' },
    { qNum: 14, diff: 'challenge', type: 'singleChoice', r: 10, angle: 90, mode: 'findAngle', q: '一個半徑 10 公分的扇形，已知它的「弧長」是 15.7 公分，請問它的圓心角是多少度？' },
    { qNum: 15, diff: 'challenge', type: 'singleChoice', r: 10, angle: 60, mode: 'leaf', q: '在邊長 10 公分的正方形中，分別以左上和右下頂點為圓心、半徑 10 公分畫兩個 1/4 圓弧，兩弧圍成一片「葉子形狀」，這片葉子的周長是多少公分？' },
  ];

  for (const s of u3Specs) {
    if (s.mode === 'fraction') {
      const { options, correctOptionId } = buildChoiceOptions(s.ansText, s.wrong, s.qNum);
      u3.push(
        makeQuestion({
          id: `MATH-U03-Q00${s.qNum}`,
          subjectId: 'math',
          unitId: 'math-unit-03',
          knowledgePointId: 'math-arc-length',
          knowledgePointName: '圓心角與幾分之幾圓',
          difficulty: s.diff,
          type: s.type,
          question: s.q,
          options,
          answer: { correctOptionId },
          hint: '一個整圓的圓心角是 360°，將圓心角除以 360°（或 360° × 分數）即可！',
          explanation: {
            summary: `整圓是 360°，因此 ${s.angle}° ÷ 360° ＝ ${s.angle === 90 ? '1/4' : '1/6'} 圓。`,
            steps: ['整圓的周角是 360°。', `90°/360° = 1/4；360° × 1/6 = 60°。`],
            whyCorrect: '圓心角占 360° 的比例就是扇形占整圓的比例。',
            wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '記得整圓總度數是 360°，不是 180° 或 100°！'),
            visualDiagram: { kind: 'math-sector', params: { radius: s.r, angle: s.angle }, caption: `圓心角 ${s.angle}° 扇形示意圖` },
            similarQuestion: {
              prompt: '圓心角 120° 的扇形是幾分之幾圓？',
              options: [
                { id: 'A', text: '1/3 圓' },
                { id: 'B', text: '1/4 圓' },
              ],
              correctOptionId: 'A',
              feedback: '120 ÷ 360 ＝ 1/3 圓！',
            },
          },
          textbook: '翰林',
          unitName: u3Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    if (s.mode === 'concept') {
      u3.push(
        makeQuestion({
          id: `MATH-U03-Q00${s.qNum}`,
          subjectId: 'math',
          unitId: 'math-unit-03',
          knowledgePointId: 'math-sector-perimeter',
          knowledgePointName: '扇形周長定義',
          difficulty: 'basic',
          type: 'trueFalse',
          question: s.q,
          options: [
            { id: 'T', text: '正確 (O)' },
            { id: 'F', text: '錯誤 (X)' },
          ],
          answer: { correctOptionId: 'F' },
          hint: '拿一塊披薩想像一下，外圍一圈除了彎彎的弧邊，還有兩條直直的邊喔！',
          explanation: {
            summary: '錯誤！扇形周長 ＝ 弧長 ＋ 半徑 × 2。',
            steps: ['扇形是由「一段弧線」和「兩條半徑」圍成的圖形。', '因此計算周長時，算出弧長後必須再加上 2 條半徑。'],
            whyCorrect: '沒加兩條半徑就只是弧長，不能叫扇形周長。',
            wrongOptionsReason: { T: '漏掉兩條半徑的話，圖形就不是封閉的周長喔！' },
            visualDiagram: { kind: 'math-sector', params: { radius: 10, angle: 120 }, caption: '扇形周長＝綠色弧長＋兩條橘色半徑' },
            similarQuestion: {
              prompt: '半徑 5 公分的 1/4 圓扇形，周長算式末尾還要加上多少？',
              options: [
                { id: 'A', text: '＋ 10（兩條半徑）' },
                { id: 'B', text: '＋ 5（一條半徑）' },
              ],
              correctOptionId: 'A',
              feedback: '兩條半徑 5 × 2 ＝ 10 公分！',
            },
          },
          textbook: '翰林',
          unitName: u3Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    if (s.mode === 'findAngle') {
      const { options, correctOptionId } = buildChoiceOptions('90°', ['45°', '180°', '60°'], 14);
      u3.push(
        makeQuestion({
          id: 'MATH-U03-Q014',
          subjectId: 'math',
          unitId: 'math-unit-03',
          knowledgePointId: 'math-arc-length',
          knowledgePointName: '由弧長反推圓心角',
          difficulty: 'challenge',
          type: 'singleChoice',
          question: s.q,
          options,
          answer: { correctOptionId },
          hint: '先算出整個圓的圓周長，看看 15.7 公分是整個圓周長的幾分之幾！',
          explanation: {
            summary: '整個圓周長為 20 × 3.14 ＝ 62.8 公分，15.7 ÷ 62.8 ＝ 1/4 圓，即 90°。',
            steps: ['整圓周長 ＝ 10 × 2 × 3.14 ＝ 62.8 公分。', '占整圓比例 ＝ 15.7 ÷ 62.8 ＝ 1/4。', '圓心角 ＝ 360° × 1/4 ＝ 90°。'],
            whyCorrect: '弧長占圓周長的比例就等於圓心角占 360° 的比例。',
            wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '先求整圓圓周長（用直徑 20 × 3.14），再算比例。'),
            visualDiagram: { kind: 'math-sector', params: { radius: 10, angle: 90 }, caption: '15.7 ÷ 62.8 ＝ 1/4 圓 → 90°' },
            similarQuestion: {
              prompt: '半徑 10 公分、弧長 31.4 公分的扇形，圓心角是多少度？',
              options: [
                { id: 'A', text: '180°' },
                { id: 'B', text: '90°' },
              ],
              correctOptionId: 'A',
              feedback: '31.4 是 62.8 的一半，所以是 180°！',
            },
          },
          textbook: '翰林',
          unitName: u3Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    if (s.mode === 'leaf') {
      const leafPeri = roundTo((20 * PI) / 2, 2); // 兩條 1/4 圓弧 = 半圓弧 = 31.4
      const { options, correctOptionId } = buildChoiceOptions(
        `${fmt(leafPeri)} 公分`,
        ['15.7 公分', '62.8 公分', '51.4 公分'],
        15
      );
      u3.push(
        makeQuestion({
          id: 'MATH-U03-Q015',
          subjectId: 'math',
          unitId: 'math-unit-03',
          knowledgePointId: 'math-sector-perimeter',
          knowledgePointName: '複合弧線周長問題',
          difficulty: 'challenge',
          type: 'singleChoice',
          question: s.q,
          options,
          answer: { correctOptionId },
          hint: '葉子外圍剛好由「兩段半徑 10 公分的 1/4 圓弧」組成，兩段合起來就是 1/2 圓弧！',
          explanation: {
            summary: '葉子周長 ＝ 2 段 (1/4 圓弧長) ＝ 1/2 圓弧長 ＝ 10 × 2 × 3.14 × 1/2 ＝ 31.4 公分。',
            steps: ['每條弧是半徑 10 公分的 1/4 圓弧。', '兩條弧合起來是半徑 10 公分的 1/2 圓弧。', '葉子周長 ＝ 20 × 3.14 ÷ 2 ＝ 31.4 公分。'],
            whyCorrect: '葉子邊界沒有包含正方形邊長，只有兩條 1/4 圓弧。',
            wrongOptionsReason: buildWrongReasons(options, correctOptionId, {}, '注意葉子的邊只有兩條弧，不包含正方形邊長。'),
            visualDiagram: { kind: 'math-sector', params: { radius: 10, angle: 90 }, caption: '兩段 1/4 弧合起來等於半圓弧 31.4 cm' },
            similarQuestion: {
              prompt: '承上題，若正方形邊長變成 20 公分，這片葉子的周長會變成幾公分？',
              options: [
                { id: 'A', text: '62.8 公分' },
                { id: 'B', text: '31.4 公分' },
              ],
              correctOptionId: 'A',
              feedback: '半徑變 2 倍，葉子周長也變 2 倍成為 62.8 公分！',
            },
          },
          textbook: '翰林',
          unitName: u3Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    // arc / perimeter 精確算式計算
    const diameter = s.r * 2;
    const frac = s.angle / 360;
    const arc = roundTo(diameter * PI * frac, 2);
    const peri = roundTo(arc + s.r * 2, 2);
    const ans = s.mode === 'arc' ? arc : peri;
    const askWhat = s.mode === 'arc' ? '弧長' : '周長';
    const otherWrong = s.mode === 'arc' ? peri : arc;
    const wrongSemi = roundTo(ans + s.r, 2);
    const wrongDouble = roundTo(s.r * PI * frac, 2);
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(ans)} 公分`,
      [`${fmt(otherWrong)} 公分`, `${fmt(wrongSemi)} 公分`, `${fmt(wrongDouble === ans ? ans + 6.28 : wrongDouble)} 公分`],
      s.qNum
    );
    u3.push(
      makeQuestion({
        id: `MATH-U03-Q0${String(s.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-03',
        knowledgePointId: s.mode === 'arc' ? 'math-arc-length' : 'math-sector-perimeter',
        knowledgePointName: s.mode === 'arc' ? '扇形弧長計算' : '扇形周長計算',
        difficulty: s.diff,
        type: s.type,
        question: `半徑 ${s.r} 公分、圓心角 ${s.angle}° 的扇形，它的「${askWhat}」大約是多少公分？（圓周率 3.14${s.type === 'fillBlank' ? '，只填數字' : ''}）`,
        options: s.type === 'fillBlank' ? [] : options,
        answer: s.type === 'fillBlank' ? { acceptableText: [fmt(ans), `${fmt(ans)}公分`] } : { correctOptionId },
        hint: s.mode === 'arc' ? `弧長 ＝ 直徑 (${diameter}) × 3.14 × (${s.angle}/360)` : `先算弧長，再加兩條半徑 (${s.r} × 2)！`,
        explanation: {
          summary: `${askWhat}計算結果為 ${fmt(ans)} 公分。`,
          steps: [
            `占圓比例 ＝ ${s.angle}° ÷ 360° ＝ ${roundTo(frac, 4)} 圓。`,
            `弧長 ＝ ${diameter} × 3.14 × (${s.angle}/360) ＝ ${fmt(arc)} 公分。`,
            ...(s.mode === 'perimeter' ? [`扇形周長 ＝ 弧長 ${fmt(arc)} ＋ 兩條半徑 ${s.r * 2} ＝ ${fmt(peri)} 公分。`] : []),
          ],
          whyCorrect: `公式代入無誤，結果為 ${fmt(ans)} 公分。`,
          wrongOptionsReason: s.type === 'fillBlank' ? {} : buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(otherWrong)} 公分`]: s.mode === 'arc' ? '題目只問「弧長」，不需要加兩條半徑！' : '這是「弧長」，你忘記加上兩條半徑了！',
            },
            '注意區分直徑與半徑，並檢查最後要算弧長還是周長。'
          ),
          visualDiagram: { kind: 'math-sector', params: { radius: s.r, angle: s.angle }, caption: `r=${s.r}cm, θ=${s.angle}° → 弧長 ${fmt(arc)}cm` },
          similarQuestion: {
            prompt: `半徑 ${s.r} 公分、圓心角 ${s.angle}° 的扇形，它的「${s.mode === 'arc' ? '周長' : '弧長'}」是多少公分？`,
            options: [
              { id: 'A', text: `${fmt(s.mode === 'arc' ? peri : arc)} 公分` },
              { id: 'B', text: `${fmt(ans)} 公分` },
            ],
            correctOptionId: 'A',
            feedback: '很棒！弧長與周長概念完全分清楚了！',
          },
        },
        textbook: '翰林',
        unitName: u3Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-03'] = u3;

  // =========================================================
  // 單元 4：7 放大圖、縮小圖、比例尺
  // =========================================================
  const u4Name = '7：放大圖、縮小圖、比例尺';
  const u4 = [];
  const u4Specs = [
    { qNum: 1, diff: 'basic', type: 'singleChoice', q: '一個三角形的三個內角分別是 30°、60°、90°，把它畫成「3 倍放大圖」後，原本 30° 的角會變成幾度？', ans: '30°', wrong: ['90°', '10°', '60°'], kp: 'math-scale-figure', kpName: '放大縮小圖對應角性質' },
    { qNum: 2, diff: 'basic', type: 'singleChoice', q: '長 6 公分、寬 4 公分的長方形，畫成「2 倍放大圖」後，長與寬分別是多少？', ans: '長 12 公分、寬 8 公分', wrong: ['長 8 公分、寬 6 公分', '長 3 公分、寬 2 公分', '長 12 公分、寬 4 公分'], kp: 'math-scale-figure', kpName: '放大圖對應邊計算' },
    { qNum: 3, diff: 'basic', type: 'trueFalse', q: '丙圖是丁圖的 1/3 倍縮小圖，代表丙圖與丁圖的「形狀相同，只是大小不同」。', ans: 'T', kp: 'math-scale-figure', kpName: '相似圖形概念' },
    { qNum: 4, diff: 'basic', type: 'singleChoice', q: '底 8 公分、高 6 公分的直角三角形，它的「1/2 倍縮小圖」的底是多少公分？', ans: '4 公分', wrong: ['16 公分', '2 公分', '6 公分'], kp: 'math-scale-figure', kpName: '縮小圖對應邊計算' },
    { qNum: 5, diff: 'basic', type: 'singleChoice', q: '地圖比例尺「1：1000」表示地圖上 1 公分，相當於實際長度幾公尺？', ans: '10 公尺', wrong: ['100 公尺', '1000 公尺', '1 公尺'], kp: 'math-map-scale', kpName: '比例尺單位換算' },
    { qNum: 6, diff: 'basic', type: 'singleChoice', q: '邊長 5 公分的正方形，畫成「3 倍放大圖」後，放大圖的邊長是多少公分？', ans: '15 公分', wrong: ['8 公分', '45 公分', '25 公分'], kp: 'math-scale-figure', kpName: '放大圖邊長計算' },
    // intermediate 6
    { qNum: 7, diff: 'intermediate', type: 'singleChoice', q: '正方形畫成「3 倍放大圖」後，放大圖的「面積」會變成原圖面積的幾倍？', ans: '9 倍', wrong: ['3 倍', '6 倍', '12 倍'], kp: 'math-scale-figure', kpName: '放大圖面積倍率' },
    { qNum: 8, diff: 'intermediate', type: 'fillBlank', q: '地圖上 A、B 兩地相距 4 公分，已知地圖比例尺為 1：50000，請問 A、B 兩地實際距離是多少「公里」？（只填數字）', ans: '2', kp: 'math-map-scale', kpName: '比例尺實際距離計算' },
    { qNum: 9, diff: 'intermediate', type: 'singleChoice', q: '某條道路實際長 600 公尺，在比例尺 1：20000 的地圖上會畫成幾公分？', ans: '3 公分', wrong: ['30 公分', '0.3 公分', '12 公分'], kp: 'math-map-scale', kpName: '反推地圖長度' },
    { qNum: 10, diff: 'intermediate', type: 'singleChoice', q: '把一個圓的半徑畫成「1/2 倍縮小圖」，縮小後圓的面積是原圖面積的幾分之幾？', ans: '1/4', wrong: ['1/2', '1/8', '1/16'], kp: 'math-scale-figure', kpName: '縮小圖面積倍率' },
    { qNum: 11, diff: 'intermediate', type: 'fillBlank', q: '教室實際長 10 公尺，在設計圖上畫成 5 公分，這張設計圖的比例尺是 1：多少？（只填比值後面的數字）', ans: '200', kp: 'math-map-scale', kpName: '求比例尺比值' },
    { qNum: 12, diff: 'intermediate', type: 'singleChoice', q: '長方形的 2 倍放大圖，面積是原圖的 4 倍，那麼它的「周長」是原圖的幾倍？', ans: '2 倍', wrong: ['4 倍', '8 倍', '1 倍'], kp: 'math-scale-figure', kpName: '周長與面積倍率區分' },
    // challenge 3
    { qNum: 13, diff: 'challenge', type: 'singleChoice', q: '在比例尺「1：25000」的地圖上，一塊長方形公園圖上長 4 公分、寬 2 公分，請問這塊公園的「實際面積」是多少公頃？（1 公頃＝10000 平方公尺）', ans: '50 公頃', wrong: ['5 公頃', '200 公頃', '500 公頃'], kp: 'math-map-scale', kpName: '比例尺與實際面積' },
    { qNum: 14, diff: 'challenge', type: 'singleChoice', q: '同一段兩城鎮的道路，在甲地圖（比例尺 1：10000）上長 12 公分；請問在乙地圖（比例尺 1：30000）上會是幾公分？', ans: '4 公分', wrong: ['36 公分', '6 公分', '3 公分'], kp: 'math-map-scale', kpName: '雙比例尺圖上距離轉換' },
    { qNum: 15, diff: 'challenge', type: 'singleChoice', q: '甲三角形是乙三角形的 2.5 倍放大圖，乙三角形面積是 20 平方公分，甲三角形面積是多少平方公分？', ans: '125 平方公分', wrong: ['50 平方公分', '100 平方公分', '250 平方公分'], kp: 'math-scale-figure', kpName: '小數倍率面積計算' },
  ];

  const u4Details = {
    1: ['放大或縮小只改變邊長，對應角大小完全不變！', '原本 30° 的角仍是 30°。'],
    2: ['長：6 × 2 ＝ 12 公分；寬：4 × 2 ＝ 8 公分。'],
    3: ['放大與縮小圖都維持對應角相等、對應邊成比例，所以形狀相同。'],
    4: ['底：8 × 1/2 ＝ 4 公分。'],
    5: ['1000 公分 ÷ 100 ＝ 10 公尺。'],
    6: ['5 × 3 ＝ 15 公分。'],
    7: ['長變 3 倍、寬變 3 倍，面積倍率＝ 3 × 3 ＝ 9 倍。'],
    8: ['實際距離＝ 4 × 50000 ＝ 200000 公分。', '200000 公分 ＝ 2000 公尺 ＝ 2 公里。'],
    9: ['600 公尺 ＝ 60000 公分。', '圖上長 ＝ 60000 ÷ 20000 ＝ 3 公分。'],
    10: ['邊長(半徑)變 1/2 倍，面積倍率＝ (1/2) × (1/2) ＝ 1/4。'],
    11: ['10 公尺 ＝ 1000 公分。', '5 : 1000 化簡為 1 : 200。'],
    12: ['周長是一維長度，倍率與邊長相同（2 倍）；面積才是 2 × 2 ＝ 4 倍。'],
    13: ['實際長 ＝ 4 × 25000 ＝ 100000 公分 ＝ 1000 公尺。', '實際寬 ＝ 2 × 25000 ＝ 50000 公分 ＝ 500 公尺。', '實際面積 ＝ 1000 × 500 ＝ 500000 平方公尺 ＝ 50 公頃。'],
    14: ['實際距離 ＝ 12 × 10000 ＝ 120000 公分。', '乙地圖長 ＝ 120000 ÷ 30000 ＝ 4 公分。'],
    15: ['面積倍率 ＝ 2.5 × 2.5 ＝ 6.25 倍。', '甲面積 ＝ 20 × 6.25 ＝ 125 平方公分。'],
  };

  for (const s of u4Specs) {
    if (s.type === 'trueFalse') {
      u4.push(
        makeQuestion({
          id: `MATH-U04-Q00${s.qNum}`,
          subjectId: 'math',
          unitId: 'math-unit-04',
          knowledgePointId: s.kp,
          knowledgePointName: s.kpName,
          difficulty: s.diff,
          type: 'trueFalse',
          question: s.q,
          options: [
            { id: 'T', text: '正確 (O)' },
            { id: 'F', text: '錯誤 (X)' },
          ],
          answer: { correctOptionId: s.ans },
          hint: '拿放大鏡看一張照片，形狀會被壓扁嗎？',
          explanation: {
            summary: '正確！放大與縮小圖會維持原來形狀。',
            steps: u4Details[s.qNum],
            whyCorrect: '對應角相等且對應邊成固定比例。',
            wrongOptionsReason: { F: '只要長與寬用相同倍率縮放，形狀就會完全相同。' },
            visualDiagram: { kind: 'math-scale', params: { scale: '1:3' }, caption: '放大縮小保持對應角相等' },
            similarQuestion: {
              prompt: '若只把長方形的「長」變 2 倍，「寬」維持不變，這還是原本的 2 倍放大圖嗎？',
              options: [
                { id: 'A', text: '不是，所有邊都要同乘 2 倍' },
                { id: 'B', text: '是的' },
              ],
              correctOptionId: 'A',
              feedback: '沒錯，所有對應邊長必須乘以相同倍率！',
            },
          },
          textbook: '翰林',
          unitName: u4Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    const { options, correctOptionId } = buildChoiceOptions(s.ans, s.wrong || ['10', '20', '30'], s.qNum);
    u4.push(
      makeQuestion({
        id: `MATH-U04-Q0${String(s.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-04',
        knowledgePointId: s.kp,
        knowledgePointName: s.kpName,
        difficulty: s.diff,
        type: s.type,
        question: s.q,
        options: s.type === 'fillBlank' ? [] : options,
        answer: s.type === 'fillBlank' ? { acceptableText: [s.ans] } : { correctOptionId },
        hint: u4Details[s.qNum][0],
        explanation: {
          summary: `正確答案為 ${s.ans}。`,
          steps: u4Details[s.qNum],
          whyCorrect: '注意單位換算（1公尺=100公分、1公里=100000公分）與面積倍率為邊長倍率的平方！',
          wrongOptionsReason: s.type === 'fillBlank' ? {} : buildWrongReasons(options, correctOptionId, {}, '記得：角度不變、面積變為倍率平方、比例尺要先統一成公分再換算！'),
          visualDiagram: { kind: 'math-scale', params: { scale: '1:25000' }, caption: '比例尺＝圖上距離：實際距離（同單位）' },
          similarQuestion: {
            prompt: '正方形邊長放大 4 倍，它的面積會變成原來的幾倍？',
            options: [
              { id: 'A', text: '16 倍' },
              { id: 'B', text: '4 倍' },
              { id: 'C', text: '8 倍' },
              { id: 'D', text: '12 倍' },
            ],
            correctOptionId: 'A',
            feedback: '4 × 4 ＝ 16 倍！',
          },
        },
        textbook: '翰林',
        unitName: u4Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-04'] = u4;

  // =========================================================
  // 單元 5：8-1、8-2 間隔問題、數形規則
  // =========================================================
  const u5Name = '8-1、8-2：間隔問題、數形規則';
  const u5 = [];
  const u5Specs = [
    { qNum: 1, diff: 'basic', type: 'singleChoice', q: '馬路長 100 公尺，每隔 10 公尺種一棵樹，「兩端都種」，一共需要種幾棵樹？', ans: '11 棵', wrong: ['10 棵', '9 棵', '12 棵'], steps: ['間隔數 ＝ 100 ÷ 10 ＝ 10 個。', '兩端都種：棵數 ＝ 間隔數 ＋ 1 ＝ 11 棵。'], kp: 'math-interval', kpName: '兩端都種間隔問題' },
    { qNum: 2, diff: 'basic', type: 'singleChoice', q: '走廊長 60 公尺，每隔 12 公尺擺一盆花，「兩端都不擺」，一共要擺幾盆花？', ans: '4 盆', wrong: ['5 盆', '6 盆', '3 盆'], steps: ['間隔數 ＝ 60 ÷ 12 ＝ 5 個。', '兩端都不擺：數量 ＝ 間隔數 － 1 ＝ 4 盆。'], kp: 'math-interval', kpName: '兩端都不放間隔問題' },
    { qNum: 3, diff: 'basic', type: 'singleChoice', q: '圓形池塘周長 80 公尺，每隔 10 公尺插一根旗子，封閉圈一共需要幾根旗子？', ans: '8 根', wrong: ['9 根', '7 根', '10 根'], steps: ['封閉圓形（等同只種一端）：數量 ＝ 間隔數 ＝ 80 ÷ 10 ＝ 8 根。'], kp: 'math-interval', kpName: '封閉環狀間隔問題' },
    { qNum: 4, diff: 'basic', type: 'singleChoice', q: '找規律：2、5、8、11、14、( ? )，括號內應該填入哪個數字？', ans: '17', wrong: ['16', '18', '15'], steps: ['後項減前項每次都 ＋3。', '14 ＋ 3 ＝ 17。'], kp: 'math-pattern', kpName: '等差數列規律' },
    { qNum: 5, diff: 'basic', type: 'singleChoice', q: '依序排列彩燈：「紅、黃、藍、綠、紅、黃、藍、綠……」，第 18 盞燈是什麼顏色？', ans: '黃色', wrong: ['紅色', '藍色', '綠色'], steps: ['每 4 盞一循環。', '18 ÷ 4 ＝ 4 餘 2。', '餘數為 2，對應第 2 個「黃色」。'], kp: 'math-pattern', kpName: '週期重複規律' },
    { qNum: 6, diff: 'basic', type: 'trueFalse', q: '將一根長木頭鋸成 5 段，一共需要鋸 5 次。', ans: 'F', steps: ['剪或鋸成 N 段時，切割次數是 N － 1 次。', '鋸成 5 段只需鋸 4 次。'], kp: 'math-interval', kpName: '分段與切割次數' },
    // intermediate
    { qNum: 7, diff: 'intermediate', type: 'fillBlank', q: '沿著跑道一側插了 15 支旗子（頭尾兩端都插），每兩支旗子間隔 6 公尺，這條跑道全長幾公尺？（填數字）', ans: '84', steps: ['兩端都放：間隔數 ＝ 15 － 1 ＝ 14 個。', '全長 ＝ 6 × 14 ＝ 84 公尺。'], kp: 'math-interval', kpName: '由數量反推總長' },
    { qNum: 8, diff: 'intermediate', type: 'singleChoice', q: '用火柴棒排相連的正方形：1 個正方形用 4 根，2 個相連用 7 根，3 個相連用 10 根。排 10 個相連正方形需要幾根火柴棒？', ans: '31 根', wrong: ['40 根', '30 根', '34 根'], steps: ['每多 1 個正方形多 3 根：規則為 3 × n ＋ 1。', 'n ＝ 10 時：3 × 10 ＋ 1 ＝ 31 根。'], kp: 'math-pattern', kpName: '圖形火柴棒數形規律' },
    { qNum: 9, diff: 'intermediate', type: 'singleChoice', q: '小琪從 1 樓走到 4 樓花了 36 秒，用同樣的速度從 1 樓走到 7 樓需要多少秒？', ans: '72 秒', wrong: ['63 秒', '84 秒', '60 秒'], steps: ['1 樓到 4 樓共走 4 － 1 ＝ 3 層樓梯，每層花 36 ÷ 3 ＝ 12 秒。', '1 樓到 7 樓要走 7 － 1 ＝ 6 層。', '12 × 6 ＝ 72 秒。'], kp: 'math-interval', kpName: '爬樓梯層數間隔' },
    { qNum: 10, diff: 'intermediate', type: 'singleChoice', q: '把正方形桌子橫著排成一排，1 張桌子坐 4 人，2 張併排坐 6 人，3 張併排坐 8 人。請問 12 張併排可以坐幾人？', ans: '26 人', wrong: ['48 人', '24 人', '28 人'], steps: ['每多 1 張桌子多 2 人：規則為 2 × n ＋ 2。', '12 張桌子 ＝ 2 × 12 ＋ 2 ＝ 26 人。'], kp: 'math-pattern', kpName: '餐桌座位規律' },
    { qNum: 11, diff: 'intermediate', type: 'fillBlank', q: '在長 120 公尺的街道「兩旁」種樹，每隔 15 公尺種 1 棵，「兩端都種」，一共要準備幾棵樹？（注意是兩旁！填數字）', ans: '18', steps: ['單邊間隔數 ＝ 120 ÷ 15 ＝ 8 個。', '單邊兩端都種 ＝ 8 ＋ 1 ＝ 9 棵。', '兩旁一共 ＝ 9 × 2 ＝ 18 棵。'], kp: 'math-interval', kpName: '雙側植樹間隔問題' },
    { qNum: 12, diff: 'intermediate', type: 'singleChoice', q: '觀察數列：1、4、9、16、25、( ? )，第六個數是多少？', ans: '36', wrong: ['34', '35', '49'], steps: ['這是平方數規律：1×1, 2×2, 3×3, 4×4, 5×5。', '第 6 個是 6 × 6 ＝ 36。'], kp: 'math-pattern', kpName: '平方數形規律' },
    // challenge
    { qNum: 13, diff: 'challenge', type: 'singleChoice', q: '用正方形花片排成空心大正方形外框，如果每邊都排 8 個花片（四個角落共用），總共用了多少個花片？', ans: '28 個', wrong: ['32 個', '24 個', '30 個'], steps: ['每邊 8 個乘以 4 邊 ＝ 32，但 4 個角落被重複算了 1 次。', '32 － 4 ＝ 28 個（或 (8 － 1) × 4 ＝ 28 個）。'], kp: 'math-pattern', kpName: '方陣外框計算' },
    { qNum: 14, diff: 'challenge', type: 'singleChoice', q: '一段路原本每隔 20 公尺設一盞路燈（兩端都設），共設了 16 盞。現在想改成每隔 15 公尺設一盞（兩端仍設），需要重新準備幾盞路燈？', ans: '21 盞', wrong: ['20 盞', '19 盞', '22 盞'], steps: ['全長 ＝ (16 － 1) × 20 ＝ 300 公尺。', '新間隔數 ＝ 300 ÷ 15 ＝ 20 個。', '兩端都設 ＝ 20 ＋ 1 ＝ 21 盞。'], kp: 'math-interval', kpName: '雙重間隔轉換問題' },
    { qNum: 15, diff: 'challenge', type: 'singleChoice', q: '三角形點點圖：第 1 層 1 點、第 2 層共 3 點 (1+2)、第 3 層共 6 點 (1+2+3)……，請問第 8 個三角形點點圖一共有幾個點？', ans: '36 個', wrong: ['28 個', '45 個', '32 個'], steps: ['1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＝ (1 ＋ 8) × 8 ÷ 2 ＝ 36 個。'], kp: 'math-pattern', kpName: '三角數累加規律' },
  ];
  for (const s of u5Specs) {
    if (s.type === 'trueFalse') {
      u5.push(
        makeQuestion({
          id: `MATH-U05-Q00${s.qNum}`,
          subjectId: 'math',
          unitId: 'math-unit-05',
          knowledgePointId: s.kp,
          knowledgePointName: s.kpName,
          difficulty: s.diff,
          type: 'trueFalse',
          question: s.q,
          options: [
            { id: 'T', text: '正確 (O)' },
            { id: 'F', text: '錯誤 (X)' },
          ],
          answer: { correctOptionId: s.ans },
          hint: '試著畫一條線段，切 1 刀變幾段？切 2 刀變幾段？',
          explanation: {
            summary: '錯誤！鋸成 5 段只需要鋸 4 次。',
            steps: s.steps,
            whyCorrect: '切割次數比段數少 1，就像兩端都不種樹。',
            wrongOptionsReason: { T: '最後一段不需要再鋸，因為前面已經切開了！' },
            visualDiagram: { kind: 'math-interval', params: { items: 5, mode: 'cut' }, caption: '5 段木頭只需要 4 個切點' },
            similarQuestion: {
              prompt: '將彩帶剪成 8 段，要剪幾刀？',
              options: [
                { id: 'A', text: '7 刀' },
                { id: 'B', text: '8 刀' },
              ],
              correctOptionId: 'A',
              feedback: '8 － 1 ＝ 7 刀！',
            },
          },
          textbook: '翰林',
          unitName: u5Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    const { options, correctOptionId } = buildChoiceOptions(s.ans, s.wrong || ['10', '20', '30'], s.qNum);
    u5.push(
      makeQuestion({
        id: `MATH-U05-Q0${String(s.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-05',
        knowledgePointId: s.kp,
        knowledgePointName: s.kpName,
        difficulty: s.diff,
        type: s.type,
        question: s.q,
        options: s.type === 'fillBlank' ? [] : options,
        answer: s.type === 'fillBlank' ? { acceptableText: [s.ans] } : { correctOptionId },
        hint: s.steps[0],
        explanation: {
          summary: `正確答案為 ${s.ans}。`,
          steps: s.steps,
          whyCorrect: '分辨清楚間隔數與物件數的＋1、－1或相等關係，或找出數形遞增規律。',
          wrongOptionsReason: s.type === 'fillBlank' ? {} : buildWrongReasons(options, correctOptionId, {}, '記得先畫前 3 項小圖或確認兩端是否放置物品！'),
          visualDiagram: { kind: 'math-interval', params: { items: 6, mode: 'tree' }, caption: '間隔數與物品數量關係圖' },
          similarQuestion: {
            prompt: '長 50 公尺走廊每隔 10 公尺放一張椅子（兩端都放），需要幾張椅子？',
            options: [
              { id: 'A', text: '6 張' },
              { id: 'B', text: '5 張' },
            ],
            correctOptionId: 'A',
            feedback: '50 ÷ 10 ＋ 1 ＝ 6 張！',
          },
        },
        textbook: '翰林',
        unitName: u5Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-05'] = u5;

  // =========================================================
  // 單元 6：8-3、8-4 選擇與組合、和差問題
  // =========================================================
  const u6Name = '8-3、8-4：選擇與組合、和差問題';
  const u6 = [];
  const u6Specs = [
    { qNum: 1, diff: 'basic', type: 'singleChoice', q: '早餐店有 3 種漢堡和 4 種飲料，各選 1 種搭配成一份早餐，一共有幾種不同的組合？', ans: '12 種', wrong: ['7 種', '9 種', '16 種'], steps: ['乘法原理：3 × 4 ＝ 12 種組合。'], kp: 'math-combination', kpName: '乘法原理選擇組合' },
    { qNum: 2, diff: 'basic', type: 'singleChoice', q: '甲、乙兩數的和是 40，兩數的差是 10（甲＞乙），請問「較大數甲」是多少？', ans: '25', wrong: ['15', '30', '20'], steps: ['大數 ＝ (和 ＋ 差) ÷ 2 ＝ (40 ＋ 10) ÷ 2 ＝ 25。'], kp: 'math-sum-diff-solve', kpName: '和差公式求大數' },
    { qNum: 3, diff: 'basic', type: 'singleChoice', q: '甲、乙兩數的和是 40，兩數的差是 10（甲＞乙），請問「較小數乙」是多少？', ans: '15', wrong: ['25', '10', '20'], steps: ['小數 ＝ (和 － 差) ÷ 2 ＝ (40 － 10) ÷ 2 ＝ 15。'], kp: 'math-sum-diff-solve', kpName: '和差公式求小數' },
    { qNum: 4, diff: 'basic', type: 'singleChoice', q: '從 A 鎮到 B 鎮有 2 條路，從 B 鎮到 C 鎮有 5 條路，從 A 經 B 到 C 一共有幾種走法？', ans: '10 種', wrong: ['7 種', '25 種', '8 種'], steps: ['路線搭配：2 × 5 ＝ 10 種走法。'], kp: 'math-combination', kpName: '路線搭配組合' },
    { qNum: 5, diff: 'basic', type: 'singleChoice', q: '兩數的和是 28，差是 6，較小的數是多少？', ans: '11', wrong: ['17', '14', '22'], steps: ['小數 ＝ (28 － 6) ÷ 2 ＝ 22 ÷ 2 ＝ 11。'], kp: 'math-sum-diff-solve', kpName: '和差公式應用' },
    { qNum: 6, diff: 'basic', type: 'trueFalse', q: '有 3 件上衣、2 件褲子和 2 頂帽子，各選 1 件穿搭，共有 3 ＋ 2 ＋ 2 ＝ 7 種穿法。', ans: 'F', steps: ['需要「同時搭配」上衣、褲子與帽子，應該用乘法：3 × 2 × 2 ＝ 12 種。'], kp: 'math-combination', kpName: '多層搭配組合' },
    // intermediate
    { qNum: 7, diff: 'intermediate', type: 'singleChoice', q: '小華和小明共有 86 顆彈珠，小華比小明多 14 顆，小華有幾顆彈珠？', ans: '50 顆', wrong: ['36 顆', '43 顆', '72 顆'], steps: ['小華（大數）＝ (86 ＋ 14) ÷ 2 ＝ 100 ÷ 2 ＝ 50 顆。'], kp: 'math-sum-diff-solve', kpName: '和差生活應用' },
    { qNum: 8, diff: 'intermediate', type: 'fillBlank', q: '有紅、黃、藍、綠 4 位小朋友比賽握手，每兩個人都要握一次手（不能重複），一共會握幾次手？（只填數字）', ans: '6', steps: ['第 1 人握 3 次、第 2 人再握 2 次、第 3 人再握 1 次。', '3 ＋ 2 ＋ 1 ＝ 6 次（或 4 × 3 ÷ 2 ＝ 6）。'], kp: 'math-combination', kpName: '兩人一組組合數' },
    { qNum: 9, diff: 'intermediate', type: 'singleChoice', q: '一個長方形的周長是 48 公分，長比寬多 4 公分，請問它的「寬」是多少公分？', ans: '10 公分', wrong: ['14 公分', '22 公分', '26 公分'], steps: ['長 ＋ 寬 ＝ 周長 ÷ 2 ＝ 48 ÷ 2 ＝ 24 公分。', '寬（小數）＝ (24 － 4) ÷ 2 ＝ 10 公分。'], kp: 'math-sum-diff-solve', kpName: '長方形周長與和差' },
    { qNum: 10, diff: 'intermediate', type: 'singleChoice', q: '從 5 位同學中選出 2 位擔任正、副班長（職務不同，順序有別），一共有幾種選法？', ans: '20 種', wrong: ['10 種', '25 種', '15 種'], steps: ['正班長有 5 種選法，副班長剩 4 種選法。', '5 × 4 ＝ 20 種。'], kp: 'math-combination', kpName: '有順序排列選法' },
    { qNum: 11, diff: 'intermediate', type: 'fillBlank', q: '兩個連續奇數的和是 64（提示：相鄰奇數差為 2），較大的那個奇數是多少？（填數字）', ans: '33', steps: ['兩個連續奇數相差 2，所以和＝64、差＝2。', '大數 ＝ (64 ＋ 2) ÷ 2 ＝ 33。'], kp: 'math-sum-diff-solve', kpName: '隱藏差值和差問題' },
    { qNum: 12, diff: 'intermediate', type: 'singleChoice', q: '書包裡有 10 元硬幣和 5 元硬幣各數枚，若用它們組成「45 元」（每種至少 1 枚），有幾種組合方式？', ans: '4 種', wrong: ['5 種', '3 種', '6 種'], steps: ['列出 10 元個數：(4個10+1個5)、(3個10+3個5)、(2個10+5個5)、(1個10+7個5)，共 4 種。'], kp: 'math-combination', kpName: '幣值湊數列舉組合' },
    // challenge
    { qNum: 13, diff: 'challenge', type: 'singleChoice', q: '姊姊有 120 元，妹妹有 60 元，姊姊要給妹妹多少元之後，姊姊還是比妹妹多 10 元？', ans: '25 元', wrong: ['30 元', '35 元', '20 元'], steps: ['兩人總錢數不變 ＝ 120 ＋ 60 ＝ 180 元。', '最後姊姊比妹妹多 10 元，所以最後姊姊＝ (180 ＋ 10) ÷ 2 ＝ 95 元。', '姊姊要給出 ＝ 120 － 95 ＝ 25 元。'], kp: 'math-sum-diff-solve', kpName: '總和不變移轉和差問題' },
    { qNum: 14, diff: 'challenge', type: 'singleChoice', q: '從數字卡「1、2、3、4」中任選三張排成一個三位數（數字不可重複），而且這個三位數要是「偶數」，共有幾種排法？', ans: '12 種', wrong: ['24 種', '6 種', '18 種'], steps: ['偶數個位只能放 2 或 4（有 2 種選法）。', '百位剩 3 種選法、十位剩 2 種選法。', '2 × 3 × 2 ＝ 12 種。'], kp: 'math-combination', kpName: '條件限制三位數組合' },
    { qNum: 15, diff: 'challenge', type: 'singleChoice', q: '5 支籃球隊進行單循環賽（每兩隊都要打一場），比賽完畢後一共有幾場比賽？', ans: '10 場', wrong: ['20 場', '25 場', '15 場'], steps: ['4 ＋ 3 ＋ 2 ＋ 1 ＝ 10 場（或 5 × 4 ÷ 2 ＝ 10 場）。'], kp: 'math-combination', kpName: '循環賽場次組合' },
  ];
  for (const s of u6Specs) {
    if (s.type === 'trueFalse') {
      u6.push(
        makeQuestion({
          id: `MATH-U06-Q00${s.qNum}`,
          subjectId: 'math',
          unitId: 'math-unit-06',
          knowledgePointId: s.kp,
          knowledgePointName: s.kpName,
          difficulty: s.diff,
          type: 'trueFalse',
          question: s.q,
          options: [
            { id: 'T', text: '正確 (O)' },
            { id: 'F', text: '錯誤 (X)' },
          ],
          answer: { correctOptionId: s.ans },
          hint: '搭配穿搭是一層接一層完成，要用乘法還是加法？',
          explanation: {
            summary: '錯誤！搭配選取步驟必須用乘法：3 × 2 × 2 ＝ 12 種。',
            steps: s.steps,
            whyCorrect: '分步驟完成搭配組合應相乘。',
            wrongOptionsReason: { T: '只有「從 3 件衣服或 2 件裙子擇一」才用加法。' },
            visualDiagram: { kind: 'math-combo', params: { a: 3, b: 2, c: 2 }, caption: '樹狀圖分支搭配：3 × 2 × 2 ＝ 12' },
            similarQuestion: {
              prompt: '2 種主餐配 3 種飲料，共有幾種套餐？',
              options: [
                { id: 'A', text: '6 種' },
                { id: 'B', text: '5 種' },
              ],
              correctOptionId: 'A',
              feedback: '2 × 3 ＝ 6 種！',
            },
          },
          textbook: '翰林',
          unitName: u6Name,
          reviewStatus: 'Pending',
          verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
        })
      );
      continue;
    }

    const { options, correctOptionId } = buildChoiceOptions(s.ans, s.wrong || ['10', '20', '30'], s.qNum);
    u6.push(
      makeQuestion({
        id: `MATH-U06-Q0${String(s.qNum).padStart(2, '0')}`,
        subjectId: 'math',
        unitId: 'math-unit-06',
        knowledgePointId: s.kp,
        knowledgePointName: s.kpName,
        difficulty: s.diff,
        type: s.type,
        question: s.q,
        options: s.type === 'fillBlank' ? [] : options,
        answer: s.type === 'fillBlank' ? { acceptableText: [s.ans] } : { correctOptionId },
        hint: s.steps[0],
        explanation: {
          summary: `計算結果為 ${s.ans}。`,
          steps: s.steps,
          whyCorrect: '和差問題牢記大數=(和+差)÷2、小數=(和-差)÷2；組合問題區分有無順序重複。',
          wrongOptionsReason: s.type === 'fillBlank' ? {} : buildWrongReasons(options, correctOptionId, {}, '記得先確認題目求大數還是小數，或是區分排列組合是否重複！'),
          visualDiagram: { kind: 'math-combo', params: { a: 3, b: 4 }, caption: '和差線段與樹狀組合圖解' },
          similarQuestion: {
            prompt: '兩數和 30、差 8，大數是多少？',
            options: [
              { id: 'A', text: '19' },
              { id: 'B', text: '11' },
            ],
            correctOptionId: 'A',
            feedback: '(30 ＋ 8) ÷ 2 ＝ 19！',
          },
        },
        textbook: '翰林',
        unitName: u6Name,
        reviewStatus: 'Pending',
        verifiedBy: '待逐題人工審核；現有程式檢查不等同內容驗證',
      })
    );
  }
  units['unit-06'] = u6;

  // 數學魔王關 6 題（獨立跨單元翰林六上段考壓軸與公式驗算題，不與單元題目重複）
  const boss = [];
  {
    // B1：5-2/5-3 基準量比較量多步驟「倍少型」考古題（兄妹/兄弟零用錢）
    const totalMoney = 360;
    const lessConst = 20;
    const younger = (totalMoney + lessConst) / (1 + 3); // 95
    const older = totalMoney - younger; // 265
    const diffAns = older - younger; // 170
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(diffAns)} 元`,
      [`${fmt(younger)} 元`, `${fmt(older)} 元`, `${fmt((totalMoney - lessConst) / 4)} 元`],
      101
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q001',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-sum-ratio',
        knowledgePointName: '兩量和差倍少型綜合應用',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `【段考壓軸題】哥哥和弟弟兩個人共有 ${totalMoney} 元，已知哥哥的錢是弟弟的 3 倍少 ${lessConst} 元，請問「哥哥比弟弟多」多少元？`,
        options,
        answer: { correctOptionId },
        hint: `先補上少了的 ${lessConst} 元讓哥哥剛好成為弟弟的完整 3 倍，算出弟弟後再算哥哥，最後相減！`,
        explanation: {
          summary: `補足 ${lessConst} 元得 380 元為弟弟的 4 倍，弟弟有 ${younger} 元、哥哥有 ${older} 元，哥哥比弟弟多 ${diffAns} 元。`,
          steps: [
            `把弟弟當 1 倍量；哥哥是 3 倍少 ${lessConst} 元，故兩人共 (1＋3) 倍少 ${lessConst} 元。`,
            `先補足少掉的錢：弟弟＝ (${totalMoney} ＋ ${lessConst}) ÷ (1 ＋ 3) ＝ ${younger} 元。`,
            `哥哥＝ ${totalMoney} － ${younger} ＝ ${older} 元。`,
            `題目問兩人相差：${older} － ${younger} ＝ ${diffAns} 元。`,
          ],
          whyCorrect: `驗算：95 × 3 － 20 ＝ 265 元；265 ＋ 95 ＝ 360 元，相差 265 － 95 ＝ ${diffAns} 元！`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(younger)} 元`]: '這是弟弟擁有的錢，還沒算出哥哥比弟弟多幾元！',
              [`${fmt(older)} 元`]: '這是哥哥擁有的錢，不是兩人相差金額！',
              [`${fmt((totalMoney - lessConst) / 4)} 元`]: '誤把「少 20 元」再用減法扣除，應該要反過來補回 20 元才對！',
            },
            '注意「少幾元」反推基準量要先「加回」該常數，且最後要看清題意問「多幾元」。'
          ),
          visualDiagram: { kind: 'math-sum-diff', params: { base: younger, ratio: 3, mode: 'sum' }, caption: `基準量（弟 ${younger}）與 3 倍少 ${lessConst} 線段圖` },
          similarQuestion: {
            prompt: '姐姐與妹妹共 250 元，姐姐是妹妹的 2 倍少 20 元，妹妹有幾元？',
            options: [
              { id: 'A', text: '90 元' },
              { id: 'B', text: '160 元' },
              { id: 'C', text: '70 元' },
            ],
            correctOptionId: 'A',
            feedback: '(250 ＋ 20) ÷ (1 ＋ 2) ＝ 90 元，反應超快！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（臺灣國小六上兩量和倍少考古題）',
      })
    );
  }
  {
    // B2：6-1/6-2 圓周長與滾動圈數單位換算題
    const wheelR = 25; // 公分
    const plazaD = 100; // 公尺
    const wheelCircumCm = roundTo(2 * wheelR * PI, 2); // 157 公分
    const plazaCircumCm = roundTo(plazaD * 100 * PI, 0); // 31400 公分
    const turns = roundTo(plazaCircumCm / wheelCircumCm, 0); // 200 圈
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(turns)} 圈`,
      [`${fmt(turns / 10)} 圈`, `${fmt(turns / 2)} 圈`, `${fmt(turns * 2)} 圈`],
      102
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q002',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-circumference',
        knowledgePointName: '圓周長單位換算與滾動圈數',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `一個半徑 ${wheelR} 公分的腳踏車輪，沿著一個直徑 ${plazaD} 公尺的圓形廣場外圍滾動 1 圈（圓周率取 ${PI}），輪子總共轉了幾圈？`,
        options,
        answer: { correctOptionId },
        hint: `先將廣場直徑「${plazaD} 公尺」統一換成公分，再用廣場圓周長 ÷ 車輪圓周長（或直接比直徑：10000 公分 ÷ 50 公分）！`,
        explanation: {
          summary: `廣場周長 ${fmt(plazaCircumCm)} 公分 ÷ 車輪周長 ${fmt(wheelCircumCm)} 公分 ＝ ${turns} 圈。`,
          steps: [
            `統一單位與半徑直徑：車輪直徑＝ ${wheelR} × 2 ＝ 50 公分；廣場直徑＝ ${plazaD} 公尺 ＝ 10000 公分。`,
            `車輪轉一圈長度 ＝ 50 × ${PI} ＝ ${fmt(wheelCircumCm)} 公分。`,
            `廣場一圈總長度 ＝ 10000 × ${PI} ＝ ${fmt(plazaCircumCm)} 公分。`,
            `轉動圈數 ＝ ${fmt(plazaCircumCm)} ÷ ${fmt(wheelCircumCm)} ＝ ${turns} 圈（也可直接計算直徑比 10000 ÷ 50 ＝ ${turns}）。`,
          ],
          whyCorrect: `先換成相同公分單位再相除，可得精確整數 ${turns} 圈。`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(turns / 10)} 圈`]: '單位換算少了一個 0（1 公尺＝100 公分，誤用成 10 公分）或算錯位數！',
              [`${fmt(turns / 2)} 圈`]: '誤把車輪半徑 25 公分當成直徑直接乘，忘記車輪直徑是 2 倍！',
              [`${fmt(turns * 2)} 圈`]: '把廣場直徑跟車輪半徑混用多乘了一倍 2！',
            },
            '牢記「統一單位」以及看清題目給的是半徑還是直徑！'
          ),
          visualDiagram: { kind: 'math-circle', params: { diameter: 50 }, caption: '同單位直徑相除即可消掉圓周率！' },
          similarQuestion: {
            prompt: '若直徑 10 公尺的圓形軌道，讓直徑 50 公分的鐵環沿著滾一圈，鐵環會轉幾圈？',
            options: [
              { id: 'A', text: '20 圈' },
              { id: 'B', text: '2 圈' },
              { id: 'C', text: '200 圈' },
            ],
            correctOptionId: 'A',
            feedback: '10 公尺＝1000 公分，1000 ÷ 50 ＝ 20 圈，神速秒解！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（圓周長滾動距離經典考題）',
      })
    );
  }
  {
    // B3：6-3/6-4 同心複合扇形花圃周長（雙弧長 + 兩側徑差）
    const bigR = 15;
    const smallR = 9;
    const angle = 120;
    const outerArc = roundTo(bigR * 2 * PI * (angle / 360), 2); // 31.4
    const innerArc = roundTo(smallR * 2 * PI * (angle / 360), 2); // 18.84
    const twoSides = (bigR - smallR) * 2; // 12
    const totalPeri = roundTo(outerArc + innerArc + twoSides, 2); // 62.24
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(totalPeri)} 公分`,
      [
        `${fmt(roundTo(outerArc + innerArc, 2))} 公分`,
        `${fmt(roundTo(outerArc + twoSides, 2))} 公分`,
        `${fmt(roundTo(outerArc - innerArc + twoSides, 2))} 公分`,
      ],
      103
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q003',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-sector-perimeter',
        knowledgePointName: '同心複合扇形周長計算',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `一個圓心角 ${angle}°、半徑 ${bigR} 公分的大扇形中，從同一個圓心剪掉半徑 ${smallR} 公分的小扇形後，剩下外圍這道寬度 ${bigR - smallR} 公分的「彎曲彩虹拱門」。這個拱門的總『周長』是多少公分？`,
        options,
        answer: { correctOptionId },
        hint: `沿著彩虹拱門外圍走一圈：共有「大弧線 ＋ 小弧線 ＋ 左右兩條厚度直線」，周長永遠是外圍邊界總和（都要用加的）！`,
        explanation: {
          summary: `大弧長 ${fmt(outerArc)} ＋ 小弧長 ${fmt(innerArc)} ＋ 兩端直線共 ${twoSides} ＝ ${fmt(totalPeri)} 公分。`,
          steps: [
            `算出大扇形弧長 (${angle}° ＝ 1/3 圓)：${bigR} × 2 × ${PI} × (1/3) ＝ ${fmt(outerArc)} 公分。`,
            `算出內側小弧長：${smallR} × 2 × ${PI} × (1/3) ＝ ${fmt(innerArc)} 公分。`,
            `加上左右兩條直邊（各長 ${bigR}－${smallR}＝${bigR - smallR} 公分）：${bigR - smallR} × 2 ＝ ${twoSides} 公分。`,
            `拱門總周長 ＝ ${fmt(outerArc)} ＋ ${fmt(innerArc)} ＋ ${twoSides} ＝ ${fmt(totalPeri)} 公分。`,
          ],
          whyCorrect: `算面積才用大減小，算「周長」時內側剪開處也會形成新的邊界，所以大弧加小弧再加兩側厚邊！`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(roundTo(outerArc + innerArc, 2))} 公分`]: '忘記加上拱門左右兩端切開來的兩條寬度直線邊（共 12 公分）！',
              [`${fmt(roundTo(outerArc + twoSides, 2))} 公分`]: '漏算了內圈那條小扇形弧線邊界！',
              [`${fmt(roundTo(outerArc - innerArc + twoSides, 2))} 公分`]: '錯誤套用「大減小」的面積思維，周長邊界全部都要相加才對！',
            },
            '請用手指沿著圖形邊界繞一圈：外大弧、內小弧和兩邊直邊缺一不可！'
          ),
          visualDiagram: { kind: 'math-sector', params: { radius: bigR, angle }, caption: '複合圖形周長陷阱：內圈邊界也要加進來！' },
          similarQuestion: {
            prompt: '若把兩條同心半圓（180°）環繞出操場彎道外圈，算總周長時兩條彎弧應該相加還是相減？',
            options: [
              { id: 'A', text: '相加（兩條都是外露邊界）' },
              { id: 'B', text: '相減' },
            ],
            correctOptionId: 'A',
            feedback: '完全正確！只要手指摸得到的外露邊界，算周長統統都要相加！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（臺灣國小六上扇形複合周長高頻錯題）',
      })
    );
  }
  {
    // B4：7 比例尺地圖面積計算陷阱題（1:2000 地圖 6cm × 4cm 實際面積）
    const scale = 2000;
    const mapL = 6;
    const mapW = 4;
    const actualLm = (mapL * scale) / 100; // 120 公尺
    const actualWm = (mapW * scale) / 100; // 80 公尺
    const areaSqM = actualLm * actualWm; // 9600 平方公尺
    const wrongLinear = mapL * mapW * (scale / 100); // 480
    const { options, correctOptionId } = buildChoiceOptions(
      `${fmt(areaSqM)} 平方公尺`,
      [`${fmt(wrongLinear)} 平方公尺`, `${fmt(areaSqM / 10)} 平方公尺`, `${fmt(areaSqM * 10)} 平方公尺`],
      104
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q004',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-map-scale',
        knowledgePointName: '比例尺長寬先換算再求面積',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `在比例尺「1：${scale}」的規劃圖上，畫有一塊長 ${mapL} 公分、寬 ${mapW} 公分的長方形操場，請問這座操場的「實際面積」是多少平方公尺？`,
        options,
        answer: { correctOptionId },
        hint: `絕不能先把圖上長×寬後再乘比例尺一次！一定要「先把圖上長與寬分別乘 ${scale} 換成實際公尺，再長×寬」！`,
        explanation: {
          summary: `實際長 ${actualLm} 公尺、寬 ${actualWm} 公尺，實際面積為 ${actualLm} × ${actualWm} ＝ ${areaSqM} 平方公尺。`,
          steps: [
            `先把長、寬各別乘比例尺換算成實際公分再變公尺：`,
            `實際長 ＝ ${mapL} × ${scale} ＝ ${mapL * scale} 公分 ＝ ${actualLm} 公尺。`,
            `實際寬 ＝ ${mapW} × ${scale} ＝ ${mapW * scale} 公分 ＝ ${actualWm} 公尺。`,
            `實際面積 ＝ ${actualLm} × ${actualWm} ＝ ${areaSqM} 平方公尺。`,
          ],
          whyCorrect: `長度比例尺是 1：${scale}，但面積比會變成平方倍（1：${scale * scale}），所以分開先換好實際長寬最不易出錯！`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${fmt(wrongLinear)} 平方公尺`]: '踩中比例尺面積大陷阱！誤將圖上面積 24 平方公分只乘一次比例尺 20 公尺/公分，少了乘兩次的平方倍！',
              [`${fmt(areaSqM / 10)} 平方公尺`]: '公分換公尺（除以 100）時小數點錯位少了一個零！',
              [`${fmt(areaSqM * 10)} 平方公尺`]: '公分換公尺時多補了一個零！',
            },
            '牢記鐵則：比例尺求實際面積時，「先分別還原長和寬的實際公尺數，最後再長×寬」！'
          ),
          visualDiagram: { kind: 'math-scale', params: { scale: `1:${scale}` }, caption: `長度放大 ${scale} 倍 → 面積放大 ${scale}×${scale} 倍` },
          similarQuestion: {
            prompt: '圖上邊長 2 公分的正方形，在 1：500 比例尺下實際邊長 10 公尺，實際面積是多少平方公尺？',
            options: [
              { id: 'A', text: '100 平方公尺' },
              { id: 'B', text: '20 平方公尺' },
            ],
            correctOptionId: 'A',
            feedback: '10 × 10 ＝ 100 平方公尺，再也沒有面積陷阱能騙到你！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（比例尺面積轉換必考陷阱題）',
      })
    );
  }
  {
    // B5：8-1/8-2 雙側兩端擺 vs 單側兩端不擺複合間隔題
    const len = 120;
    const potGap = 5;
    const lanternGap = 6;
    const potsOneSide = len / potGap + 1; // 25
    const totalPots = potsOneSide * 2; // 50
    const lanterns = len / lanternGap - 1; // 19
    const diff = totalPots - lanterns; // 31
    const { options, correctOptionId } = buildChoiceOptions(
      `${diff} 個`,
      [`${potsOneSide - lanterns} 個`, `${totalPots - (lanterns + 2)} 個`, `${totalPots} 個`],
      105
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q005',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-interval-trees',
        knowledgePointName: '雙側與單側混合植樹間隔差',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `一條長 ${len} 公尺的筆直走廊「兩旁」，原本每隔 ${potGap} 公尺放一盆花卉（兩端都要放）；現在同一條走廊改為只在「單側」每隔 ${lanternGap} 公尺掛一盞燈籠（兩端都不掛）。請問原本花卉「總盆數」與燈籠數量相差多少個？`,
        options,
        answer: { correctOptionId },
        hint: `拆成兩題穩穩算：(1) 花卉單邊兩端都放再乘「兩旁」；(2) 燈籠只在「單側」且兩端都不放（間隔數 － 1）！`,
        explanation: {
          summary: `雙旁花卉共 ${totalPots} 盆，單側燈籠為 ${lanterns} 盞，相差 ${totalPots} － ${lanterns} ＝ ${diff} 個。`,
          steps: [
            `花卉間隔數 ＝ ${len} ÷ ${potGap} ＝ 24 個；兩端都放 → 單側 ${potsOneSide} 盆。`,
            `注意題目說走廊「兩旁」：總盆數 ＝ ${potsOneSide} × 2 ＝ ${totalPots} 盆。`,
            `燈籠間隔數 ＝ ${len} ÷ ${lanternGap} ＝ 20 個；兩端都不掛且僅「單側」 → 20 － 1 ＝ ${lanterns} 盞。`,
            `相差數量 ＝ ${totalPots} － ${lanterns} ＝ ${diff} 個。`,
          ],
          whyCorrect: `完全精準掌握「兩端都要(＋1) / 都不要(－1)」及「兩旁(×2) / 單側(×1)」兩個考點陷阱！`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${potsOneSide - lanterns} 個`]: '忘記花卉擺在走廊「兩旁」，漏乘了 2！',
              [`${totalPots - (lanterns + 2)} 個`]: '燈籠「兩端都不掛」要減 1，誤算成了加 1（變 21 盞）！',
              [`${totalPots} 個`]: '誤以為總盆數本身就是題目問的差距！',
            },
            '讀植樹間隔題，第一步先圈關鍵字：「單側/兩旁」與「兩端都種/一端/都不種」。'
          ),
          visualDiagram: { kind: 'math-interval', params: { totalLength: len, interval: potGap, mode: 'both' }, caption: '先算單側間隔數再決定 ±1 與是否乘 2' },
          similarQuestion: {
            prompt: '若 60 公尺道路「兩旁」每隔 10 公尺設路燈（頭尾兩端都不裝），共需裝幾盞？',
            options: [
              { id: 'A', text: '10 盞' },
              { id: 'B', text: '5 盞' },
              { id: 'C', text: '14 盞' },
            ],
            correctOptionId: 'A',
            feedback: '單側 60÷10－1 ＝ 5 盞，兩旁 × 2 ＝ 10 盞，超穩！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（植樹間隔單雙側混合考題）',
      })
    );
  }
  {
    // B6：8-3/8-4 總和不變與「移轉相等」倍差（甲乙 480 公噸搬 30 公噸後相等）
    const totalCargo = 480;
    const moveCargo = 30;
    const origDiff = moveCargo * 2; // 60
    const origA = (totalCargo + origDiff) / 2; // 270
    const origB = totalCargo - origA; // 210
    const { options, correctOptionId } = buildChoiceOptions(
      `${origA} 公噸`,
      [`${origB} 公噸`, `${totalCargo / 2 + moveCargo / 2} 公噸`, `${totalCargo / 2} 公噸`],
      106
    );
    boss.push(
      makeQuestion({
        id: 'MATH-BOSS-Q006',
        subjectId: 'math',
        unitId: 'math-boss',
        knowledgePointId: 'math-sum-difference',
        knowledgePointName: '移動相等總和不變和差問題',
        difficulty: 'challenge',
        type: 'singleChoice',
        question: `甲、乙兩座倉庫原本共有貨物 ${totalCargo} 公噸，現在從甲倉庫搬出 ${moveCargo} 公噸貨物放到乙倉庫後，兩座倉庫的貨物重量剛好「一樣多」。請問甲倉庫「原本」有多少公噸貨物？`,
        options,
        answer: { correctOptionId },
        hint: `方法一：最後兩座一樣多（各 ${totalCargo / 2} 公噸），再把搬出去的 ${moveCargo} 公噸「還給」甲倉庫！方法二：搬給對方 ${moveCargo} 才相等，代表原本相差 ${origDiff} 公噸！`,
        explanation: {
          summary: `最後各為 ${totalCargo / 2} 公噸，將搬出的 ${moveCargo} 公噸加回甲倉庫，原本有 ${origA} 公噸（乙有 ${origB} 公噸）。`,
          steps: [
            `方法一（逆推還原）：總重不變，相等時兩庫各有 ${totalCargo} ÷ 2 ＝ ${totalCargo / 2} 公噸。`,
            `甲倉庫原本比較多（搬走 ${moveCargo} 後才變 ${totalCargo / 2}），所以甲原有 ${totalCargo / 2} ＋ ${moveCargo} ＝ ${origA} 公噸。`,
            `方法二（和差公式）：甲給乙 ${moveCargo} 相等 → 原本差＝ ${moveCargo} × 2 ＝ ${origDiff}；大數甲＝ (${totalCargo}＋${origDiff}) ÷ 2 ＝ ${origA} 公噸。`,
          ],
          whyCorrect: `驗算：甲原有 ${origA}、乙原有 ${origB}（和＝${totalCargo}）；甲搬出 ${moveCargo} 剩 240、乙得 ${moveCargo} 變 240，完全相等！`,
          wrongOptionsReason: buildWrongReasons(
            options,
            correctOptionId,
            {
              [`${origB} 公噸`]: '這是較少的「乙倉庫」原本重量，題目問的是原本較多的甲倉庫！',
              [`${totalCargo / 2 + moveCargo / 2} 公噸`]: '只把原本兩庫相差當成 30 公噸（忘了移動相等要兩倍差 60），算出一半就停住了！',
              [`${totalCargo / 2} 公噸`]: '這是搬運「之後」兩庫一樣多的重量，不是「原本」的重量！',
            },
            '永遠記得檢查題幹時間：「搬運之前（原本）」還是「搬運之後」，並將答案代入題目順算一次！'
          ),
          visualDiagram: { kind: 'math-combo', params: { a: origA, b: origB }, caption: `移多補少線段圖：原本差距 ＝ 移動量 × 2` },
          similarQuestion: {
            prompt: '小豪與小琪共有 100 張卡片，小豪給小琪 8 張後兩人一樣多，小豪原本比小琪多幾張？',
            options: [
              { id: 'A', text: '16 張' },
              { id: 'B', text: '8 張' },
            ],
            correctOptionId: 'A',
            feedback: '恭喜完成六上數學全部魔王挑戰！給自己給對方 8 張才平手，原來差了 8 × 2 ＝ 16 張！',
          },
        },
        textbook: '翰林',
        unitName: '翰林六上數學期末綜合魔王關',
        reviewStatus: 'Pending',
        verifiedBy: '公式程式驗算通過（移動相等和差問題段考經典題）',
      })
    );
  }

  return { units, boss };
}
