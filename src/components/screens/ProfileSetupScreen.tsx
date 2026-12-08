import React, { useRef, useState } from 'react';
import { Plus, Trash2, Upload, Download, Sparkles } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { parseAndValidateBackupFile, triggerBackupDownload } from '../../services/BackupService';
import { LocalDatabase } from '../../services/LocalDatabase';
import { SoundService } from '../../services/SoundService';
import { LearniverseLogo } from '../ui/LearniverseLogo';
import { GlossyCoinIcon, GlossyStarIcon, HeroBeanPortrait } from '../ui/MascotIllustrations';
import { useSweetAlert } from '../ui/SweetAlert';
import { TITLE_CATALOG } from '../../data/titleCatalog';
import { TitleInsignia } from '../ui/TitleInsignia';

// 本機個人檔案建立與選擇畫面（不需連線註冊登入，所有資料皆存於目前瀏覽器）
export const ProfileSetupScreen: React.FC = () => {
  const { localProfiles, selectExistingProfile, deleteLocalProfile, importRestoredSave, setScreen } = useGame();
  const fileRef = useRef<HTMLInputElement>(null);
  const { confirm } = useSweetAlert();
  const [importError, setImportError] = useState<string | null>(null);
  const [exportingProfileId, setExportingProfileId] = useState<string | null>(null);

  const handleExportProfile = async (profileId: string) => {
    setImportError(null);
    setExportingProfileId(profileId);
    try {
      const save = await LocalDatabase.loadPlayerData(profileId);
      if (!save) throw new Error('找不到這個冒險者的完整存檔，請重新整理檔案清單後再試。');
      triggerBackupDownload(save);
      SoundService.playFanfare();
    } catch (error) {
      setImportError(error instanceof Error ? error.message : '匯出備份失敗，請稍後再試。');
      SoundService.playWrong();
    } finally {
      setExportingProfileId(null);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const res = await parseAndValidateBackupFile(file);
    if (!res.ok || !res.data) {
      SoundService.playWrong();
      setImportError(res.errorMessage || '備份檔驗證失敗');
      return;
    }
    SoundService.playFanfare();
    await importRestoredSave(res.data);
  };

  return (
    <div className="fixed inset-0 overflow-y-auto custom-scroll bg-gradient-to-b from-[#55B3FA] via-[#90D5FF] to-[#E6F7FF] flex flex-col items-center justify-center p-4 md:p-8">
      <div className="mb-6 flex flex-col items-center">
        <LearniverseLogo size="lg" />
      </div>

      <div className="w-full max-w-[980px] modal-card rounded-[32px] p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-[#4B2C08]">選擇冒險者檔案</h2>
            <p className="text-xs md:text-sm font-bold text-[#8A5A20]">
              純本機單人學習冒險（紀錄保存在此瀏覽器，可隨時匯出備份）
            </p>
          </div>
          <button
            onClick={() => {
              SoundService.playClick();
              setScreen('characterCreation');
            }}
            className="gold-cta inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black text-[#4A2805]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            建立新冒險者
          </button>
        </div>

        {localProfiles.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#DFB571] p-6 text-center">
            <div className="mx-auto w-20 h-20 mb-2">
              <HeroBeanPortrait className="w-20 h-20" />
            </div>
            <p className="text-base font-black text-[#5C3A12]">歡迎來到六年級 3D 學習冒險世界！</p>
            <p className="text-xs md:text-sm font-bold text-[#8B6837] mt-1">
              點擊上方「建立新冒險者」，只要 10 秒就能捏出你的可愛小星星出發囉！
            </p>
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('characterCreation');
              }}
              className="mt-4 gold-cta inline-flex items-center gap-2 px-6 py-3 rounded-full text-base font-black text-[#4A2805]"
            >
              <Sparkles className="w-5 h-5" />
              馬上建立我的角色
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-[min(52vh,520px)] overflow-y-auto custom-scroll pr-1">
            {localProfiles.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  SoundService.playClick();
                  selectExistingProfile(p.id);
                }}
                className="group relative flex items-center gap-3 p-3.5 rounded-2xl bg-white border-2 border-[#E4BE7E] hover:border-[#F29E1C] hover:shadow-md cursor-pointer transition w-full max-w-[460px] justify-self-center"
              >
                <HeroBeanPortrait bodyColor={p.appearance?.bodyColor || '#FFD140'} className="w-14 h-14 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-base text-[#4B2C08] truncate">{p.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#3A569E] text-white text-sm font-black">
                      Lv.{p.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs font-bold text-[#7A5928]">
                    <span className="inline-flex items-center gap-1">
                      <GlossyStarIcon className="w-4 h-4" />
                      {p.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GlossyCoinIcon className="w-4 h-4" />
                      {p.coins.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 min-w-0">
                    {(() => {
                      const title = TITLE_CATALOG.find((item) => item.id === p.equippedTitleId);
                      return title
                        ? <TitleInsignia title={title} compact className="max-w-full" />
                        : <span className="inline-flex items-center rounded-full border border-dashed border-[#D7C59D] bg-[#FFF9EA] px-2 py-1 text-[10px] font-black text-[#9A7A4A]">🏷️ 尚未裝備頭銜</span>;
                    })()}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleExportProfile(p.id);
                    }}
                    title={`匯出 ${p.name} 的 JSON 備份`}
                    disabled={exportingProfileId === p.id}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-sky-700 text-xs font-black hover:bg-sky-100 disabled:opacity-50 transition shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" /><span>匯出備份</span>
                  </button>
                  <button
                  onClick={(e) => {
                    e.stopPropagation();
                    void confirm({
                      title: '確定刪除冒險者？',
                      text: `即將刪除「${p.name}」的本機冒險紀錄。建議先匯出備份，刪除後無法直接復原！`,
                      confirmText: '刪除檔案',
                      cancelText: '保留檔案',
                      tone: 'danger',
                    }).then((accepted) => {
                      if (accepted) deleteLocalProfile(p.id);
                    });
                  }}
                  title="刪除此本機檔案"
                  className="p-2 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 匯入 JSON 備份還原區 */}
        <div className="mt-5 pt-4 border-t-2 border-[#EAD09B] flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#7F5C2D]">
            每個冒險者卡片右側可匯出該角色備份；也可匯入其他裝置的 JSON 備份：
          </div>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />
          <button
            onClick={() => fileRef.current?.click()}
            className="cream-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black text-[#5D370C]"
          >
            <Upload className="w-3.5 h-3.5" />
            匯入備份檔 (.json)
          </button>
        </div>
        {importError && (
          <div className="mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-700">
            ⚠️ {importError}
          </div>
        )}
      </div>
    </div>
  );
};
