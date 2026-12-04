from __future__ import annotations
import json, re, glob, os, collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SUBJECTS = ['chinese', 'english', 'math', 'social', 'science']

NUMBER_RE = re.compile(r'\d+(?:\.\d+)?(?:\s*(?:平方公分|平方公尺|公分|公尺|公里|公克|公斤|元|顆|個|根|度|°|倍|圈|人|盒|分鐘|秒|公升|毫升))?')
EN_WORD_RE = re.compile(r"[A-Za-z]+(?:[-'][A-Za-z]+)?")


def clean(s, limit=160):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    if len(s) > limit:
        return s[:limit].rstrip('，、；：,. ') + '…'
    return s


def answer_text(q):
    options = q.get('options') or []
    ans = q.get('answer') or {}
    if q.get('type') == 'ordering':
        by_id = {o.get('id'): o.get('text', '') for o in options}
        return ' → '.join(by_id.get(x, str(x)) for x in ans.get('orderedIds', []))
    if q.get('type') == 'spelling' or ans.get('acceptableText'):
        return '／'.join(ans.get('acceptableText') or [])
    cid = ans.get('correctOptionId')
    for o in options:
        if o.get('id') == cid:
            return f"{cid}｜{o.get('text','')}"
    return str(cid or '')


def option_review(q):
    if q.get('type') in ['ordering', 'spelling']:
        return []
    ex = q.get('explanation') or {}
    wrong = ex.get('wrongOptionsReason') or {}
    why = clean(ex.get('whyCorrect', ''), 240)
    out = []
    for o in q.get('options') or []:
        oid = o.get('id')
        correct = oid == (q.get('answer') or {}).get('correctOptionId')
        if correct:
            reason = why or '此選項符合題目條件。'
        else:
            reason = clean(wrong.get(oid, ''), 220)
        out.append({'id': str(oid), 'text': clean(o.get('text', ''), 130), 'correct': correct, 'reason': reason})
    return out


def get_reason(q):
    ex = q.get('explanation') or {}
    steps = ex.get('steps') or []
    # Prefer a concrete calculation, relation, or causal statement over a generic "identify the topic" line.
    ranked = []
    for st in steps:
        st = clean(st, 220)
        if not st:
            continue
        score = 0
        if re.search(r'[0-9０-９]', st): score += 3
        if re.search(r'[=＝÷×＋+－\-→]', st): score += 3
        if any(k in st for k in ['因為', '所以', '表示', '代表', '連接', '影響', '需要', '必須', '才能', '形成', '發音', '意指', '說明']): score += 2
        if st.startswith(('先辨認題目考查', '依據題幹條件判斷', '因此應選擇', '因此選擇', '因此答案')): score -= 2
        ranked.append((score, st))
    ranked.sort(key=lambda x: x[0], reverse=True)
    for score, st in ranked:
        if score >= 2:
            return st
    return clean(ex.get('whyCorrect') or ex.get('summary') or (steps[0] if steps else ''), 240)


def classify(q):
    s = q.get('subjectId')
    kp = q.get('knowledgePointName', '')
    core_text = ' '.join([kp, q.get('question', ''), q.get('readingPassage', '')])
    text = ' '.join([core_text, ' '.join(q.get('explanation', {}).get('steps', []))])
    if s == 'math':
        if any(k in text for k in ['圓周', '扇形', '弧長', '半徑', '直徑', '圓心角', '圓周率']): return 'math-geometry'
        if any(k in text for k in ['比例尺', '放大', '縮小', '倍率', '對應邊', '比例一致']): return 'math-scale'
        if any(k in text for k in ['兩量', '和差', '較大數', '較小數', '基準量', '比較量', '倍數差']): return 'math-comparison'
        if any(k in text for k in ['間隔', '標柱', '植樹', '燈', '座位', '直線兩端', '封閉路線']): return 'math-interval'
        if any(k in text for k in ['規律', '數列', '數形', '相鄰項', '循環', '第幾項']): return 'math-pattern'
        if any(k in text for k in ['組合', '選擇', '搭配', '路線', '排列', '配對']): return 'math-combination'
        return 'math-equation'
    if s == 'english':
        kp_lower = kp.lower()
        unit = q.get('unitId', '')
        explicit_phonics = bool(re.search(r'(?i)\b(oi|oy|ou|ow)\b', kp)) or bool(re.search(r'/\s*(?:aɪ|aʊ|ɔɪ|iː|i)\s*/', text))
        explicit_phonics = explicit_phonics or any(k in kp for k in ['字尾 -y', '發音', '辨音', '音節'])
        explicit_phonics = explicit_phonics or (unit in ['english-unit-01', 'english-unit-02', 'english-unit-03'] and any(k in kp for k in ['拼字位置', '拼字分類', '拼讀', '例字', '字尾規則']))
        explicit_phonics = explicit_phonics or (unit == 'english-unit-07' and ('發音' in kp or bool(re.search(r'(?i)/(?:aɪ|aʊ|ɔɪ|i)/', text))))
        if explicit_phonics: return 'english-phonics'
        if q.get('type') == 'listening' or any(k.lower() in text.lower() for k in ['how many', 'how much', 'would like', 'breakfast', 'price', 'eggs', 'menu', 'dialogue', 'meal table']): return 'english-dialogue'
        if any(k in text for k in ['拼字', '字母', '單字', '字彙', '字義', '早餐字彙', '食物字彙', '健康飲食']): return 'english-word'
        return 'english-sentence'
    if s == 'chinese':
        if any(k in text for k in ['筆記', '圖表', '架構', '整理', '比較表', '圖像化']): return 'chinese-organizer'
        if any(k in text for k in ['順序', '事件', '情節', '故事結構', '敘事', '起因', '轉折', '發展']): return 'chinese-timeline'
        if any(k in text for k in ['比較', '相同', '不同', '文體', '小說類型', '古典', '文言', '跨文本']): return 'chinese-compare'
        return 'chinese-evidence'
    if s == 'social':
        # Use the question and knowledge-point wording first. Generic explanation words
        # such as「理由／證據」must not turn every civic judgement into a debate lesson.
        if any(k in core_text for k in ['四角辯論', '辯論會', '反方', '正方', '辯論', '聆聽回應']): return 'social-debate'
        if any(k in core_text for k in ['能源', '風力', '再生能源', '減碳', '節能', '環境影響']): return 'social-energy'
        if any(k in core_text for k in ['科技', '資訊', '生物', '網路', '隱私', '資料', '智慧', 'AI', '倫理', '資訊判讀']): return 'social-technology'
        if any(k in core_text for k in ['規範', '民主', '投票', '多數', '少數', '權利', '權益', '法律', '平等']): return 'social-civic'
        return 'social-judgement'
    if s == 'science':
        if any(k in core_text for k in ['磁', '指北針', '電流', '線圈', '電磁']): return 'science-magnetism'
        if any(k in core_text for k in ['呼吸', '鰓', '氣管', '皮膚呼吸', '二氧化碳', '氧氣', '氣體交換', '肺呼吸', '肺部呼吸', '肺部']): return 'science-breathing'
        if any(k in core_text for k in ['肌肉', '關節', '運動構造', '運動方式', '移動', '飛行', '滑翔', '彎曲手肘', '拉動骨骼']): return 'science-movement'
        if '骨骼' in core_text: return 'science-skeleton'
        return 'science-animal-life'
    return 'general-concept'


def scene_title(kind, kp):
    custom = {
      'math-geometry':'把圓形與扇形拆成可計算的部分',
      'math-scale':'用對應邊與倍率看出縮放關係',
      'math-comparison':'用線段和倍數關係比較兩個量',
      'math-interval':'把「點」和「間隔」分開計數',
      'math-pattern':'沿著變化規律推到指定位置',
      'math-combination':'用分支圖把可能選法列完整',
      'math-equation':'把題目條件轉成算式並驗算',
      'english-phonics':'把字母組合與實際發音連起來',
      'english-dialogue':'從問句與聽到的內容抓出關鍵資訊',
      'english-word':'把英文拼字、字義與選項配對',
      'english-sentence':'把句型中的關鍵位置排清楚',
      'chinese-organizer':'把零散訊息整理成清楚的架構',
      'chinese-timeline':'把事件、原因與結果串成脈絡',
      'chinese-compare':'把文本線索放在同一個比較架構',
      'chinese-evidence':'從題目線索找到支持答案的依據',
      'social-debate':'讓立場、理由與證據形成完整論證',
      'social-energy':'沿著能源來源追蹤使用與環境影響',
      'social-technology':'比較科技用途、風險與應有規範',
      'social-civic':'從公共情境判斷權利、規範與合宜行動',
      'social-judgement':'用題目中的條件檢查公共決策',
      'science-magnetism':'沿著電流與磁場追蹤磁性變化',
      'science-breathing':'追蹤氣體進入、交換與排出的過程',
      'science-movement':'看骨骼、關節與肌肉如何合作',
      'science-skeleton':'看骨骼如何支撐身體並保護重要器官',
      'science-animal-life':'連結動物構造、行為與生活功能',
    }
    return custom.get(kind, f'理解「{kp}」的關鍵關係')


def build_plan(q):
    kind = classify(q)
    subject = q.get('subjectId')
    kp = clean(q.get('knowledgePointName') or '本題概念', 60)
    question = clean(q.get('question'), 170)
    passage = clean(q.get('readingPassage'), 150)
    ex = q.get('explanation') or {}
    why = clean(ex.get('whyCorrect') or ex.get('summary'), 240)
    context_text = ' '.join([kp, q.get('question', ''), why, ' '.join(ex.get('steps', []))])
    summary = clean(ex.get('summary') or why, 180)
    reason = get_reason(q)
    ans = answer_text(q)
    options = option_review(q)
    steps = [clean(x, 220) for x in (ex.get('steps') or []) if clean(x, 220)]

    # Exact numerical facts and worked expressions are sourced only from the question and its explanation.
    numbers = []
    for source in [q.get('question', ''), *steps, ex.get('whyCorrect', '')]:
        for m in NUMBER_RE.findall(str(source or '')):
            m = m.strip()
            if m and m not in numbers:
                numbers.append(m)
    numbers = numbers[:5]
    formulas = [st for st in steps if re.search(r'[=＝÷×＋+－\-]', st)]
    formula = clean(formulas[-1] if formulas else '', 180)

    # English phonics focus is selected from the actual example word / correct option,
    # avoiding incidental letter pairs inside ordinary words such as 'would' or 'sound'.
    pattern = ''
    target_word = ''
    phonics_patterns = []
    phonics_sounds = []
    if subject == 'english' and kind == 'english-phonics':
        correct_id = (q.get('answer') or {}).get('correctOptionId')
        correct_text = next((str(o.get('text', '')) for o in (q.get('options') or []) if o.get('id') == correct_id), '')
        unit = q.get('unitId', '')
        if unit == 'english-unit-01':
            preferred_patterns = ['y']
        elif unit == 'english-unit-02':
            preferred_patterns = ['oi', 'oy']
        elif unit == 'english-unit-03':
            preferred_patterns = ['ou', 'ow']
        else:
            preferred_patterns = []
            kp_patterns = re.findall(r'(?i)\b(oi|oy|ou|ow)\b', kp)
            if kp_patterns: preferred_patterns.extend([x.lower() for x in kp_patterns])
            if '字尾 -y' in kp or '字尾 y' in q.get('question', '') or re.search(r'(?i)(final|ends? with)\s*-?y\b', q.get('question', '')): preferred_patterns.append('y')
            if not preferred_patterns:
                question_text = q.get('question', '')
                if '/aɪ/' in question_text and re.search(r'(?i)(final|ends? with)\s*-?y\b|字尾', question_text):
                    preferred_patterns.append('y')
                elif '/ɔɪ/' in question_text:
                    preferred_patterns.extend(['oi', 'oy'])
                elif '/aʊ/' in question_text:
                    preferred_patterns.extend(['ou', 'ow'])
            if not preferred_patterns:
                # Review or boss phonics questions may identify the grapheme in the selected answer.
                answer_tokens = EN_WORD_RE.findall(correct_text)
                for token in answer_tokens:
                    low = token.lower()
                    detected = next((pat for pat in ['oi', 'oy', 'ou', 'ow'] if pat in low), 'y' if low.endswith('y') else '')
                    if detected:
                        preferred_patterns.append(detected)
                        break
        explicit_word = re.search(r'(?i)(?:單字|word)\s+([A-Za-z]+)', q.get('question', ''))
        candidate_sources = ([explicit_word.group(1)] if explicit_word else []) + [correct_text, q.get('question', ''), *steps, ex.get('whyCorrect', ''), q.get('readingPassage', '')]
        candidate_words = []
        for source in candidate_sources:
            for word in EN_WORD_RE.findall(str(source or '')):
                w = word.strip()
                low = w.lower()
                if len(w) < 3 or low in {'which','word','sound','letter','usually','different','other','contains','choose','group','only','they','what','does','this','that','with','from','have','both','than','your','need','asks','same','has','the','and','for','all','into'}:
                    continue
                if w not in candidate_words: candidate_words.append(w)
        candidates = []
        for w in candidate_words:
            low = w.lower()
            matched = []
            if 'y' in preferred_patterns and low.endswith('y'):
                matched.append('y')
            for pat in ['oi', 'oy', 'ou', 'ow']:
                if pat in preferred_patterns and pat in low:
                    matched.append(pat)
            if matched:
                candidates.append((w, matched))
        if candidates:
            target_word, matched = candidates[0]
            pattern = matched[0]
        else:
            pattern = preferred_patterns[0] if preferred_patterns else ''
        if unit == 'english-unit-01':
            phonics_patterns = ['y']
        else:
            observed = [m.lower() for m in re.findall(r'(?i)\b(oi|oy|ou|ow)\b', context_text)]
            phonics_patterns = list(dict.fromkeys(observed or ([pattern] if pattern else [])))
        allowed_sounds = {'aɪ', 'aʊ', 'ɔɪ', 'i', 'iː'}
        phonics_sounds = list(dict.fromkeys(sound for sound in re.findall(r'/([^/]{1,8})/', context_text) if sound.lower() in allowed_sounds))

    if subject == 'math':
        s1_title, s2_title, s3_title = '先放入題目給的條件', '讓數量關係或圖形關係顯示出來', '計算後回頭檢查答案'
        fact_cards = []
        if numbers:
            fact_cards = [{'label': '題目數值', 'text': '、'.join(numbers[:4]), 'tone': 'blue'}]
        else:
            fact_cards = [{'label': '題目條件', 'text': question, 'tone': 'blue'}]
        if q.get('type') == 'ordering':
            fact_cards.append({'label': '要求', 'text': '按照題目條件排出正確順序', 'tone': 'gold'})
        else:
            fact_cards.append({'label': '求解焦點', 'text': kp, 'tone': 'gold'})
        relation_text = formula or reason or summary
        stage2_cards = [
            {'label': '關係／公式', 'text': relation_text, 'tone': 'purple'},
            {'label': '解題焦點', 'text': kp, 'tone': 'blue'}
        ]
        final_cards = [
            {'label': '答案', 'text': ans or '請依題目條件作答', 'tone': 'green'},
            {'label': '驗算依據', 'text': why or summary, 'tone': 'gold'}
        ]
    elif subject == 'english':
        if kind == 'english-phonics':
            s1_title, s2_title, s3_title = '先鎖定要聽辨的字母或字尾', '把字母組合放回例字中觀察', '用發音規則核對選項'
            fact_cards = [{'label': '字母線索', 'text': pattern or kp, 'tone': 'blue'}, {'label': '題目任務', 'text': question, 'tone': 'gold'}]
            stage2_cards = [{'label': '例字', 'text': target_word or '看題目中的例字', 'tone': 'purple'}, {'label': '發音／規則', 'text': reason or why, 'tone': 'blue'}]
        elif kind == 'english-dialogue':
            s1_title, s2_title, s3_title = '先確認問句要找哪種資訊', '從對話中抓出數量、價格或偏好', '把聽到的內容和選項逐項核對'
            fact_cards = [{'label': '問句焦點', 'text': question, 'tone': 'blue'}]
            if q.get('audioText'):
                fact_cards.append({'label': '聽力原文／語音文字', 'text': clean(q['audioText'], 170), 'tone': 'gold'})
            stage2_cards = [{'label': '關鍵資訊', 'text': reason or why, 'tone': 'purple'}, {'label': '要核對', 'text': '數量、單位、價格或回答是否一致', 'tone': 'blue'}]
        elif kind == 'english-word':
            s1_title, s2_title, s3_title = '看清題目要找的單字或意思', '把拼字與字義配成一組', '用正確配對檢查干擾選項'
            fact_cards = [{'label': '語意任務', 'text': question, 'tone': 'blue'}]
            stage2_cards = [{'label': '字義依據', 'text': reason or why, 'tone': 'purple'}, {'label': '字母／拼字焦點', 'text': kp, 'tone': 'gold'}]
        else:
            s1_title, s2_title, s3_title = '先找問句中的主詞與關鍵詞', '把句型位置和語意連起來', '用完整句意核對答案'
            fact_cards = [{'label': '題目句型', 'text': question, 'tone': 'blue'}, {'label': '學習焦點', 'text': kp, 'tone': 'gold'}]
            stage2_cards = [{'label': '句型依據', 'text': reason or why, 'tone': 'purple'}]
        final_cards = [{'label': '正確答案', 'text': ans or why, 'tone': 'green'}, {'label': '判斷依據', 'text': why, 'tone': 'gold'}]
    elif subject == 'chinese':
        if kind == 'chinese-organizer':
            s1_title, s2_title, s3_title = '先確認要整理哪些訊息', '把重點依關係分組或排序', '檢查整理後是否回應題目'
        elif kind == 'chinese-timeline':
            s1_title, s2_title, s3_title = '找出事件與人物所在情境', '把原因、轉折和結果串起來', '用事件脈絡驗證人物或情節判斷'
        elif kind == 'chinese-compare':
            s1_title, s2_title, s3_title = '確認比較的文本或對象', '把相同與不同的依據放在一起', '只選符合文本證據的比較結論'
        else:
            s1_title, s2_title, s3_title = '先看清題目要求推論什麼', '回到題目或文本找支持線索', '確認答案能被線索支持'
        fact_cards = [{'label': '閱讀任務', 'text': question, 'tone': 'blue'}]
        if passage:
            fact_cards.append({'label': '提供的文本', 'text': passage, 'tone': 'gold'})
        else:
            fact_cards.append({'label': '本題焦點', 'text': kp, 'tone': 'gold'})
        stage2_cards = [{'label': '線索／文本依據', 'text': reason or why, 'tone': 'purple'}, {'label': '判斷方向', 'text': summary, 'tone': 'blue'}]
        final_cards = [{'label': '推論結論', 'text': ans or why, 'tone': 'green'}, {'label': '證據檢查', 'text': why, 'tone': 'gold'}]
    elif subject == 'social':
        if kind == 'social-debate':
            s1_title, s2_title, s3_title = '先辨認議題與各方立場', '連結主張、理由、證據與回應', '檢查結論是否兼顧理性討論'
        elif kind == 'social-energy':
            s1_title, s2_title, s3_title = '先辨認能源來源與使用情境', '追蹤優點、限制及環境影響', '用條件判斷最合理的選擇'
        elif kind == 'social-technology':
            s1_title, s2_title, s3_title = '先看科技用在哪個生活情境', '同時檢查效益、風險與規範', '選擇兼顧使用與權益的做法'
        elif kind == 'social-civic':
            s1_title, s2_title, s3_title = '先看清公共情境中的衝突', '套用規範、權利與民主原則', '檢查做法是否尊重相關人的權益'
        else:
            s1_title, s2_title, s3_title = '先拆出情境中的關鍵問題', '用課堂概念比較不同做法', '回到情境確認選擇的理由'
        fact_cards = [{'label': '情境', 'text': question, 'tone': 'blue'}, {'label': '概念焦點', 'text': kp, 'tone': 'gold'}]
        stage2_cards = [{'label': '判斷原則', 'text': reason or why, 'tone': 'purple'}, {'label': '應注意', 'text': summary, 'tone': 'blue'}]
        final_cards = [{'label': '合理做法／結論', 'text': ans or why, 'tone': 'green'}, {'label': '理由', 'text': why, 'tone': 'gold'}]
    elif subject == 'science':
        if kind == 'science-magnetism':
            s1_title, s2_title, s3_title = '先標出磁鐵、導線或指北針', '追蹤電流方向與磁性如何改變', '用觀察結果確認磁作用'
        elif kind == 'science-breathing':
            s1_title, s2_title, s3_title = '先找出動物或實驗中的呼吸構造', '追蹤氣體進出或交換的線索', '用構造功能解釋觀察結果'
        elif kind == 'science-movement':
            s1_title, s2_title, s3_title = '先找出參與動作的身體構造', '看骨骼、關節與肌肉如何分工', '用構造功能解釋動作'
        elif kind == 'science-skeleton':
            s1_title, s2_title, s3_title = '先辨認骨骼在身體的位置', '連結支撐身體與保護器官的功能', '用骨骼功能核對題目情境'
        else:
            s1_title, s2_title, s3_title = '先觀察動物特徵或生活情境', '連結構造、行為與實際功能', '用科學線索核對推論'
        fact_cards = [{'label': '觀察對象／情境', 'text': question, 'tone': 'blue'}, {'label': '構造或概念', 'text': kp, 'tone': 'gold'}]
        stage2_cards = [{'label': '作用／實驗依據', 'text': reason or why, 'tone': 'purple'}, {'label': '觀察重點', 'text': summary, 'tone': 'blue'}]
        final_cards = [{'label': '科學結論', 'text': ans or why, 'tone': 'green'}, {'label': '證據', 'text': why, 'tone': 'gold'}]
    else:
        s1_title, s2_title, s3_title = '先讀懂題目條件', '連結關鍵概念', '用理由核對答案'
        fact_cards = [{'label': '題目', 'text': question, 'tone': 'blue'}]
        stage2_cards = [{'label': '概念依據', 'text': reason or why, 'tone': 'purple'}]
        final_cards = [{'label': '答案', 'text': ans or why, 'tone': 'green'}]

    def clean_cards(cards):
        out=[]
        seen_text=set()
        for c in cards:
            t=clean(c.get('text',''), 210)
            # Avoid drawing the same explanation twice under two different labels.
            if t and t not in seen_text:
                out.append({'label': c['label'], 'text': t, 'tone': c.get('tone','blue')})
                seen_text.add(t)
        return out[:3]

    conclusion = clean(f'核對答案：{ans}。{why or summary}', 240)
    stages = [
      {'title': s1_title, 'narration': clean(question, 180), 'nodes': clean_cards(fact_cards)},
      {'title': s2_title, 'narration': clean(reason or why, 220), 'nodes': clean_cards(stage2_cards)},
      {'title': s3_title, 'narration': conclusion, 'nodes': clean_cards(final_cards)},
    ]
    plan = {
      'scene': kind,
      'title': scene_title(kind, kp),
      'concept': kp,
      'stages': stages,
      'answerText': clean(ans, 220),
      'formula': formula if subject == 'math' else '',
      'mathValues': numbers if subject == 'math' else [],
      'phonicsPattern': pattern if subject == 'english' else '',
      'phonicsPatterns': phonics_patterns if subject == 'english' else [],
      'phonicsWord': target_word if subject == 'english' else '',
      'phonicsSound': phonics_sounds[0] if len(phonics_sounds) == 1 else '',
      'phonicsSounds': phonics_sounds if subject == 'english' else [],
      'audioText': str(q.get('audioText', '') or ''),
      'optionReview': option_review(q),
    }
    return plan


counts = collections.Counter()
updated = 0
for subject in SUBJECTS:
    base = os.path.join(ROOT, 'public', 'data', 'subjects', subject)
    files = sorted(glob.glob(os.path.join(base, 'questions', 'unit-*.json')))
    boss = os.path.join(base, 'boss.json')
    if os.path.exists(boss): files.append(boss)
    for file in files:
        with open(file, 'r', encoding='utf-8') as f:
            data = json.load(f)
        changed = False
        for q in data:
            plan = build_plan(q)
            q['learningAnimation'] = plan
            counts[plan['scene']] += 1
            updated += 1
            changed = True
        if changed:
            with open(file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
                f.write('\n')

print(json.dumps({'updatedQuestions': updated, 'sceneCounts': dict(counts)}, ensure_ascii=False, indent=2))
