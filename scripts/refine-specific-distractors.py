#!/usr/bin/env python3
"""Second-pass semantic refinement of the newly personalised Chinese/Math distractors."""
from pathlib import Path
import json, re, math
ROOT=Path(__file__).resolve().parents[1]

def s(v): return re.sub(r'\s+',' ',str(v or '')).strip()
def nums(v):
    out=[]
    for x in re.findall(r'(?<![\w])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?',str(v or '')):
        try: out.append(float(x.replace(',','')))
        except: pass
    return out
def close(a,b): return a is not None and b is not None and abs(a-b)<=max(.015,abs(b)*.001)
def nfmt(x): return str(int(round(x))) if abs(x-round(x))<1e-9 else f'{x:.4f}'.rstrip('0').rstrip('.')
def opt_num(t):
    a=nums(t); return a[0] if a else None

def chinese(q,o,correct):
    stem=s(q.get('question')); kp=s(q.get('knowledgePointName')); w=s(o.get('text')); right=s(correct.get('text'))
    why=s(q.get('explanation',{}).get('whyCorrect')); hint=s(q.get('hint'))

    if kp=='事實與推論' or ('屬於哪一類資訊' in stem) or ('哪一種說法' in stem and '可能' in stem):
        if any(x in stem for x in ['桌面有水滴','桌面上有幾滴水']):
            if any(x in w for x in ['最終結論','推論','結論']):
                return f'「{w}」代表已經根據資料整理出的解釋；但「桌面有水滴」是眼睛能直接看到的現象，還不知道水滴從哪裡來，不能把觀察事實直接升級成結論。{why}'
            if '動機' in w:
                return f'「{w}」是在說明人物為何採取行動，屬於心理原因；桌面上的水滴是可直接觀察的物理現象，兩者不是同一種資訊。{why}'
            if any(x in w for x in ['猜測','假設']):
                return f'「{w}」需要超出眼前現象、提出尚待驗證的解釋；水滴本身卻是能直接確認的事實，不必靠猜測才能成立。{why}'
        if '可能有人' in stem or '可能' in stem:
            if any(x in w for x in ['證明','已完成','已證實']):
                return f'句子使用「可能」提出一種解釋，表示還沒有完成查證；「{w}」把暫時的推測說成已確定的證明，語氣強度超過現有線索。{why}'
            if any(x in w for x in ['測量數據','數據']):
                return f'「{w}」必須有實際測量所得的數值；題幹提出的是對濕傘來源的可能解釋，沒有提供任何測量資料。{why}'
            if any(x in w for x in ['直接觀察','觀察到的事實','事實']):
                return f'「{w}」是親眼看到、可直接確認的內容；題幹卻在推測水滴可能從何而來，這個來源並未被直接觀察。{why}'

    if kp=='圖表筆記':
        if '詞語注音表' in w:
            return f'「{w}」適合查讀音，不能把多位人物的行動按時間排開；本題要整理的是事件先後，因此需要能呈現時間與行動對應的紀錄。{why}'
        if any(x in w for x in ['裝飾性插圖','插圖','顏色','字體']):
            return f'「{w}」能讓筆記更美觀，卻沒有記下誰在何時做了什麼；要比較或整理線索，資訊欄位必須清楚可查。{why}'
        if '只寫人物姓名' in w:
            return f'「{w}」只有人物名單，缺少每個人行動的時間與內容；有名字仍無法看出事件發生順序。{why}'
        if '隨機抄寫' in w or '混在同一段' in w:
            return f'「{w}」沒有建立相同欄位或時間順序，讀者難以快速看出證詞的相同處、矛盾處或事件先後。{why}'
        if '流程圖' in w and '分欄' in w:
            return f'「{w}」可以表示單一路徑，卻不適合把多位人物的說法並列比較；此題需要可逐欄對照的資料結構。{why}'

    if kp in ['文章結構','故事結構','篇章結構','敘事結構'] or ('起因' in stem and '真相揭示' in stem):
        if any(x in w for x in ['目錄','頁數','封面','作者年齡','版面']):
            return f'「{w}」屬於書籍外部資訊或作者資料，不是故事內容如何安排的方式。本題問起因、調查到真相揭示的整體組織，應看情節如何串接，而不是看書本外觀。{why}'
        if any(x in w for x in ['人物外表','修辭','字體','標點']):
            return f'「{w}」只描述文字或人物的局部特徵，無法說明事件從開始、發展到結束的整體安排。{why}'

    if kp=='線索關聯' or any(x in stem for x in ['造成另一個','因果關係','是否一定代表']):
        if '時間相近' in w or '同時' in w:
            return f'「{w}」把兩件事在時間上靠近，誤當成其中一件造成另一件；同時出現只能提示值得調查，還需要能區分原因的證據。{why}'
        if '直接認定' in w or '窗戶造成' in w:
            return f'「{w}」只挑一個可能原因就下定論，沒有排除其他解釋。兩個線索同時發生不等於存在因果關係，應先提出假設再查證。{why}'
        if '忽略' in w:
            return f'「{w}」沒有把不同可能原因逐一列出並比較，會因為漏看其他線索而太早下結論。{why}'

    if any(x in stem for x in ['順序','接著','之後','先做','最後']) or kp in ['事件順序','表演順序','情節發展','事件起因','情節轉折']:
        return f'「{w}」放在這個位置會打亂題目要重建的事件流程；請依前一步造成的結果判斷下一步，而不是只看某個動作是否曾經出現。{why}'

    if any(x in stem for x in ['原因','為何','為什麼','主要原因','理由']) or any(x in kp for x in ['因果','原因','弱點','工作挑戰','行為後果']):
        return f'「{w}」沒有回答題目追問的原因，可能只是同一情境中的另一項描述或後續結果。應確認哪個條件實際造成題目中的現象；{why}'

    if any(x in stem for x in ['心情','情緒','態度','特質','性格','心意','動機']) or any(x in kp for x in ['人物心理','受挫與情緒','情緒轉折','人物心意','父親態度','人物動機','人物推論','人物關係']):
        return f'「{w}」描述的人物感受／行為，和題幹所呈現的言行不一致。判斷心理不能憑印象，要從人物當時的反應和前後變化找依據；{why}'

    if '比較接近哪一種說法' in stem:
        return f'題幹中的「{stem.split("比較接近")[0].strip()}」是在提出一種尚待確認的解釋；「{w}」不是這種說法的性質。要留意句中是否有推測語氣，以及它是否已經被證據證實。{why}'

    if any(x in stem for x in ['文學類型','文本','文體','語言形式','敘事觀點','修辭','寫作技巧']) or any(x in kp for x in ['文體','文本','小說類型','古典詩文','修辭','敘事觀點','寫作技巧','語言特色']):
        return f'「{w}」描述的是另一種文體／表現方法，不能解釋這篇作品實際採用的語言或敘述方式。辨認時要從作品本身的寫法判斷；{why}'

    if (any(x in stem for x in ['比較','相同處','差異','不同']) and '比較接近' not in stem) or any(x in kp for x in ['跨文本','綜合比較','共通情感']):
        return f'「{w}」沒有使用兩個對象都能套用的同一比較面向，容易只看單一細節。這題應以相同基準並列線索，再判斷共通點或差異；{why}'

    if any(x in w for x in ['只有','只寫','只聽','只看','跳過','忽略','隨機','平均','混在','不看','直接宣布']):
        return f'「{w}」少做了題目必要的核對或整理步驟，因而無法得到可靠判斷。這題不能只處理其中一項資訊；{why}'

    if any(x in w for x in ['目錄','頁數','封面','字體','顏色','裝飾','插圖','注音']):
        return f'「{w}」著眼於外觀、排版或讀音，不是題目要理解的內容、人物行動或文章組織。應把注意力放回「{kp}」；{why}'

    if hint:
        return f'「{w}」與題目設定的條件沒有直接對應。解題時先依提示「{hint}」確認要找的資訊，再核對這個選項是否真的回答了題幹；{why}'
    return f'「{w}」沒有解決題目所問的「{stem}」；它和本題知識點「{kp}」之間缺少必要的文本依據。可支持判斷的線索是：{why}'


def math(q,o,correct):
    stem=s(q.get('question')); kp=s(q.get('knowledgePointName')); why=s(q.get('explanation',{}).get('whyCorrect'))
    w=s(o.get('text')); right=s(correct.get('text')); x=opt_num(w)
    v=nums(stem); pi=3.14
    pm=re.search(r'π\s*[=＝]\s*(\d+(?:\.\d+)?)',stem)
    if pm: pi=float(pm.group(1))

    # Ratio problems with known base, a total, or a stated difference.
    fm=re.search(r'的\s*([0-9]+(?:\.[0-9]+)?)\s*倍',stem)
    if fm and x is not None:
        factor=float(fm.group(1))
        totalm=re.search(r'(?:共|合計|共有|總共)\s*([0-9]+(?:\.[0-9]+)?)',stem)
        diffm=re.search(r'(?:相差|差了|相差約)\s*([0-9]+(?:\.[0-9]+)?)',stem)
        if totalm and any(t in stem for t in ['第一箱有幾','第一箱有多少','較小數是多少','較小數有幾','基準量是多少']):
            total=float(totalm.group(1)); base=total/(1+factor); comp=base*factor
            if close(x,comp): return f'「{w}」算出的是第二箱／比較量；但題目指定要找第一箱／基準量。先把兩箱看成 1 倍與 {factor} 倍，總共 {1+factor:g} 倍，再用總數 {nfmt(total)} 除以總倍數；{why}'
            if close(x,total/2): return f'「{w}」把總數平均分成兩半，等於假設兩箱一樣多；題目已說第二箱只有第一箱的 {factor} 倍，不能平均分配。{why}'
            if close(x,comp+base): return f'「{w}」是兩箱合計的總數，不是題目指定的第一箱數量；必須先用總倍數反推基準量。{why}'
            return f'「{w}」不符合兩箱的倍數分配。第一箱是 1 倍、第二箱是 {factor} 倍，總數 {nfmt(total)} 對應 {1+factor:g} 倍，因此先反求第一箱；{why}'
        if diffm and any(t in stem for t in ['較小數是多少','較小數有幾','較小的數']):
            gap=float(diffm.group(1)); base=gap/(factor-1); larger=base*factor
            if close(x,larger): return f'「{w}」是按 {factor} 倍算出的較大數，不是題目問的較小數。題目給的 24 是兩數的差，應先用「{factor}－1」求出差的倍數，再反推基準量；{why}'
            if close(x,gap): return f'「{w}」只是題目直接給出的兩數差，不是較小數。較小數要由差量除以差的倍數（{factor}－1）反求；{why}'
            if close(x,base): return f'這個數值「{w}」其實就是用差量除以差的倍數得到的基準量，若此題選它應核對答案欄是否與題意一致；解法是：{why}'
            return f'「{w}」沒有用兩數的差來反推基準量。較大數是較小數的 {factor} 倍，所以差只占 {factor-1:g} 倍；先算 {nfmt(gap)}÷{factor-1:g} 才能找到較小數。{why}'
        # Known base: first meaningful number precedes factor.
        nums_before=nums(stem[:fm.start()])
        base=nums_before[0] if nums_before else None
        if base is not None:
            comp=base*factor; total=base+comp; gap=abs(comp-base)
            ask_sum=any(t in stem for t in ['合計','共有','總共','共多少','共幾'])
            ask_diff=any(t in stem for t in ['多幾','多多少','相差','差多少','多出'])
            if ask_sum:
                if close(x,comp): return f'「{w}」只算出倍率後的乙量（{nfmt(base)}×{factor:g}＝{nfmt(comp)}），漏加甲的 {nfmt(base)}。題目問兩件合計，必須把兩個數量相加；{why}'
                if close(x,base*2): return f'「{w}」相當於把兩件都當成 {nfmt(base)}，忽略乙其實是甲的 {factor:g} 倍。應先算出乙量 {nfmt(comp)}，再加上甲的原價；{why}'
                if close(x,base): return f'「{w}」只保留甲的基準量，完全沒有算入乙商品。乙應是 {nfmt(base)}×{factor:g}＝{nfmt(comp)}，再與甲相加；{why}'
                return f'「{w}」不是依照題目中的 {factor:g} 倍關係計算出的總價；甲是 {nfmt(base)} 元，乙為 {nfmt(base)}×{factor:g}＝{nfmt(comp)} 元，最後應加總兩件商品。{why}'
            if ask_diff:
                if close(x,comp): return f'「{w}」是乙的全部張數，不是乙比甲多出的部分。題目問差額，要從乙的 {nfmt(comp)} 扣掉甲的 {nfmt(base)}；{why}'
                if close(x,base): return f'「{w}」是甲的原有數量，題目問的是乙多出的數量；應先算乙，再做乙減甲，而不是照抄基準量。{why}'
                return f'「{w}」沒有用「比較量－基準量」求出多出的部分。乙為 {nfmt(base)}×{factor:g}＝{nfmt(comp)}，差額要再扣除甲的 {nfmt(base)}；{why}'

    # Circle/sector calculation and common intermediate-value misconceptions.
    dm=re.search(r'直徑\s*([0-9]+(?:\.[0-9]+)?)',stem)
    rm=re.search(r'半徑\s*([0-9]+(?:\.[0-9]+)?)',stem)
    d=float(dm.group(1)) if dm else None
    r=float(rm.group(1)) if rm else None
    if d is None and r is not None: d=2*r
    if r is None and d is not None: r=d/2
    am=re.search(r'(\d+(?:\.\d+)?)\s*°',stem); angle=float(am.group(1)) if am else None
    tm=re.search(r'(\d+(?:\.\d+)?)\s*圈',stem); turns=float(tm.group(1)) if tm else None
    circ=pi*d if d is not None else None
    arc=circ*angle/360 if circ is not None and angle is not None else None
    sector=arc+2*r if arc is not None and r is not None else None
    if any(t in kp for t in ['圓周','半徑','直徑','弧長','扇形','輪子','圓形']) or any(t in stem for t in ['圓周長','扇形','圓形','輪子']):
        if x is not None:
            # Reverse circumference to radius/diameter from the worked solution.
            if any(t in stem for t in ['半徑是多少','求半徑','半徑？']) and not rm:
                dm2=re.search(r'直徑[^＝=]*[＝=]\s*[^＝=]*[＝=]\s*([0-9]+(?:\.[0-9]+)?)',why)
                if dm2 and close(x,float(dm2.group(1))): return f'「{w}」是先由圓周長反推出的直徑；題目問半徑，還要把直徑除以 2。這題不能在求出直徑時就停止；{why}'
            if turns and circ is not None and turns>1 and close(x,circ):
                return f'「{w}」只代表輪子轉一圈的距離（圓周長），題目要求 {turns:g} 圈，必須把一圈的距離再乘以圈數；{why}'
            if d is not None and r is not None and circ is not None:
                if close(x,pi*r): return f'「{w}」是把半徑直接代進 π×直徑，等於少算半徑到直徑的 2 倍關係；圓周長應為 2πr 或 πd。{why}'
                if close(x,2*d) and not angle: return f'「{w}」只把直徑乘以 2，漏掉圓周率 π；圓周長不是直徑的兩倍，而是直徑乘 3.14。{why}'
                if close(x,2*pi*d): return f'「{w}」把直徑多乘了一次 2，造成圓周長加倍；使用直徑時應用 π×d，不需要再乘 2。{why}'
                if close(x,d) and any(t in stem for t in ['圓周長','外圍','圍欄','前進']): return f'「{w}」是直徑，只量到穿過圓心的直線長度；沿著圓周走一圈要算 π×d。{why}'
                if close(x,r) and any(t in stem for t in ['圓周長','外圍','圍欄','前進']): return f'「{w}」只是半徑，不是沿圓周繞行的距離；先把半徑換成直徑，再乘圓周率。{why}'
            if angle is not None and circ is not None:
                if has_sector(stem):
                    if close(x,circ): return f'「{w}」算的是整圓周長，沒有按照 {angle:g}° 圓心角取出對應比例；弧長只占整圓的 {angle:g}/360。{why}'
                    if close(x,circ/2) and angle<180: return f'「{w}」把扇形當成半圓計算；本題圓心角是 {angle:g}°，不是 180°，應使用 {angle:g}/360 的整圓比例。{why}'
                    if any(t in stem for t in ['周長','周界','弧邊加']) and arc is not None and close(x,arc): return f'「{w}」只算了扇形弧邊，漏掉兩條直線半徑邊；扇形周長必須把弧長和兩條半徑相加。{why}'
                    if any(t in stem for t in ['弧長']) and arc is not None and close(x,2*arc): return f'「{w}」把弧長算成正確值的兩倍，常見原因是漏看圓心角比例或把半徑、直徑混用；{why}'
            # Derive intermediate numeric values from the worked calculation.
            vals=nums(why)
            if len(vals)>1 and any(close(x,z) for z in vals[:-1]):
                val=next(z for z in vals[:-1] if close(x,z))
                if any(t in stem for t in ['半徑是多少','求半徑']) and '直徑' in why:
                    return f'「{w}」對應到解題中間求得的直徑，不是最後要交出的半徑；還要依半徑是直徑一半的關係再除以 2。{why}'
                if any(t in stem for t in ['幾圈','轉動','轉 2 圈','轉 3 圈','轉 4 圈','轉 5 圈']):
                    return f'「{w}」對應到計算過程的中間周長或單圈距離，還沒有完成題目指定的圈數／路徑。{why}'
                return f'「{w}」是公式中的中間量，尚未換算成題目真正要求的弧長、周長或半徑；不能在中間步驟就停下來。{why}'
        return f'「{w}」使用了不同的圓形量或公式，與題目要求的「{stem}」不一致。請先判斷需要圓周長、弧長、扇形周長、半徑或直徑，再選公式；{why}'

    # Other arithmetic: show the requested calculation and identify incomplete work.
    if x is not None:
        vals=nums(why)
        if len(vals)>1 and any(close(x,z) for z in vals[:-1]):
            return f'「{w}」是解題途中出現的中間數值，並非最後要求的答案；題目仍需完成後續計算或單位處理。{why}'
        return f'「{w}」沒有依題目指定的條件完成運算。請逐一代入題目數字，先算出必要的中間量，再確認題目最後問的是哪一個量；{why}'
    return f'「{w}」沒有按題目限定的運算關係處理；請先辨認已知量與所求量，再依步驟列式。{why}'

def has_sector(stem): return any(x in stem for x in ['扇形','弧長','圓心角'])


def main():
    counts={'chinese':0,'math':0}; files=[]
    for subject in ['chinese','math']:
        paths=sorted((ROOT/'public/data/subjects'/subject/'questions').glob('unit-*.json'))+[ROOT/'public/data/subjects'/subject/'boss.json']
        for path in paths:
            data=json.loads(path.read_text(encoding='utf-8')); changed=False
            for q in data:
                opts=q.get('options') or []; aid=(q.get('answer') or {}).get('correctOptionId')
                correct=next((x for x in opts if x.get('id')==aid),None)
                if not correct: continue
                reasons=q.get('explanation',{}).get('wrongOptionsReason',{}) or {}
                for op in opts:
                    if op.get('id')==aid or op.get('id') not in reasons: continue
                    old=s(reasons[op['id']])
                    # Refine the outputs authored by pass one; preserve pre-existing manual explanations.
                    if subject=='chinese' and any(x in old for x in ['推理順序顛倒','忽略了本題提示中的關鍵限制','沒有用相同的比較基準','沒有符合題目要求的事件先後','只碰到題目的部分情境','這題真正要練習的是','只涉及','沒有解決題目要求']):
                        reasons[op['id']]=chinese(q,op,correct); counts[subject]+=1; changed=True
                    elif subject=='math' and any(x in old for x in ['這個數值「','這個選項「','混淆了本題所求的圓周長','沒有同時符合題目給的基準量','算到的是倍率後的比較量','未依照本數列／圖形']):
                        # Only replace the reason if it was generated in pass one, or is a generic numeric boilerplate.
                        if any(x in old for x in ['這個數值「','這個選項「','混淆了本題所求的圓周長','沒有同時符合題目給的基準量','算到的是倍率後的比較量']):
                            reasons[op['id']]=math(q,op,correct); counts[subject]+=1; changed=True
                anim=q.get('learningAnimation')
                if anim and isinstance(anim.get('optionReview'),list):
                    for rv in anim['optionReview']:
                        oid=rv.get('id')
                        if oid==aid: rv['reason']=s(q.get('explanation',{}).get('whyCorrect'))
                        elif oid in reasons: rv['reason']=s(reasons[oid])
            if changed:
                path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8'); files.append(str(path.relative_to(ROOT)))
    report={'second_pass_updates':counts,'modified_files':files}
    (ROOT/'wrong-option-reason-second-pass-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2))

if __name__=='__main__': main()
