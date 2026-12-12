from __future__ import annotations
import collections
import json
import re
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = ['chinese', 'english', 'math', 'social', 'science']

UNITS_PAT = (
    r'(?:平方公分|平方公尺|立方公分|毫米|公分|公尺|公里|公克|公斤|公升|毫升|'
    r'小時|分鐘|秒|元|顆|萬人|本|件|歲|位|種|份|層|套|頂|盆|台|個|根|張|盒|袋|箱|桶|條|段|格|盞|支|棵|朵|人|圈|倍|度|°|%)'
)

# 由左至右單次擷取完整數學條件（優先保留座標、比例尺／比、分數倍率、千分位數值與帶單位數值，避免拆碎）
MATH_TOKEN_RE = re.compile(
    r'\(\s*-?\d+(?:\.\d+)?\s*[,，]\s*-?\d+(?:\.\d+)?\s*\)'
    r'|\d[\d,]*(?:\.\d+)?\s*[:：]\s*\d[\d,]*(?:\.\d+)?(?:\s*' + UNITS_PAT + r')?'
    r'|(?:NT\$)?\d+\s*/\s*\d+(?:\s*' + UNITS_PAT + r')?'
    r'|(?:NT\$)?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s*' + UNITS_PAT + r')?'
)

# 判斷是否為真正的數學算式步驟（排除一般文字中的連字號，必須有運算關係或數字減法）
REAL_FORMULA_RE = re.compile(
    r'[=＝÷×＋+]'
    r'|(?:\d|[長寬高和差數徑角量])\s*[－\-]\s*(?:\d|[長寬高和差數徑角量])'
)

GENERIC_HINT_RE = re.compile(r'^先抓住「.+?」的關鍵條件，再逐一比對選項。?$')


def clean(s, limit=800):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    if limit and len(s) > limit:
        return s[:limit].rstrip('，、；：,. ') + '…'
    return s


def strip_boilerplate_prefix(step: str) -> str:
    s = clean(step)
    s = re.sub(r'^依據題幹條件判斷[：:]\s*', '', s)
    return s.strip()


def extract_meaningful_steps(q) -> list[str]:
    ex = q.get('explanation') or {}
    raw_steps = [clean(st) for st in (ex.get('steps') or []) if clean(st)]
    meaningful = []
    for st in raw_steps:
        if st.startswith('先辨認題目考查的重點'):
            continue
        if re.match(r'^因此(?:應選擇|選擇|答案為|答案是|選)', st):
            continue
        cleaned = strip_boilerplate_prefix(st)
        if cleaned and cleaned not in meaningful:
            meaningful.append(cleaned)
    if not meaningful:
        why = clean(ex.get('whyCorrect') or ex.get('summary'))
        if why:
            meaningful.append(why)
    return meaningful


def extract_math_values(q) -> list[str]:
    """只從題幹（與題目附帶段落）由左至右擷取已知數值，不拆碎分數／比例尺／千分位，也不混入答案劇透。"""
    values = []
    for source in [q.get('question', ''), q.get('readingPassage', '')]:
        text = str(source or '')
        for m in MATH_TOKEN_RE.finditer(text):
            tok = re.sub(r'\s+', ' ', m.group(0)).strip()
            if tok and tok not in values:
                values.append(tok)
    return values


def extract_math_formula(steps: list[str]) -> str:
    calc_steps = []
    for st in steps:
        s = strip_boilerplate_prefix(st)
        if REAL_FORMULA_RE.search(s):
            s_trimmed = s.rstrip('。 ')
            if s_trimmed and s_trimmed not in calc_steps:
                calc_steps.append(s_trimmed)
    if not calc_steps:
        return ''
    if len(calc_steps) == 1:
        return calc_steps[0]
    circled = ['①', '②', '③', '④', '⑤']
    return ' → '.join(
        f"{circled[idx] if idx < len(circled) else f'({idx + 1})'} {item}"
        for idx, item in enumerate(calc_steps[:4])
    )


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
            return f"{cid}｜{o.get('text', '')}"
    return str(cid or '')


def option_review(q):
    if q.get('type') not in ['singleChoice', 'trueFalse', 'listening']:
        return []
    ex = q.get('explanation') or {}
    wrong = ex.get('wrongOptionsReason') or {}
    why = clean(ex.get('whyCorrect', ''))
    out = []
    for o in q.get('options') or []:
        oid = o.get('id')
        correct = oid == (q.get('answer') or {}).get('correctOptionId')
        if correct:
            reason = why or '此選項符合題目條件。'
        else:
            reason = clean(wrong.get(oid, ''))
        out.append({'id': str(oid), 'text': clean(o.get('text', '')), 'correct': correct, 'reason': reason})
    return out


# Each editorial cue is a literal excerpt of this question's explanation.
# The optional third column lists the words (or spellings) to demonstrate.
def read_cues():
    result = {}
    for line in (ROOT / 'scripts/animation-evidence.tsv').read_text().splitlines():
        qid, terms, *examples = line.split('\t')
        if qid in result:
            raise ValueError(f'Duplicate evidence for {qid}')
        result[qid] = (terms.split('|'), examples[0].split() if examples else [])
    return result


def classify(q, phonics):
    subject = q['subjectId']
    unit = int(q['unitId'].rsplit('-', 1)[1])
    kp = q['knowledgePointName']
    if subject == 'math':
        return 'math-' + {
            1: 'comparison', 2: 'comparison', 3: 'geometry', 4: 'geometry', 5: 'geometry',
            6: 'geometry', 7: 'scale', 8: 'scale', 9: 'map', 10: 'interval',
            11: 'pattern', 12: 'combination', 13: 'comparison',
        }.get(unit, 'equation')
    if subject == 'science':
        if unit == 1 and '骨骼功能' in kp:
            return 'science-skeleton'
        return 'science-' + {1: 'movement', 2: 'breathing', 3: 'animal-life',
                             4: 'magnetism', 5: 'magnetism', 6: 'magnetism'}.get(unit, 'observation')
    if subject == 'social':
        return 'social-' + {1: 'technology', 2: 'energy', 3: 'technology',
                            4: 'civic', 5: 'civic', 6: 'debate'}.get(unit, 'judgement')
    if subject == 'english':
        if phonics:
            return 'english-phonics'
        if q['type'] == 'listening':
            return 'english-listening'
        if q['type'] == 'ordering':
            return 'english-sentence'
        if q['type'] == 'spelling':
            return 'english-spelling'
        if re.search('對話|問答|禮貌回答', kp) or re.search(r'\b[Aa]:|\b(repl(?:y|ies)|conversation)\b', q['question']):
            return 'english-dialogue'
        if re.search('句型|名詞|語序|文法|問句|單複數|縮寫|數量回答', kp):
            return 'english-sentence'
        if re.search('字彙|字義|拼字|例字', kp) or re.search(r'(?i)which word|什麼意思|什麼單字', q['question']):
            return 'english-word'
        return 'english-reading'
    if re.search('圖像|筆記|整理|架構', kp):
        return 'chinese-organizer'
    if re.search('轉折|事件順序|表演順序|情節發展|事件起因', kp):
        return 'chinese-timeline'
    if '比較' in kp:
        return 'chinese-compare'
    return 'chinese-evidence'


PHONICS_GROUPS = {
    ('y', 'aɪ'): 'sky shy cry spy fly try',
    ('y', 'i'): 'baby happy funny sunny jelly kitty',
    ('oi', 'ɔɪ'): 'coin noise point oil',
    ('oy', 'ɔɪ'): 'toy boy joy',
    ('ou', 'aʊ'): 'house mouse cloud shout',
    ('ow', 'aʊ'): 'cow brown down owl',
}
WORD_SOUNDS = {word: pair for pair, words in PHONICS_GROUPS.items() for word in words.split()}


def phonics_examples(q, words):
    text = ' '.join([q['question'], q.get('audioText', ''), answer_text(q), q['hint'],
                     q['explanation']['whyCorrect'], *q['explanation']['steps']])
    examples = []
    for word in words:
        if not re.search(r'(?<![a-z])' + re.escape(word) + r'(?![a-z])', text, re.I):
            raise ValueError(f"{q['id']}: example {word} absent from question materials")
        # A rule question can discuss spellings without naming an example word.
        if word in ('oi', 'oy'):
            continue
        pattern, sound = WORD_SOUNDS[word.lower()]
        examples.append(dict(word=word, pattern=pattern, sound=sound))
    return examples


def route_graphic(prompt):
    closed = bool(re.search('整圈|圓形|環形', prompt))
    shape = 'square' if '正方形' in prompt else 'circle' if closed else 'line'
    omit_start = bool(re.search('起點不設|起點和終點都不|只在距起點', prompt))
    omit_end = '起點和終點都不' in prompt
    # Distances preserve an uneven run and its shared boundary.
    sections = re.findall(r'(?:前|後)\s*(\d+)\s*公尺每隔\s*(\d+)\s*公尺', prompt)
    if not sections:
        length = re.search(r'(\d+)\s*公尺', re.sub(r'每隔\s*\d+\s*公尺', '', prompt))
        spacing = re.search(r'每隔\s*(\d+)\s*公尺', prompt)
        if length and spacing:
            sections = [(length[1], spacing[1])]
    distances = [0]
    for length, spacing in sections:
        length, spacing = int(length), int(spacing)
        if not spacing or length % spacing:
            return None
        start = distances[-1]
        distances.extend(start + d for d in range(spacing, length + 1, spacing))
    if not sections:
        known = re.search(r'(\d+)\s*(個間隔|個花盆|個路標|支燈|根路燈柱)', prompt)
        if not known:
            return None
        intervals = int(known[1]) - int(not closed and known[2] != '個間隔')
        distances = list(range(intervals + 1))
    return dict(kind='route', shape=shape, distances=distances, unit='公尺' if sections else '',
                startMarked=not omit_start, endMarked=not omit_end)


def math_graphic(q, kind):
    prompt = q['question']
    if kind == 'math-interval':
        return route_graphic(prompt)
    if kind == 'math-combination':
        groups = re.findall(r'(\d+)\s*[件種條頂]\s*(上衣|褲子|帽子|圍巾|飲料|主食|鞋子|長褲|外套)', prompt)
        routes = re.findall(r'([A-C甲乙丙]地?\s*到\s*[A-C甲乙丙]地?)\s*有\s*(\d+)\s*條路', prompt)
        if routes:
            groups = [(n, label) for label, n in routes]
        if '副隊長' in prompt:
            people = int(re.search(r'(\d+)\s*位同學', prompt)[1])
            groups = [(people, '隊長'), (people - 1, '副隊長')]
        if groups:
            return dict(kind='choices', groups=[dict(label=label, count=int(n)) for n,label in groups])
        if re.search('握手|兩兩比賽|雙球|旗子', prompt):
            count = re.search(r'(\d+)\s*(位同學|支球隊|種)', prompt)
            label = '同學' if '握手' in prompt else '球隊' if '比賽' in prompt else '口味' if '雙球' in prompt else '顏色'
            if count:
                return dict(kind='pairs', count=int(count[1]), label=label)
    if kind == 'math-map':
        ratios = re.findall(r'1\s*[:：]\s*[\d,]+', prompt)
        # Retain the two units on opposite sides of the scale.
        if ratios:
            return dict(kind='map', scales=[dict(label=r, denominator=int(re.split('[:：]', r)[1].replace(',', ''))) for r in ratios])
    if kind == 'math-pattern':
        sequence = re.search(r'(?:數列|依序是|位置依序為)\s*((?:\d+|[紅藍綠黃])(?:、(?:\d+|[紅藍綠黃]))+)', prompt)
        if sequence:
            return dict(kind='sequence', terms=sequence[1].split('、'))
    if kind == 'math-geometry':
        if re.search('扇形|弧長|半圓|四分之一圓|圓心角|外弧', prompt):
            angles = [int(n) for n in re.findall(r'(\d+)\s*°', prompt)]
            if not angles:
                if '半圓' in prompt:
                    angles = [180]
                elif '四分之一' in prompt:
                    angles = [90]
                else:
                    angles = [int(n) for n in re.findall(r'(\d+)\s*°', answer_text(q))]
            if '新的圓心角' in prompt:
                angles.extend(int(n) for n in re.findall(r'(\d+)\s*°', answer_text(q)))
            if angles and all(0 < n < 360 for n in angles):
                radius = re.search(r'半徑\s*([\d.]+\s*公[尺分])', prompt)
                boundary = bool(re.search('周長|周界|外圍|兩條半徑', re.sub('(?:整圓|圓的圓|圓)周長', '', prompt)))
                return dict(kind='sectors', angles=angles, radius=radius[1] if radius else '', perimeter=boundary)
        else:
            measures = re.findall(r'(直徑|半徑)(?:[為是長約]|\s)*([\d.]+)\s*(公分|公尺|毫米)', prompt)
            if measures:
                return dict(kind='circles', measures=[dict(label=m, value=float(v), unit=u) for m,v,u in measures])
    if kind == 'math-comparison':
        ratio = re.search(r'(\d+(?:/\d+|\.\d+)?)\s*倍', prompt)
        if ratio:
            return dict(kind='bars', rows=[
                dict(label='基準量', value=1, display='1 倍'),
                dict(label='比較量', value=float(Fraction(ratio[1])), display=ratio[1] + ' 倍')])
        parts = re.search(r'人數比為\s*(\d+)：(\d+)', prompt)
        if parts:
            return dict(kind='bars', rows=[dict(label=label, value=int(n), display=n+' 份')
                        for label,n in zip(['甲班', '乙班'], parts.groups())])
    if kind == 'math-scale':
        factor = re.search(r'(\d+/\d+|\d+(?:\.\d+)?)\s*倍|縮小(?:成原來的|為)?\s*(\d+/\d+)', prompt)
        if factor:
            scale = float(Fraction(factor[1] or factor[2]))
            coords = re.search(r'\((\d+),(\d+)\)', prompt) or re.search(r'向右\s*(\d+)\s*格、向上\s*(\d+)\s*格', prompt)
            if coords and '原點' in prompt:
                return dict(kind='coordinates', x=int(coords[1]), y=int(coords[2]), factor=scale)
            dimensions = re.search(r'長\s*([\d.]+)\s*(公分|格)?[，、]寬\s*([\d.]+)\s*(公分|格)', prompt)
            square = re.search(r'正方形原邊長\s*([\d.]+)\s*(公分|格)', prompt)
            if dimensions or square:
                width = float(dimensions[1] if dimensions else square[1])
                height = float(dimensions[3]) if dimensions else width
                return dict(kind='rectangles', width=width, height=height, unit=dimensions[4] if dimensions else square[2], factor=scale)
            two_sides = re.search(r'兩邊長\s*([\d.]+)\s*(公分|格)與\s*([\d.]+)\s*(公分|格)', prompt)
            if two_sides and two_sides[2] == two_sides[4]:
                rows = []
                for label, value in [('第一邊', float(two_sides[1])), ('第二邊', float(two_sides[3]))]:
                    for prefix, v in [('原圖', value), ('新圖', value * scale)]:
                        rows.append(dict(label=prefix + label, value=v, display=f'{v:g} {two_sides[2]}'))
                return dict(kind='bars', rows=rows)
            side = re.search(r'(?:原長|邊長)\s*([\d.]+)\s*(公分|格)', prompt)
            if side and not re.search('周長|面積|求.*倍率|角度', prompt):
                value, unit = float(side[1]), side[2]
                return dict(kind='bars', rows=[dict(label=label, value=v, display=f'{v:g} {unit}')
                            for label,v in [('原邊', value), ('對應邊', value*scale)]])
        lengths = re.search(r'原圖(?:一邊)?長\s*([\d.]+)\s*公分，(?:放大圖|縮圖)(?:對應邊)?長\s*([\d.]+)\s*公分', prompt)
        if lengths:
            return dict(kind='bars', rows=[dict(label=label, value=float(v), display=v+' 公分')
                        for label,v in zip(['原圖', '縮放後'], lengths.groups())])
    return None


def build_plan(q, cues, repeated_hints):
    subject, kp = q['subjectId'], q['knowledgePointName']
    ex = q['explanation']
    why = clean(ex['whyCorrect'])
    focus, words = cues.get(q['id'], ([], []))
    offset = 0
    for term in focus:
        index = why.find(term, offset)
        if index < 0:
            raise ValueError(f"{q['id']}: outdated highlight {term}")
        offset = index + len(term)
    kind = classify(q, words)
    ans = answer_text(q)
    steps = [s for s in extract_meaningful_steps(q) if not re.match(
        r'^(?:題目考查|題目重點是|先找出題目要處理的閱讀任務|因此(?:應選|正確答案))', s)]
    steps = [re.sub(r'^依照線索與文本內容判斷：', '', s) for s in steps]
    # Keep authored steps in order. Short fact questions use their actual evidence sentence.
    steps = list(dict.fromkeys(steps)) or [why]
    hint = clean(q['hint'])
    prompt = clean(q['question'])
    opening = hint if hint not in repeated_hints and not GENERIC_HINT_RE.match(hint) else prompt
    sources = [dict(label='題目', text=prompt, tone='blue')]
    if q.get('readingPassage'):
        sources.append(dict(label='閱讀材料', text=q['readingPassage'], tone='gold'))
    if q['type'] == 'listening':
        sources.append(dict(label='聽力原文', text=q['audioText'], tone='gold'))

    title = '逐步列式' if subject == 'math' else '找出推理依據'
    if words:
        title = '比對字母與讀音'
    if q['type'] == 'ordering':
        title = '排出正確順序'
    if q['type'] == 'spelling':
        title = '依序拼出單字'
    if subject == 'math' and not extract_math_formula(ex['steps']):
        title = '觀察數量關係'
    if q['subjectId'] == 'english' and words:
        steps = [st for st in steps if st not in ('聽辨單字中的字母組合。', '確認題目指定的字尾或字母組合及其發音。')] or [why]
    stages = [
        dict(title='讀題與線索', narration=opening, nodes=sources),
        dict(title=f'{kp} · {title}', narration=why, nodes=[
            dict(label=f'推理 {i + 1}' if len(steps) > 1 else kp, text=step, tone='purple')
            for i,step in enumerate(steps)]),
        dict(title='核對答案', narration=ans, nodes=[dict(label='正確答案', text=ans, tone='green')]),
    ]
    plan = dict(scene=kind, title=prompt, concept=kp, stages=stages, answerText=ans,
                audioText=q.get('audioText', ''), optionReview=option_review(q))
    if subject == 'math':
        # Reveal both sides of an equality and each successive inference in context.
        focus = [part.strip() for part in re.split(r'[，；。＝=：]', why) if part.strip()]
    if focus:
        plan['focusTerms'] = focus
    if words:
        examples = phonics_examples(q, words)
        plan['phonicsExamples'] = examples
        plan['phonicsPatterns'] = list(dict.fromkeys(e['pattern'] for e in examples)) or words
    if subject == 'math':
        plan['mathValues'] = extract_math_values(q)
        plan['formula'] = extract_math_formula(ex['steps'])
        graphic = math_graphic(q, kind)
        if graphic:
            plan['graphic'] = graphic
    return plan


if __name__ == '__main__':
    base = ROOT / 'public/data/subjects'
    files = sorted(base.glob('*/questions/unit-*.json')) + sorted(base.glob('*/boss.json'))
    banks = {file: json.loads(file.read_text()) for file in files}
    questions = [q for bank in banks.values() for q in bank]
    cues = read_cues()
    counts = collections.Counter(q['hint'] for q in questions)
    repeated_hints = {hint for hint, count in counts.items() if count > 1}
    for q in questions:
        q['learningAnimation'] = build_plan(q, cues, repeated_hints)
    for file, bank in banks.items():
        file.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + '\n')
    print(f'Updated animation plans for {len(questions)} questions.')
