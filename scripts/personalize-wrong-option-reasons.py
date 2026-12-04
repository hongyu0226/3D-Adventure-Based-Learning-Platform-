#!/usr/bin/env python3
"""Replace low-information Chinese/Math distractor boilerplate with option-specific explanations.

Only uses the existing question, answer, hint and explanation fields. It does not
change question wording, correct answers, source metadata or curriculum review state.
"""
from pathlib import Path
import json, re, math, hashlib

ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = ['chinese', 'english', 'math', 'social', 'science']


def clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def stable_pick(items, key):
    digest = hashlib.sha1(key.encode('utf-8')).digest()
    return items[int.from_bytes(digest[:4], 'big') % len(items)]


def num_values(text):
    out = []
    for m in re.finditer(r'(?<![\w])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?', str(text or '')):
        try:
            out.append(float(m.group(0).replace(',', '')))
        except ValueError:
            pass
    return out


def option_num(text):
    vals = num_values(text)
    return vals[0] if vals else None


def fmt_num(n):
    if n is None:
        return ''
    if abs(n - round(n)) < 1e-9:
        return str(int(round(n)))
    return f'{n:.4f}'.rstrip('0').rstrip('.')


def has_any(text, words):
    return any(w in text for w in words)


def chinese_reason(q, opt, correct):
    stem = clean(q.get('question'))
    kp = clean(q.get('knowledgePointName')) or '本題知識點'
    hint = clean(q.get('hint'))
    why = clean(q.get('explanation', {}).get('whyCorrect')) or clean(q.get('explanation', {}).get('summary'))
    wrong = clean(opt.get('text'))
    right = clean(correct.get('text'))
    source = clean(q.get('source', {}).get('unit'))
    ctx = clean(q.get('readingPassage'))
    key = f"{q.get('id')}|{opt.get('id')}"

    # Identify the distractor's actual misconception instead of merely saying it is unrelated.
    if has_any(wrong, ['猜答案', '直接猜', '先選定', '憑直覺', '傳聞', '人物外表', '先入為主', '不看現場']):
        variants = [
            f'「{wrong}」是先決定結論再找理由，推理順序顛倒了。這題要先確認可查證的線索；{why}',
            f'這個選項把未驗證的猜測當成證據。題目考的是「{kp}」，判斷必須由線索出發，而不是採用「{wrong}」這種先入為主的做法；{why}',
        ]
        return stable_pick(variants, key)

    if has_any(wrong, ['修改紀錄', '扭曲證據', '保留矛盾', '忽略證據', '跳過所有', '不理會', '只聽一個', '把猜測當成事實']):
        variants = [
            f'「{wrong}」沒有檢驗證據，反而先忽略或改動資料，會讓結論失去可信度。遇到這題的情境，應以可核對的資訊修正想法；{why}',
            f'此選項的問題不是資料不足，而是處理資料的方法不可靠：「{wrong}」會遮蔽或扭曲線索。{why}',
        ]
        return stable_pick(variants, key)

    if has_any(wrong, ['注音表', '字體大小', '頁面顏色', '目錄頁數', '裝飾', '插圖多寡', '排版', '字體顏色']):
        return f'「{wrong}」處理的是版面或外觀，不能解決題目要求的「{kp}」。這一題需要整理內容本身的資訊；{why}'

    if has_any(wrong, ['全部都', '所有可能', '一定代表', '保證', '永遠', '完全不可能', '唯一原因']):
        return f'「{wrong}」把判斷說得過於絕對，超出目前線索能支持的範圍。{why}；有支持證據可以提高可信度，但不能因此抹去仍待查證的可能。'

    # Factual retrieval: person, age, time, place, author, number or event detail.
    if has_any(stem, ['幾歲', '幾位', '多少', '哪一位', '誰是', '作者是誰', '何時', '哪裡', '哪一個歷史時期', '哪一課']) or has_any(kp, ['人物', '作者', '家庭背景', '事件地點', '數量', '歷史背景', '職業辨識']):
        if re.search(r'\d', wrong) or has_any(stem, ['誰', '哪裡', '哪一位', '作者', '幾歲', '幾位', '多少']):
            return f'「{wrong}」是另一個人物／時間／地點／數量線索，不能直接代替題目指定的那項資料。本題限定的是「{stem}」；可核對的內容是「{why}」，所以這個選項與題目所問的細節不一致。'
        return f'這個選項把「{wrong}」當成題目所找的資料，但題幹鎖定的是「{stem}」。依照故事／資料中的關鍵線索：{why}；不能用另一項相關資訊取代題目指定的內容。'

    if has_any(stem, ['順序', '接著', '之後', '先做', '最後', '過程']) or has_any(kp, ['事件順序', '表演順序', '情節發展', '事件起因', '故事結構', '敘事結構']):
        return f'「{wrong}」沒有符合題目要求的事件先後或步驟位置。判斷順序時要把前因、操作和結果分開核對；本題的關鍵脈絡是「{why}」，因此不能把「{wrong}」放在這個位置。'

    if has_any(stem, ['原因', '為何', '為什麼', '主要原因', '理由']) or has_any(kp, ['因果', '原因', '弱點', '工作挑戰', '行為後果', '能力推論']):
        return f'「{wrong}」沒有說明題目所問的真正原因，容易把另一個現象、結果或不相關條件當成原因。這題的因果關係應依據「{why}」判斷，而不是只因為「{wrong}」看起來也與情境有關。'

    if has_any(stem, ['心情', '情緒', '態度', '特質', '性格', '心意', '動機']) or has_any(kp, ['人物心理', '受挫與情緒', '情緒轉折', '人物心意', '父親態度', '人物動機', '人物推論', '人物關係']):
        return f'「{wrong}」與題目要判斷的人物心理／態度不相符，不能只靠單一字眼或想像推測。應回到人物當時的言行與情境；{why}'

    if has_any(stem, ['哪一種語言形式', '文學類型', '文本', '文體', '敘事觀點', '修辭', '寫作技巧']) or has_any(kp, ['文體', '文本', '小說類型', '古典詩文', '修辭', '敘事觀點', '寫作技巧', '語言特色']):
        return f'「{wrong}」混淆了文本的形式／表現方式與本題要辨認的「{kp}」。判斷時要看作品實際採用的語言、敘述方式或表達功能；題目依據是「{why}」，不是「{wrong}」所指的類別。'

    if has_any(stem, ['比較', '相同處', '差異', '不同']) or has_any(kp, ['比較', '跨文本', '綜合比較', '共通情感']):
        return f'「{wrong}」沒有用相同的比較基準檢視兩個對象，容易只抓到單一細節或把不同面向混在一起。這題要比較的是「{kp}」；應依「{why}」找出能同時解釋兩者的依據。'

    if has_any(stem, ['如何', '怎麼做', '哪種做法', '最適合', '應該', '應如何', '哪種態度', '怎樣處理']) or has_any(kp, ['策略', '閱讀', '修訂', '方法', '推理態度', '問題解決', '文化尊重']):
        # Explicitly diagnose the distractor's action.
        if has_any(wrong, ['只', '不', '忽略', '跳過', '混在', '平均', '立刻', '直接', '一口咬定']):
            return f'採用「{wrong}」會漏掉題目要求的檢查步驟，或把不同資訊不加分辨地處理。這題真正要練習的是「{kp}」；{why}'
        return f'「{wrong}」沒有完成題目要求的那個動作：它著重在另一件事，卻未處理「{kp}」的核心。依題幹情境，判斷依據是「{why}」。'

    # Textual evidence / interpretation / general Chinese curriculum content.
    if ctx:
        excerpt = ctx[:72] + ('…' if len(ctx) > 72 else '')
        return f'把「{wrong}」放回文章情境，仍無法由文本找到相應依據。閱讀時應先核對這段內容：「{excerpt}」；本題要抓住「{kp}」的重點，{why}'
    if hint:
        return f'選項「{wrong}」忽略了本題提示中的關鍵限制。提示要求留意：「{hint}」；再對照題目所考的「{kp}」，便會發現「{why}」才是能支持判斷的線索。'
    return f'「{wrong}」只碰到題目的部分情境，卻沒有回答「{stem}」真正要確認的「{kp}」。判斷依據是「{why}」；因此不能用這個選項取代題目要求的答案。'


def close(a, b):
    return a is not None and b is not None and abs(a-b) <= max(0.015, abs(b)*0.001)


def math_context(q):
    stem = clean(q.get('question'))
    why = clean(q.get('explanation', {}).get('whyCorrect'))
    kp = clean(q.get('knowledgePointName'))
    vals = num_values(stem)
    pi = 3.14
    p = re.search(r'π\s*[=＝]\s*(\d+(?:\.\d+)?)', stem)
    if p: pi = float(p.group(1))
    d_m = re.search(r'直徑\s*([0-9]+(?:\.[0-9]+)?)', stem)
    r_m = re.search(r'半徑\s*([0-9]+(?:\.[0-9]+)?)', stem)
    d = float(d_m.group(1)) if d_m else None
    r = float(r_m.group(1)) if r_m else None
    if d is None and r is not None: d = 2*r
    if r is None and d is not None: r = d/2
    angle_m = re.search(r'(\d+(?:\.\d+)?)\s*°', stem)
    angle = float(angle_m.group(1)) if angle_m else None
    turns_m = re.search(r'(\d+(?:\.\d+)?)\s*圈', stem)
    turns = float(turns_m.group(1)) if turns_m else None
    circ = pi*d if d is not None else None
    arc = circ*angle/360 if circ is not None and angle is not None else None
    sector_perim = arc + 2*r if arc is not None and r is not None else None
    return {'stem':stem,'why':why,'kp':kp,'numbers':vals,'pi':pi,'d':d,'r':r,'angle':angle,'turns':turns,'circ':circ,'arc':arc,'sector_perim':sector_perim}


def ratio_context(stem):
    # Cases like "乙是甲的 1.4 倍" or "第二箱是第一箱的 0.8 倍".
    m = re.search(r'的\s*([0-9]+(?:\.[0-9]+)?)\s*倍', stem)
    if not m: return None
    factor = float(m.group(1))
    nums = num_values(stem)
    total_match = re.search(r'(?:共|合計|共有|總共)\s*([0-9]+(?:\.[0-9]+)?)', stem)
    total = float(total_match.group(1)) if total_match else None
    if total is not None and ('第一箱有幾' in stem or '第一箱有多少' in stem or '甲有幾' in stem or '基準量' in stem):
        base = total/(1+factor)
        compare = base*factor
        return {'factor':factor,'base':base,'compare':compare,'total':total,'sum':total,'difference':abs(base-compare)}
    # First number before the multiplier is typically the known base amount.
    base = nums[0] if nums else None
    if base is None: return {'factor':factor}
    compare = base*factor
    return {'factor':factor,'base':base,'compare':compare,'sum':base+compare,'difference':abs(compare-base)}


def math_reason(q, opt, correct):
    c = math_context(q)
    stem, why, kp = c['stem'], c['why'], c['kp']
    wrong = clean(opt.get('text'))
    right = clean(correct.get('text'))
    wnum = option_num(wrong)
    rnum = option_num(right)
    key = f"{q.get('id')}|{opt.get('id')}"
    ratio = ratio_context(stem)

    # Ratio / sum / difference tasks: distinguish base, comparison amount, total and gap.
    if ratio and wnum is not None:
        base, compare = ratio.get('base'), ratio.get('compare')
        task_sum = has_any(stem, ['合計', '共有', '總共', '兩件商品合計', '兩人共有'])
        task_diff = has_any(stem, ['多幾', '多多少', '相差', '差多少', '多出'])
        if compare is not None and close(wnum, compare):
            if task_sum:
                return f'「{wrong}」只算出倍率比較量（{fmt_num(base)}×{fmt_num(ratio["factor"])}＝{fmt_num(compare)}），漏掉題目中原有的基準量 {fmt_num(base)}。合計還要把兩份數量相加：{why}'
            if task_diff:
                return f'「{wrong}」是較大／比較量本身，不是兩者相差的部分。題目問的是差額，應再扣除基準量 {fmt_num(base)}；{why}'
            return f'「{wrong}」算到的是倍率後的比較量，尚未完成題目要求的「{stem}」。接著應依要求求和、求差或反推基準量；{why}'
        if base is not None and close(wnum, base):
            if task_sum:
                return f'「{wrong}」只是題目直接給出的基準量，還沒把另一份按 {ratio["factor"]} 倍計算的數量加進來。先求比較量，再合計兩者；{why}'
            if task_diff:
                return f'「{wrong}」照抄了基準量，卻沒有計算比較量比它多出的部分。差額要用基準量與倍率結果相減；{why}'
        if ratio.get('sum') is not None and close(wnum, ratio['sum']) and task_diff:
            return f'「{wrong}」把兩份數量相加成總量，但題目問的是「多多少」，不是「共有多少」。應從比較量中扣除基準量；{why}'
        if ratio.get('difference') is not None and close(wnum, ratio['difference']) and task_sum:
            return f'「{wrong}」只算出兩個數量的差，卻沒有求出題目要求的合計。總量應把基準量和倍率後的比較量相加；{why}'
        return f'這個數值「{wrong}」沒有同時符合題目給的基準量與 {ratio["factor"]} 倍關係。先用基準量乘倍率求比較量，再依題目要求取合計或差額；完整列式是：{why}'

    # Circle, arc and sector questions.
    if any(w in kp for w in ['圓周', '半徑', '直徑', '弧長', '扇形', '輪子', '圓形']) or has_any(stem, ['圓周長', '扇形', '圓形', '輪子', '幾圈', '轉一圈', '外弧']):
        if wnum is not None:
            if c['turns'] and c['circ'] is not None and c['turns'] > 1 and close(wnum, c['circ']):
                return f'「{wrong}」只是一圈的圓周長（{fmt_num(c["circ"])} 公分／公尺），但題目要求走 {fmt_num(c["turns"])} 圈；還要把一圈的距離乘上圈數。{why}'
            if c['d'] is not None and c['r'] is not None:
                if has_any(stem, ['半徑是多少', '求半徑', '半徑？']) and close(wnum, c['d']):
                    return f'「{wrong}」是先反求出的直徑，不是半徑。直徑還要除以 2 才能得到半徑；{why}'
                if has_any(stem, ['直徑是多少', '求直徑', '直徑？']) and close(wnum, c['r']):
                    return f'「{wrong}」仍是半徑，題目要的是直徑；直徑必須取半徑的 2 倍。{why}'
                if has_any(stem, ['半徑是多少', '求半徑', '半徑？']) and close(wnum, c['r']*2):
                    return f'「{wrong}」把直徑當成半徑了。半徑是直徑的一半，求出直徑後還要再除以 2；{why}'
            if c['arc'] is not None and c['circ'] is not None:
                if has_any(stem, ['弧長']) and close(wnum, c['circ']):
                    return f'「{wrong}」是整個圓的圓周長，沒有依圓心角取出扇形所占的比例。弧長只取整圓的 {fmt_num(c["angle"])}°／360°；{why}'
                if has_any(stem, ['扇形周長', '周界', '弧邊加']) and close(wnum, c['arc']):
                    return f'「{wrong}」只有扇形的弧長，漏加兩條半徑邊。扇形周長＝弧長＋半徑＋半徑；{why}'
                if has_any(stem, ['扇形周長', '周界', '弧邊加']) and close(wnum, c['sector_perim']):
                    return f'「{wrong}」沒有對應到題目要求的扇形邊界計算；應先確認弧長，再把兩條半徑邊各加一次。{why}'
            if c['circ'] is not None and close(wnum, c['d']):
                return f'「{wrong}」是圓的直徑，只代表穿過圓心的直線長度，不是沿圓周繞行的長度。圓周長要用直徑乘圓周率；{why}'
            if c['circ'] is not None and close(wnum, c['r']):
                return f'「{wrong}」只是半徑，沒有計算整個圓周。求圓周長應使用直徑乘 π，或半徑乘 2π；{why}'
            if c['arc'] is not None and close(wnum, c['arc']):
                return f'「{wrong}」只算出扇形弧長，若題目問的是周長，還要加上兩條半徑；請依題目所求分清弧長與周長。{why}'
        return f'這個選項「{wrong}」混淆了本題所求的圓周長、弧長、半徑或直徑。請先判定題目要的是哪一種長度，再選對公式；本題列式為：{why}'

    # General multi-step arithmetic: identify a distractor that equals an intermediate result.
    if wnum is not None:
        intermediate = []
        for n in num_values(why):
            if not any(close(n, x) for x in intermediate): intermediate.append(n)
        if any(close(wnum, n) for n in intermediate[:-1]):
            return f'「{wrong}」對應到解題過程中的中間數值，代表只完成了其中一步，還沒有回答題目最後要求的量。請依序完成單位換算、運算及題意核對；{why}'
        if rnum is not None:
            return f'「{wrong}」與正確結果「{right}」不同；本題需要依題幹條件完成完整運算，而不能把已知量或部分計算值直接當作答案。依序列式：{why}'

    # Fallback for math without a parseable numeric distractor.
    return f'「{wrong}」沒有依照題目指定的運算對象或步驟完成計算。先確認題目要找的是總量、差量、周長或其中一個部分，再依公式逐步計算；{why}'


def main():
    updated_reasons = 0
    updated_questions = 0
    by_subject = {}
    changed_files = []
    for subject in SUBJECTS:
        paths = sorted((ROOT / 'public/data/subjects' / subject / 'questions').glob('unit-*.json'))
        paths.append(ROOT / 'public/data/subjects' / subject / 'boss.json')
        subject_count = 0
        for path in paths:
            data = json.loads(path.read_text(encoding='utf-8'))
            file_changed = False
            for q in data:
                options = q.get('options') or []
                answer_id = (q.get('answer') or {}).get('correctOptionId')
                correct = next((o for o in options if o.get('id') == answer_id), None)
                if not correct:
                    continue
                reasons = q.setdefault('explanation', {}).setdefault('wrongOptionsReason', {})
                for opt in options:
                    if opt.get('id') == answer_id:
                        continue
                    old = clean(reasons.get(opt.get('id')))
                    should_replace = (
                        (subject == 'chinese' and ('不符合題目' in old or '所要確認的重點' in old)) or
                        (subject == 'math' and ('不符合題目要求的最後結果' in old or '這個選項不是依題目條件完成全部步驟' in old))
                    )
                    if not should_replace:
                        continue
                    new = chinese_reason(q, opt, correct) if subject == 'chinese' else math_reason(q, opt, correct)
                    reasons[opt['id']] = new
                    updated_reasons += 1
                    subject_count += 1
                    file_changed = True
                # Keep the visual-review explanations synchronized with the main review panel.
                animation = q.get('learningAnimation')
                if animation and isinstance(animation.get('optionReview'), list):
                    for review in animation['optionReview']:
                        oid = review.get('id')
                        if oid == answer_id:
                            review['reason'] = clean(q['explanation'].get('whyCorrect'))
                        elif oid in reasons:
                            review['reason'] = clean(reasons[oid])
                if file_changed:
                    updated_questions += 1
            if file_changed:
                path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
                changed_files.append(str(path.relative_to(ROOT)))
        by_subject[subject] = subject_count
    report = {
        'updated_wrong_option_reasons': updated_reasons,
        'updated_questions': updated_questions,
        'by_subject': by_subject,
        'modified_files': changed_files,
        'note': 'Only low-information boilerplate for Chinese and Math was replaced; all question stems, correct answers and source review states were preserved.'
    }
    (ROOT / 'wrong-option-reason-fix-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
