import React, { useState } from 'react';
import { FileSearch, MessageSquareQuote, NotebookPen } from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';

// 國語專屬玩法「知識推理大搜查」：呈現證人對話、場景證物線索與案件推理筆記本
export const DetectiveModePanel: React.FC<{
  question: QuestionItem;
  collectedClues: string[];
}> = ({ question, collectedClues }) => {
  const [witnessOpen, setWitnessOpen] = useState(true);
  const [notebookOpen, setNotebookOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#FFF0F4] to-[#FFE4EC] border-2 border-[#FF9EB5] p-3 md:p-4 mb-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-[#8F2442]">
          <FileSearch className="w-5 h-5 text-[#FF547E]" />
          <span>知識推理大搜查・案件調查板</span>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setWitnessOpen((v) => !v)}
            className="px-2.5 py-1 rounded-full bg-white border border-[#FF9EB5] text-sm font-black text-[#8F2442] inline-flex items-center gap-1"
          >
            <MessageSquareQuote className="w-3.5 h-3.5" />
            證人與場景線索
          </button>
          <button
            type="button"
            onClick={() => setNotebookOpen((v) => !v)}
            className="px-2.5 py-1 rounded-full bg-[#FF6B8B] text-white text-sm font-black inline-flex items-center gap-1"
          >
            <NotebookPen className="w-3.5 h-3.5" />
            案件筆記 ({collectedClues.length})
          </button>
        </div>
      </div>

      {witnessOpen && (
        <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-bold text-[#6E293E]">
          <div className="rounded-xl bg-white/85 p-2.5 border border-[#FFC2D2]">
            🔍 <span className="font-black">現場觀察線索：</span>
            目前鎖定知識點「{question.knowledgePointName}」，留意文句中的情緒詞彙、對話語氣或結構前後呼應！
          </div>
          <div className="rounded-xl bg-white/85 p-2.5 border border-[#FFC2D2]">
            💬 <span className="font-black">圖書館證詞提示：</span>
            小桃書靈說：「推論答案時一定要回到文章原本證據，不要憑空猜測喔！」
          </div>
        </div>
      )}

      {notebookOpen && (
        <div className="mt-2 rounded-xl bg-white p-2.5 border border-[#FFB8CA] max-h-28 overflow-y-auto custom-scroll">
          <div className="text-sm font-black text-[#8F2442] mb-1">已整理至偵探筆記的破案線索：</div>
          {collectedClues.length === 0 ? (
            <div className="text-sm font-bold text-slate-400">答對題目即可將關鍵線索收錄進偵探筆記本！</div>
          ) : (
            <ul className="space-y-1 text-sm font-bold text-[#5A2D3B]">
              {collectedClues.map((c, idx) => (
                <li key={idx}>📌 {c}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
