import React from 'react';
import { KeyRound, Map, Volume2, Languages } from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';
import { SoundService } from '../../services/SoundService';
import { useGame } from '../../state/GameContext';

// 英文專屬玩法「知識逃脫尋寶」：雙語任務面板、語音播放、金鑰匙與藏寶圖收集進度
export const TreasureEscapePanel: React.FC<{
  question: QuestionItem;
  keysCollected: number;
  totalKeys: number;
}> = ({ question, keysCollected, totalKeys }) => {
  const { save, updateSettings } = useGame();
  const isEnglishOnlyHint = save?.settings.englishHintLanguage === 'english';

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#E6F3FF] to-[#D4EAFF] border-2 border-[#75B6FF] p-3 md:p-4 mb-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-[#1B4A8A]">
          <Map className="w-5 h-5 text-[#3784E8]" />
          <span>知識逃脫尋寶・English Adventure Harbor</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-800">
            <KeyRound className="w-3.5 h-3.5" />
            金鑰匙：{keysCollected}/{totalKeys}
          </span>
          <button
            type="button"
            onClick={() =>
              updateSettings({
                englishHintLanguage: isEnglishOnlyHint ? 'bilingual' : 'english',
              })
            }
            className="px-2.5 py-1 rounded-full bg-white border border-[#82C4FF] text-sm font-black text-[#1B4A8A] inline-flex items-center gap-1"
          >
            <Languages className="w-3.5 h-3.5" />
            {isEnglishOnlyHint ? '目前：純英提示' : '目前：中英雙語提示'}
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2 border border-[#A5D3FF]">
        <div className="text-xs font-bold text-[#254F8C]">
          {isEnglishOnlyHint
            ? `Mission: Focus on "${question.knowledgePointId}" to unlock the golden key!`
            : `⚓ 尋寶任務：破解「${question.knowledgePointName}」機關即可收下通往出口的金鑰匙！`}
        </div>
        {question.audioText && (
          <button
            type="button"
            onClick={() => SoundService.speakEnglish(question.audioText!)}
            className="candy-btn px-3.5 py-1.5 rounded-full bg-[#479BFF] text-white text-xs font-black inline-flex items-center gap-1.5 shadow"
          >
            <Volume2 className="w-4 h-4" />
            播放 / 重聽英語發音
          </button>
        )}
      </div>
    </div>
  );
};
