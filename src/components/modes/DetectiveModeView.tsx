import React, { useState } from 'react';
import { FileSearch, MessageSquareQuote, NotebookPen } from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';

// 國語專屬玩法「知識推理大搜查」：每一題的線索都從該題的題幹、短文與提示取材。
export const DetectiveModePanel: React.FC<{
  question: QuestionItem;
  collectedClues: string[];
}> = ({ question, collectedClues }) => {
  const [witnessOpen, setWitnessOpen] = useState(true);
  const [notebookOpen, setNotebookOpen] = useState(false);

  const clean = (value: string | undefined, max = 110) => {
    const text = (value ?? '').replace(/\s+/g, ' ').trim();
    return text.length > max ? `${text.slice(0, max)}…` : text;
  };
  const stem = clean(question.question, 130);
  const passage = clean(question.readingPassage, 150);
  const hint = clean(question.hint, 120);
  const knowledgePoint = clean(question.knowledgePointName, 48) || '本題核心線索';
  const clueText = passage || stem;

  // 依題目 ID 選擇不同證人敘述方式；實際證詞內容仍引用當題素材，不再重複固定的通用台詞。
  const seed = Array.from(question.id || stem).reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  const witnessVariants = [
    `我把本案題幹記在證物卡上：「${stem}」。請先確認題目問的是哪一項資訊，再逐一核對選項。`,
    `我讀到的現場資料是：「${clueText}」。這段內容才是判讀依據，不能用題目沒提供的猜測補答案。`,
    `我先記下調查焦點「${knowledgePoint}」；${hint ? `提示卡寫著「${hint}」。` : `題目要求我們回到「${stem}」找線索。`}請確認每個選項是否真的符合條件。`,
    `我的證詞是：本題關鍵文字為「${stem}」。任何推論都要能回指這段文字，不能只憑印象或單一字眼決定。`,
  ];
  const witnessStatement = witnessVariants[seed % witnessVariants.length];

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#FFF0F4] to-[#FFE4EC] border-2 border-[#FF9EB5] p-3 sm:p-4 mb-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-[#8F2442]">
          <FileSearch className="w-5 h-5 text-[#FF547E] shrink-0" />
          <span>知識推理大搜查・案件調查板</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setWitnessOpen((v) => !v)}
            aria-expanded={witnessOpen}
            className="px-2.5 py-1 rounded-full bg-white border border-[#FF9EB5] text-xs sm:text-sm font-black text-[#8F2442] inline-flex items-center gap-1"
          >
            <MessageSquareQuote className="w-3.5 h-3.5" />
            證人與場景線索
          </button>
          <button
            type="button"
            onClick={() => setNotebookOpen((v) => !v)}
            aria-expanded={notebookOpen}
            className="px-2.5 py-1 rounded-full bg-[#FF6B8B] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1"
          >
            <NotebookPen className="w-3.5 h-3.5" />
            案件筆記 ({collectedClues.length})
          </button>
        </div>
      </div>

      {witnessOpen && (
        <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm font-bold text-[#6E293E]">
          <div className="rounded-xl bg-white/90 p-3 border border-[#FFC2D2] min-w-0 break-words">
            🔍 <span className="font-black">本題現場紀錄：</span>
            <span>{clueText}</span>
            <div className="mt-1 text-[11px] sm:text-xs text-[#8F2442]">調查焦點：{knowledgePoint}。請從題目提供的文字找出可核對的依據。</div>
          </div>
          <div className="rounded-xl bg-white/90 p-3 border border-[#FFC2D2] min-w-0 break-words">
            💬 <span className="font-black">證人本題證詞：</span>
            <span>{witnessStatement}</span>
          </div>
        </div>
      )}

      {notebookOpen && (
        <div className="mt-2 rounded-xl bg-white p-3 border border-[#FFB8CA] max-h-32 overflow-y-auto custom-scroll">
          <div className="text-sm font-black text-[#8F2442] mb-1">已整理至偵探筆記的破案線索：</div>
          {collectedClues.length === 0 ? (
            <div className="text-sm font-bold text-slate-400">答對題目即可將關鍵線索收錄進偵探筆記本！</div>
          ) : (
            <ul className="space-y-1 text-sm font-bold text-[#5A2D3B]">
              {collectedClues.map((clue, idx) => (
                <li key={`${idx}-${clue}`}>📌 {clue}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
