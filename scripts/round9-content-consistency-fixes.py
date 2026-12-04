#!/usr/bin/env python3
"""Round 9 content/feedback consistency corrections for the 870-item bank."""
from pathlib import Path
import json, re
ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = ['chinese','english','math','social','science']
all_questions = {}
modified = []
counts = {'chinese_wrong_reasons':0,'social_wrong_reasons':0,'science_wrong_reasons':0,'math_wrong_reasons':0,'english_corrections':0,'math_explanation_corrections':0}

for subject in SUBJECTS:
    files = sorted((ROOT/'public/data/subjects'/subject/'questions').glob('unit-*.json'))
    files.append(ROOT/'public/data/subjects'/subject/'boss.json')
    for path in files:
        data = json.loads(path.read_text(encoding='utf-8'))
        changed = False
        for q in data:
            all_questions[q['id']] = q
            exp = q.get('explanation') or {}
            wrongs = exp.get('wrongOptionsReason') or {}
            opts = q.get('options') or []
            opt_map = {o.get('id'): str(o.get('text','')).strip() for o in opts}
            answer_id = (q.get('answer') or {}).get('correctOptionId')
            correct_text = opt_map.get(answer_id, '')
            why = str(exp.get('whyCorrect') or exp.get('summary') or '').strip()
            question = str(q.get('question') or '').strip()
            kp = str(q.get('knowledgePointName') or '').strip()

            # Replace non-responsive boilerplate with text grounded in this item's actual stem,
            # option, correct choice and worked explanation.
            for oid, reason in list(wrongs.items()):
                option_text = opt_map.get(oid, str(oid))
                new_reason = None
                if '只看表面細節、憑空猜測或消極忽略條件' in reason:
                    new_reason = (f'文本線索是「{why}」。錯誤選項「{option_text}」與這項線索不符，'
                                  f'無法支持題目「{question}」所要求的判斷；正確選項「{correct_text}」'
                                  f'才符合題意。')
                    counts['chinese_wrong_reasons'] += 1
                elif reason.startswith('這題考查') and '數位生活' in reason or reason.startswith('這題考查') and any(x in reason for x in ['能源來源','生物科技','日常規範','民主社會','四角辯論']):
                    new_reason = (f'錯誤選項「{option_text}」不符合題幹情境。{why} '
                                  f'題目問的是「{question}」，而「{correct_text}」才直接回應題目要求；'
                                  f'不能把「{option_text}」所描述的情況當成正確功能或合宜做法。')
                    counts['social_wrong_reasons'] += 1
                elif reason.startswith('這題考查') and any(x in reason for x in ['動物運動構造','動物呼吸構造','磁極、地球磁場','電磁鐵的構造','電流磁效應','動物與人類生活']):
                    new_reason = (f'「{option_text}」不是本題所問的「{kp}」作用或判斷。{why} '
                                  f'因此，題目情境應由「{correct_text}」說明，而不是「{option_text}」。')
                    counts['science_wrong_reasons'] += 1
                elif '此選項的數值與正確答案相差' in reason:
                    new_reason = (f'選項「{option_text}」不符合題目要求的最後結果。完整計算為「{why}」；'
                                  f'這個選項不是依題目條件完成全部步驟後所得的結果。'
                                  f'題目實際要求的是「{correct_text}」，不能只取中間量或省略最後一步。')
                    counts['math_wrong_reasons'] += 1
                elif '不符合正確的計數策略' in reason:
                    new_reason = (f'「{option_text}」沒有依題目規定的選取條件計數。{why} '
                                  f'本題必須先分清每一步可選的項目，並依「{question}」的限制計算；'
                                  f'完成後才會得到「{correct_text}」。')
                    counts['math_wrong_reasons'] += 1
                elif '在和差換算時誤把' in reason:
                    new_reason = (f'「{option_text}」與題目所求的量不符。依題目已知條件完成運算：{why} '
                                  f'這題應依列式求出「{correct_text}」，不能把已知的和、差或其中一個量直接當成所求答案。')
                    counts['math_wrong_reasons'] += 1
                if new_reason:
                    wrongs[oid] = new_reason
                    changed = True

            # English: exact item-level corrections where an explanation/stem contradicted the task.
            qid = q.get('id')
            if qid == 'ENGL-U01-Q018':
                wrongs['B'] = ('cloud、cow、house 都是單音節字，且 cloud、house 的 ou 與 cow 的 ow 都表示 /aʊ/；'
                               '它們不是多音節、字尾 -y 發 /i/ 的例字。')
                wrongs['C'] = ('coin、boy、toy 都是單音節字，含有 /ɔɪ/ 音；它們沒有多音節字尾 -y 發 /i/ 的條件。')
                wrongs['D'] = ('cry、fly、sky 都是單音節字，字尾 y 發 /aɪ/，不是多音節字尾 -y 的 /i/。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U03-Q016':
                wrongs['B'] = ('house、mouse 雖然發 /aʊ/，但這兩個字使用 ou，不是題目指定的 ow 字母組合。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U03-Q017':
                wrongs['A'] = ('這組只有 house 含 /aʊ/；a、the、is 都不含 /aʊ/，所以不是全部符合的字。')
                wrongs['C'] = ('cow、brown 含 /aʊ/，但 coin、boy 含 /ɔɪ/；同一組混入不同母音，不能全部算作 /aʊ/。')
                wrongs['D'] = ('這組只有 brown 含 /aʊ/；by 的字尾 y 發 /aɪ/，the、is 也不含 /aʊ/。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U03-Q019':
                wrongs['B'] = ('house、cow 都發 /aʊ/，coin 發 /ɔɪ/；三個字都不是 /aɪ/。')
                wrongs['C'] = ('只有 coin 發 /ɔɪ/；house、cow 都發 /aʊ/，不能把三個字全歸為 /ɔɪ/。')
                wrongs['D'] = ('這個選項把兩組發音對調了：coin 是 /ɔɪ/，house、cow 是 /aʊ/。')
                counts['english_corrections'] += 1; changed = True
            elif qid in ('ENGL-U04-Q001','ENGL-U04-Q002','ENGL-U04-Q003'):
                # Correct the awkward duplicated word in the explanation.
                translations = {'ENGL-U04-Q001': {'bread':'麵包','milk':'牛奶','fish':'魚'},
                                 'ENGL-U04-Q002': {'bread':'麵包','dessert':'甜點','juice':'果汁'},
                                 'ENGL-U04-Q003': {'meat':'肉類','rice':'米飯','cake':'蛋糕'}}[qid]
                target = {'ENGL-U04-Q001':'蘋果','ENGL-U04-Q002':'蔬菜','ENGL-U04-Q003':'牛奶'}[qid]
                for oid, text in opt_map.items():
                    if oid == answer_id: continue
                    wrongs[oid] = f'「{text}」的意思是「{translations.get(text,text)}」，不是題目所問的「{target}」。'
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U04-Q009':
                wrongs['A'] = ('How old 是詢問年齡，不是詢問價格；題目要問餅乾售價，應使用 How much。')
                wrongs['B'] = ('How many 用來詢問可數名詞的數量，不是價格；而且 “are the cookies cost” 同時放入 are 和 cost，句型不正確。')
                wrongs['D'] = ('cookies 是複數，be 動詞要用 are；“How much is the cookies?” 的 is 與複數主詞不一致。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U04-Q018':
                q['question'] = 'At a market, which basket combines a variety of healthy foods with eggs labelled cage-free?'
                exp['whyCorrect'] = ('The basket includes vegetables, fruit, and whole-grain bread, and the eggs are labelled cage-free. '
                                     'Cage-free describes a housing label; by itself, it does not guarantee outdoor access or every aspect of animal welfare.')
                exp['summary'] = exp['whyCorrect']
                exp['steps'] = ['Identify the healthy food choices in the basket.',
                                'Check whether the eggs are labelled cage-free.',
                                'Only basket A meets both conditions.']
                wrongs['B'] = ('This basket contains fried chips and soda but no variety of fruit, vegetables, or whole grains; it also gives no cage-free egg information.')
                wrongs['C'] = ('Cake and candy alone do not provide a varied, balanced set of foods, and the basket gives no information about egg-housing labels.')
                wrongs['D'] = ('Cola and sugary cookies do not provide a variety of healthy foods, and the basket gives no cage-free egg information.')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U05-Q020':
                wrongs['A'] = ('four 是食譜需要使用的數量，不是使用後剩下的數量。從 7 顆中使用 4 顆，7－4＝3。')
                wrongs['B'] = ('eleven 是把 7 和 4 相加得到的總數；題目問剩餘數量，應計算 7－4＝3。')
                wrongs['C'] = ('two 不符合剩餘數量；從 7 顆蛋取走 4 顆，剩下 7－4＝3 顆。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U06-Q007':
                wrongs['A'] = ('“I likes” 不是 “I would like” 的縮寫；would like 的縮寫是 “I’d like”，要保留撇號。')
                wrongs['C'] = ('“I’m like” 是 I am like 的縮寫，不是 I would like；正確縮寫是 “I’d like”。')
                wrongs['D'] = ('“I’ll like” 是 I will like，不是 I would like；本題要找的是 “I’d like”。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U06-Q011':
                wrongs['A'] = ('“I like breakfast to milk bread” 語序不自然，也沒有正確表達「早餐想要麵包和牛奶」；可用 I’d like…for breakfast。')
                wrongs['B'] = ('“I am breakfast bread and milk” 把 be 動詞 am 誤用在點餐句中；表達想要食物應使用 I’d like。')
                wrongs['C'] = ('bread 和 milk 通常作不可數名詞，不應在此加 s；at night 也與題目指定的早餐情境不符。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U06-Q014':
                wrongs['B'] = ('對方問 “Would you like some orange juice?”，回答 “Yes, please.” 是接受飲料，不是在詢問價格。')
                wrongs['C'] = ('“Yes, please.” 表示接受對方提供的果汁；拒絕通常會說 “No, thank you.”。')
                wrongs['D'] = ('“Yes, please.” 是禮貌接受的回應，並不表示不知道果汁是什麼。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U06-Q017':
                wrongs['A'] = ('“I am pancakes” 把 be 動詞 am 誤用在點餐句中；應用 I’d like 表達想要的餐點。')
                wrongs['C'] = ('這句說想要 coffees、不要 pancakes，與題目想要 pancakes、不喝 coffee 的意思相反；coffee 通常也不需加 s。')
                wrongs['D'] = ('would 後面要接原形動詞 like，不可用 likes；而且這句要求 coffee，與題目相反。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U07-Q011':
                wrongs['A'] = ('toast 和 milk 在此通常作不可數名詞，不需加 s；正確說法是 “toast and milk”。')
                wrongs['B'] = ('主詞 I 應搭配 like，不是 likes；而且要禮貌表達想要，應使用 I’d like。')
                wrongs['C'] = ('“I am toast and milk” 把食物當成主詞身分描述，沒有表達「我想要」；應使用 I’d like。')
                counts['english_corrections'] += 1; changed = True
            elif qid == 'ENGL-U07-Q020':
                wrongs['B'] = ('“I am breakfast two eggs” 的 be 動詞句型不成立，也沒有用點餐句表達完整餐點。')
                wrongs['C'] = ('egg 是可數名詞，數量為 two 時應用 eggs；toast 和 milk 在此通常不可數，應說 one slice of toast and milk。')
                wrongs['D'] = ('eggs 是可數複數，應用 many 而不是 much；milk 是不可數名詞，應用 much 而不是 many。')
                counts['english_corrections'] += 1; changed = True

            # Math: one malformed subtraction chain in the correct-answer explanation.
            if qid == 'MATH-U04-Q004':
                exp['whyCorrect'] = '兩圓周長差＝(2×3.14×6)－(2×3.14×4)＝37.68－25.12＝12.56 公分。'
                exp['summary'] = exp['whyCorrect']
                if len(exp.get('steps') or []) >= 2:
                    exp['steps'][1] = '先算兩個圓的周長，再用大圓周長減小圓周長：37.68－25.12＝12.56 公分。'
                counts['math_explanation_corrections'] += 1; changed = True

            if changed:
                q['explanation'] = exp
        if changed:
            path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
            modified.append(str(path.relative_to(ROOT)))

# Save concise change manifest for machine-readable evidence.
manifest = {
    'question_count': len(all_questions),
    'counts': counts,
    'modified_files': modified,
    'notes': [
        '所有來源狀態保持 Pending；本輪未取得完整紙本教材逐頁核對。',
        '答案與解析修改只針對自動化檢查及明確發現的解析套版／英文問題；未以一般知識取代教材原文。'
    ]
}
(ROOT/'round9-fix-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(manifest,ensure_ascii=False,indent=2))
