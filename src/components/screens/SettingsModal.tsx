import React, { useRef, useState } from 'react';
import { useGame } from '../../state/GameContext';
import { parseAndValidateBackupFile, triggerBackupDownload } from '../../services/BackupService';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 系統設定、畫質調整、考試日期與 JSON 本機資料備份匯出/匯入畫面（SRS 6 #23 & 9.5）
export const SettingsModal: React.FC = () => {
  const { save, updateSettings, importRestoredSave, setModal } = useGame();
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!save) return null;

  const s = save.settings;

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await parseAndValidateBackupFile(file);
    if (!res.ok || !res.data) {
      SoundService.playWrong();
      setStatusMsg({ ok: false, text: res.errorMessage || '備份檔驗證失敗' });
      return;
    }
    SoundService.playFanfare();
    await importRestoredSave(res.data);
    setStatusMsg({ ok: true, text: '備份檔案驗證通過並成功還原！目前設定視窗會保持開啟。' });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <CartoonModal
      title="遊戲設定與學習資料備份"
      subtitle="所有進度皆安全儲存在本機瀏覽器，建議定期匯出 JSON 備份檔"
      icon={<HandDrawnIcon name="settings" className="w-9 h-9" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* 考試目標日期 */}
        <div className="rounded-2xl bg-white border-2 border-[#E4BE7E] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <HandDrawnIcon name="calendar" className="w-6 h-6" />
            <div>
              <div className="text-sm font-black text-[#4B2C08]">期末考目標日期（排程計算基準）</div>
              <div className="text-xs font-bold text-[#8A6530]">預設為 2027 年 1 月中旬，可依學校實際考期微調</div>
            </div>
          </div>
          <input
            type="date"
            value={s.examDate}
            onChange={(e) => updateSettings({ examDate: e.target.value })}
            className="px-3 py-1.5 rounded-xl border-2 border-[#DDB674] text-sm font-black text-[#4B2C08]"
          />
        </div>

        {/* 3D 效能畫質預設（支援低階裝置降特效順暢遊玩，SRS 10.2 & 13.11） */}
        <div className="rounded-2xl bg-white border-2 border-[#E4BE7E] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-black text-[#4B2C08]">
            <HandDrawnIcon name="monitor" className="w-6 h-6" />
            <span>3D 場景效能與畫質模式</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'high', title: '高畫質特效', desc: '全陰影・雲朵粒子' },
              { id: 'balanced', title: '標準平衡', desc: '順暢畫質兼顧' },
              { id: 'low', title: '節能流暢', desc: '關閉陰影與雲粒' },
            ].map((q) => (
              <button
                key={q.id}
                onClick={() => {
                  SoundService.playClick();
                  updateSettings({ graphicsQuality: q.id as typeof s.graphicsQuality });
                }}
                className={`p-2.5 rounded-xl border-2 text-left transition ${
                  s.graphicsQuality === q.id
                    ? 'bg-[#FFEBA3] border-[#D9880C] text-[#4A2805]'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="text-xs font-black">{q.title}</div>
                <div className="text-xs font-bold opacity-80">{q.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 音效、背景音樂與英文朗讀語速 */}
        <div className="rounded-2xl bg-white border-2 border-[#E4BE7E] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-black text-[#4B2C08]">
              <HandDrawnIcon name="volume" className="w-5 h-5" />
              <span>遊戲互動音效</span>
            </div>
            <button
              onClick={() => updateSettings({ sfxEnabled: !s.sfxEnabled })}
              className={`px-4 py-1.5 rounded-full text-xs font-black ${
                s.sfxEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {s.sfxEnabled ? '開啟中' : '已靜音'}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <div>
              <div className="text-xs font-black text-[#4B2C08]">背景音樂</div>
              <div className="text-xs font-bold text-[#8A6530]">柔和合成環境旋律；需在瀏覽器允許播放後啟動</div>
            </div>
            <button onClick={() => updateSettings({ bgmEnabled: !s.bgmEnabled })}
              className={`px-4 py-1.5 rounded-full text-xs font-black ${s.bgmEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
              {s.bgmEnabled ? '背景音樂開啟' : '背景音樂關閉'}
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-black text-[#6B4616]">背景音樂音量：{Math.round(((s.bgmVolume ?? 0.22) / 0.4) * 100)}%</span>
            <input type="range" min="0" max="0.4" step="0.01" value={s.bgmVolume ?? 0.22}
              onChange={(e) => updateSettings({ bgmVolume: Number(e.target.value) })}
              disabled={!s.bgmEnabled} aria-label="背景音樂音量" className="w-40 accent-[#479BFF]" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-[#6B4616]">英語發音朗讀語速：{s.speechRate}x</span>
            <input
              type="range"
              min="0.7"
              max="1.15"
              step="0.05"
              value={s.speechRate}
              onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })}
              className="w-40 accent-[#479BFF]"
            />
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <div>
              <div className="text-xs font-black text-[#4B2C08]">全單元自由預覽模式</div>
              <div className="text-sm font-bold text-[#8A6530]">開啟後可直接預覽測試全部 42 個單元不需逐一解鎖</div>
            </div>
            <button
              onClick={() => updateSettings({ unlockAllPreview: !s.unlockAllPreview })}
              className={`px-4 py-1.5 rounded-full text-xs font-black ${
                s.unlockAllPreview ? 'bg-amber-400 text-[#4A2805]' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {s.unlockAllPreview ? '已開啟全預覽' : '循序解鎖（預設）'}
            </button>
          </div>
        </div>

        {/* 本機 JSON 匯出／匯入備份區（SRS 6 & 9.5） */}
        <div className="rounded-2xl bg-[#FFF6DC] border-2 border-[#E3B867] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-black text-[#4B2C08]">
            <HandDrawnIcon name="shield" className="w-5 h-5" />
            <span>本機進度 JSON 備份與還原</span>
          </div>
          <p className="text-sm font-bold text-[#7D5E33] leading-relaxed">
            提醒：本平台採用純瀏覽器本機儲存，清除網站資料會造成進度遺失。匯出的備份檔案僅供個人保管，請勿隨意公開分享。
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                SoundService.playCoin();
                triggerBackupDownload(save);
                setStatusMsg({ ok: true, text: '已匯出下載最新 JSON 備份檔！' });
              }}
              className="gold-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black text-[#4A2805]"
            >
              <HandDrawnIcon name="download" className="w-4 h-4" />
              匯出我的進度備份 (.json)
            </button>
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
            <button
              onClick={() => fileRef.current?.click()}
              className="cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black text-[#5C3408]"
            >
              <HandDrawnIcon name="upload" className="w-4 h-4" />
              匯入備份檔還原
            </button>
          </div>
          {statusMsg && (
            <div
              className={`p-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                statusMsg.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              <HandDrawnIcon name={statusMsg.ok ? 'check' : 'alert'} className="w-4 h-4 shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
          )}
        </div>
      </div>
    </CartoonModal>
  );
};
