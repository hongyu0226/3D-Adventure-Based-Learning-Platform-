#!/usr/bin/env python3
"""Exact item-level English explanation repairs and math formula correction (Round 9)."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
fixes = {
'ENGL-U02-Q013': {
'A':'coin 在句中指「硬幣」；「噪音」是 noise，與 coin 的字義不同。',
'C':'coin 指「硬幣」；「油」是 oil，不是 coin。',
'D':'coin 指「硬幣」；「玩具」是 toy，不是 coin。'},
'ENGL-U02-Q019': {
'A':'Joy 和 toy 的拼字重點是字尾 oy 發 /ɔɪ/；選項說字尾 y 發 /aɪ/，把字母組合與母音音值都弄錯了。',
'B':'Joy、toy 的 oy 發 /ɔɪ/，不是字中 ou 常見的 /aʊ/。',
'C':'本句的 toy 是字尾 oy 發 /ɔɪ/；字尾 ow 的 /oʊ/ 不是此處的發音規則。'},
'ENGL-U03-Q007': {
'B':'本課例字中的 ou 和 ow 都表示 /aʊ/，不是 /uː/。',
'C':'/aɪ/ 是 try、sky 等單音節字尾 y 的常見音；本題的 ou、ow 例字發 /aʊ/。',
'D':'/ɔɪ/ 是 oi、oy 的常見音；本題的 ou、ow 例字發 /aʊ/。'},
'ENGL-U01-Q012': {
'A':'try 是單音節、字尾為 y 的例字；此處 y 發 /aɪ/，不是 /eɪ/。',
'C':'try 的字尾 y 發 /aɪ/；/ɔɪ/ 是 boy、toy 等字的母音，不是本題音值。',
'D':'try 的字尾 y 發 /aɪ/；多音節字如 happy 的字尾 y 才常發 /i/。'},
'ENGL-U01-Q014': {
'A':'happy 的意思是「開心的」，不是「很高的」。',
'B':'happy 的意思是「開心的」，不是「害怕的」。',
'D':'happy 的意思是「開心的」，不是「飢餓的」。'},
'ENGL-U06-Q019': {
'A':'would 後面要接原形動詞 like，不能寫 likes；而且題目要分別報告兩人的選擇，應使用 one…and the other…。',
'B':'題目說一人想要 toast、另一人想要 eggs；“Both would like only milk” 卻說兩人都只要牛奶，內容與情境不符。',
'C':'“One is toast” 把人描述成吐司，應使用 would like 表達想要；後半句的 “the other are eggs” 也沒有正確表達另一人的選擇。'},
'ENGL-U07-Q008': {
'A':'eggs 是複數主詞，be 動詞應用 are；“How much” 詢問價格是對的，但不能搭配 is。',
'B':'How many 詢問數量，不是價格；要問兩顆蛋多少錢，應使用 How much。',
'C':'How old 詢問年齡或年代，不是詢問商品價格；詢價要用 How much。'},
'ENGL-U07-Q009': {
'A':'apples 是複數可數名詞；How many 後面應接 apples，不是單數 apple。',
'B':'apples 是可數複數名詞，應用 How many，不用 How much。',
'C':'How many 後面應直接接名詞 apples，再接 do you need；不能把 apples 放到句尾。'},
'ENGL-U05-Q004': {
'B':'egg 是可數名詞，How many 後應用複數 eggs；一般現在式問句也需要助動詞 do。',
'C':'eggs 是可數複數名詞，詢問數量應用 How many，不用 How much。',
'D':'正確語序是 How many eggs do you need?；How many 後先接名詞 eggs，再接 do you need。'},
'ENGL-U05-Q008': {
'B':'Where are the eggs? 是詢問蛋放在哪裡，不是詢問需要幾顆蛋。',
'C':'What time do you eat eggs? 是詢問吃蛋的時間，不是詢問需要的數量。',
'D':'How much milk do you need? 問的是牛奶的量，不是蛋的數量；題目需要 How many eggs。'},
'ENGL-U05-Q010': {
'A':'milk 通常作不可數名詞，不能在此寫成 milks；正確是 How much milk do you need?。',
'C':'milk 通常作不可數名詞，詢問其量用 How much milk，不用 How many milks。',
'D':'milk 通常作不可數名詞，詢問其量用 How much milk，不用 How many milk。'}
}
updated = 0
for file in sorted((ROOT/'public/data/subjects/english/questions').glob('unit-*.json')):
    data = json.loads(file.read_text(encoding='utf-8'))
    changed = False
    for q in data:
        if q['id'] in fixes:
            q['explanation']['wrongOptionsReason'].update(fixes[q['id']])
            changed = True
            updated += 1
    if changed:
        file.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

file = ROOT/'public/data/subjects/math/questions/unit-04.json'
data = json.loads(file.read_text(encoding='utf-8'))
for q in data:
    if q['id'] == 'MATH-U04-Q004':
        why = q['explanation']['whyCorrect']
        q['explanation']['wrongOptionsReason'] = {
            'A': f'6.28 公分只相當於使用「π×半徑差」的結果，漏掉圓周長公式中的係數 2；應計算兩個完整圓周長再相減：{why}',
            'B': f'18.84 公分不是兩個完整圓周長的差。先分別求出大圓與小圓周長，再用大圓周長減小圓周長：{why}',
            'D': f'31.4 公分是單一圓周長的數值，題目問的是兩個圓周長相差多少，必須再減去小圓周長：{why}'
        }
file.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'已完成 {len(fixes)} 題英文逐題解析修正、{sum(map(len, fixes.values()))} 則錯誤解析修正，以及 1 題數學正解／錯誤解析對齊。')
