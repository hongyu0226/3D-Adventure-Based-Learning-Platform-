import React, { useEffect, useState } from 'react';
import { QuestionItem } from '../../types/learniverse';
import { SoundService } from '../../services/SoundService';
import { useGame } from '../../state/GameContext';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 英文專屬玩法「知識逃脫尋寶」：雙語任務面板、語音播放、金鑰匙與藏寶圖收集進度
export const TreasureEscapePanel: React.FC<{
  question: QuestionItem;
  keysCollected: number;
  totalKeys: number;
}> = ({ question, keysCollected, totalKeys }) => {
  const { save, updateSettings } = useGame();
  const isEnglishOnlyHint = save?.settings.englishHintLanguage === 'english';
  const [audioUnavailable, setAudioUnavailable] = useState(false);

  useEffect(() => {
    setAudioUnavailable(false);
  }, [question.id]);

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#E6F3FF] to-[#D4EAFF] border-2 border-[#75B6FF] p-3 sm:p-4 mb-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 text-sm font-black text-[#1B4A8A]">
          <HandDrawnIcon name="map" className="w-5 h-5 shrink-0" />
          <span className="break-words">知識逃脫尋寶・English Adventure Harbor</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-800">
            <HandDrawnIcon name="key" className="w-4 h-4 shrink-0" />
            金鑰匙：{keysCollected}/{totalKeys}
          </span>
          <button
            type="button"
            onClick={() =>
              updateSettings({
                englishHintLanguage: isEnglishOnlyHint ? 'bilingual' : 'english',
              })
            }
            className="px-2.5 py-1 rounded-full bg-white border border-[#82C4FF] text-sm font-black text-[#1B4A8A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HandDrawnIcon name="book" className="w-4 h-4 shrink-0" />
            {isEnglishOnlyHint ? '目前：純英提示' : '目前：中英雙語提示'}
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2 border border-[#A5D3FF]">
        <div className="min-w-0 flex-1 text-xs font-bold text-[#254F8C] break-words inline-flex items-start gap-1.5">
          <HandDrawnIcon name="compass" className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {isEnglishOnlyHint
              ? `Mission: Focus on "${question.knowledgePointId}" to unlock the golden key!`
              : `尋寶任務：破解「${question.knowledgePointName}」機關即可收下通往出口的金鑰匙！`}
          </span>
        </div>
        {question.audioText && (
          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              aria-label="播放或重播英文語音"
              onClick={() => {
                setAudioUnavailable(false);
                const started = SoundService.speakEnglish(
                  question.audioText!,
                  () => setAudioUnavailable(true)
                );
                if (!started) setAudioUnavailable(true);
              }}
              className="candy-btn px-3.5 py-1.5 rounded-full bg-[#479BFF] text-white text-xs font-black inline-flex items-center gap-1.5 shadow cursor-pointer"
            >
              <HandDrawnIcon name="volume" className="w-4 h-4" />
              播放／重播英語語音
            </button>
            <span className="text-[10px] font-bold text-[#315A88]">
              瀏覽器語音合成（TTS）｜非教材原版音檔
            </span>
            {audioUnavailable && (
              <span role="alert" className="max-w-[260px] text-right text-[10px] font-bold text-rose-700">
                此瀏覽器無法播放語音，請檢查裝置語音設定。
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
