import React, { useState } from 'react';
import { Compass, Cpu } from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 自然專屬玩法「科學實驗逃脫」：包含安全提醒與遵守真實科學因果的互動式實驗裝置台
export const ScienceEscapePanel: React.FC<{
  question: QuestionItem;
  unlockedApparatusCount: number;
}> = ({ question, unlockedApparatusCount }) => {
  // 根據知識點提供真實符合教材因果的迷你科學觀察儀器模擬
  const isCompass = question.knowledgePointId.includes('compass') || question.knowledgePointId.includes('current');
  const isElectro = question.knowledgePointId.includes('electromagnet') || question.knowledgePointId.includes('em');

  const [batteryDir, setBatteryDir] = useState<'forward' | 'reverse' | 'off'>('off');
  const [coilTurns, setCoilTurns] = useState<30 | 60>(30);
  const [batteryCount, setBatteryCount] = useState<1 | 2>(1);
  const [animalEnv, setAnimalEnv] = useState<'water' | 'land'>('water');

  const needleAngle = batteryDir === 'off' ? 0 : batteryDir === 'forward' ? -38 : 38;
  const paperClipsPicked = batteryDir === 'off' ? 0 : (coilTurns === 60 ? 11 : 5) * batteryCount;

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#F2ECFF] to-[#E6DCFF] border-2 border-[#B399F8] p-3 sm:p-4 mb-3 space-y-2.5 min-w-0">
      {/* 安全提醒橫幅（SRS 13.2.5） */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-black text-[#4B2F99]">
          <HandDrawnIcon name="flask" className="w-5 h-5 shrink-0" />
          <span>科學實驗逃脫・觀察模擬實驗台</span>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-purple-300 text-xs font-black text-purple-800">
          <HandDrawnIcon name="key" className="w-3.5 h-3.5 shrink-0" />
          <span>已解鎖機關數：{unlockedApparatusCount}</span>
        </span>
      </div>

      <div className="flex flex-wrap items-start gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs sm:text-sm font-bold text-amber-900">
        <HandDrawnIcon name="alert" className="w-4 h-4 shrink-0 mt-0.5" />
        <span className="min-w-0 flex-1 break-words">
          實驗安全守則：{isCompass || isElectro ? '通電測試完請立刻斷電避免電線短路發燙；' : '觀察小動物請勿拍打驚嚇或傷害生命；'}請依實際因果現象推理機關！
        </span>
      </div>

      {/* 互動科學模擬器 */}
      {isCompass ? (
        <div className="rounded-xl bg-white p-3 border border-purple-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative w-16 h-16 rounded-full border-3 border-[#4B2F99] bg-slate-50 flex items-center justify-center">
              <Compass
                className="w-11 h-11 text-rose-500 transition-transform duration-300"
                style={{ transform: `rotate(${needleAngle}deg)` }}
              />
              <span className="absolute -top-2 bg-white px-1 text-xs font-black text-slate-600">N</span>
            </div>
            <div className="min-w-0 flex-1 text-xs font-bold text-[#473380] break-words">
              <div className="font-black">互動觀察：通電直導線（南北向正上方）</div>
              <div>
                目前狀態：
                {batteryDir === 'off'
                  ? '斷電中（指北針受地磁影響指向正北 0°）'
                  : batteryDir === 'forward'
                  ? '正向通電（磁針向左/西偏轉約 38°）'
                  : '電池反接（電流反向 → 磁針向右/東偏轉約 38°！）'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setBatteryDir('forward')}
              className={`px-2.5 py-1 rounded-lg text-sm font-black border ${
                batteryDir === 'forward' ? 'bg-purple-600 text-white border-purple-700' : 'bg-purple-50 text-purple-800 border-purple-200'
              }`}
            >
              正向通電
            </button>
            <button
              type="button"
              onClick={() => setBatteryDir('reverse')}
              className={`px-2.5 py-1 rounded-lg text-sm font-black border ${
                batteryDir === 'reverse' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-indigo-50 text-indigo-800 border-indigo-200'
              }`}
            >
              電池反接
            </button>
            <button
              type="button"
              onClick={() => setBatteryDir('off')}
              className={`px-2.5 py-1 rounded-lg text-sm font-black border ${
                batteryDir === 'off' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              安全斷電
            </button>
          </div>
        </div>
      ) : isElectro ? (
        <div className="rounded-xl bg-white p-3 border border-purple-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex flex-col items-center justify-center text-purple-800">
              <Cpu className="w-6 h-6" />
              <span className="text-sm font-black">{paperClipsPicked} 根</span>
            </div>
            <div className="min-w-0 flex-1 text-xs font-bold text-[#473380] break-words">
              <div className="font-black">互動實驗：電磁鐵吸力操縱變因台</div>
              <div>
                設定：{coilTurns} 圈 × 串聯 {batteryCount} 顆電池 → 可吸起約 {paperClipsPicked} 根迴紋針
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCoilTurns((t) => (t === 30 ? 60 : 30))}
              className="px-2.5 py-1 rounded-lg text-sm font-black bg-purple-100 text-purple-900 border border-purple-300"
            >
              切換線圈：{coilTurns} 圈
            </button>
            <button
              type="button"
              onClick={() => setBatteryCount((b) => (b === 1 ? 2 : 1))}
              className="px-2.5 py-1 rounded-lg text-sm font-black bg-indigo-100 text-indigo-900 border border-indigo-300"
            >
              串聯電池：{batteryCount} 顆
            </button>
            <button
              type="button"
              onClick={() => setBatteryDir((d) => (d === 'off' ? 'forward' : 'off'))}
              className={`px-2.5 py-1 rounded-lg text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
                batteryDir === 'off' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              <HandDrawnIcon name={batteryDir === 'off' ? 'bolt' : 'shield'} className="w-4 h-4" />
              <span>{batteryDir === 'off' ? '接通測試' : '斷電消磁'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-white p-3 border border-purple-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1 text-xs font-bold text-[#473380] break-words">
            <HandDrawnIcon name="eye" className="w-5 h-5 shrink-0" />
            <div className="min-w-0 break-words">
              <span className="font-black">生物生態觀察鏡（{animalEnv === 'water' ? '水域環境' : '陸地環境'}）：</span>
              {animalEnv === 'water'
                ? '魚類用鰓交換水中溶氧、流線體型擺動尾鰭；但鯨豚與海龜仍須浮出水面用肺呼吸！'
                : '成蛙、鳥類與哺乳類用肺呼吸；昆蟲用氣門與氣管；蚯蚓須保持皮膚濕潤呼吸！'}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAnimalEnv('water')}
              className={`px-2.5 py-1 rounded-lg text-sm font-black ${
                animalEnv === 'water' ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-800'
              }`}
            >
              觀察水域生物
            </button>
            <button
              type="button"
              onClick={() => setAnimalEnv('land')}
              className={`px-2.5 py-1 rounded-lg text-sm font-black ${
                animalEnv === 'land' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800'
              }`}
            >
              觀察陸域生物
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
