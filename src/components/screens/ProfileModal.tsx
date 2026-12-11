import React, { useState } from 'react';
import { Edit3 } from 'lucide-react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon, HeroBeanPortrait } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { TitleInsignia } from '../ui/TitleInsignia';

// 個人檔案彈窗（顯示角色等級、累積獎盃收藏，並提供快捷前往背包換裝、個人島嶼與切換本機檔案）
export const ProfileModal: React.FC = () => {
  const { save, titles, setModal, setScreen, updateProfileName, switchProfileScreen } = useGame();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(save?.profile.name || '');

  if (!save) return null;

  const xpPct = Math.min(100, Math.round((save.profile.xp / Math.max(1, save.profile.xpToNext)) * 100));
  const trophyCount = save.inventoryIds.filter((id) => id.startsWith('trophy_')).length;
  const equippedTitle = titles.find((title) => title.id === save.equippedTitleId);

  return (
    <CartoonModal
      title="冒險者個人檔案"
      subtitle={`建立日期：${save.profile.createdAt.slice(0, 10)}`}
      icon={<HeroBeanPortrait bodyColor={save.profile.appearance.bodyColor} className="w-11 h-11" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="rounded-3xl bg-white border-2 border-[#E3BE7B] p-4 flex flex-wrap items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#BCE4FF] border-3 border-[#E5B85C] flex items-center justify-center shrink-0">
            <HeroBeanPortrait bodyColor={save.profile.appearance.bodyColor} className="w-18 h-18" />
          </div>
          <div className="flex-1 min-w-[200px] space-y-1.5">
            {editing ? (
              <div className="flex gap-2">
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={12}
                  className="px-3 py-1 rounded-xl border-2 border-[#DDB674] text-sm font-black text-[#4B2C08]"
                />
                <button
                  onClick={() => {
                    updateProfileName(draftName);
                    setEditing(false);
                  }}
                  className="px-3 py-1 rounded-xl bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1"
                >
                  <HandDrawnIcon name="check" className="w-4 h-4" /> 儲存
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-[#4B2C08]">{save.profile.name}</span>
                <button onClick={() => setEditing(true)} className="text-slate-400 hover:text-[#4B2C08]">
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setModal('achievements')}
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-black text-violet-800"
              title="前往成就館收藏與切換頭銜"
            >
              {equippedTitle ? <TitleInsignia title={equippedTitle} compact /> : <span className="inline-flex items-center gap-1"><HandDrawnIcon name="tag" className="w-4 h-4" />尚未裝備頭銜</span>}
              <span className="opacity-70">・切換</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#3A569E] text-white text-xs font-black">
                Lv.{save.profile.level}
              </span>
              <div className="flex-1 h-3 rounded-full bg-[#EDE0C6] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#FF9C1A] to-[#FFD94A]" style={{ width: `${Math.max(8, xpPct)}%` }} />
              </div>
              <span className="text-xs font-black text-[#7A5928]">
                {save.profile.xp}/{save.profile.xpToNext}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-black text-[#5C3A12] pt-1">
              <span className="inline-flex items-center gap-1">
                <GlossyStarIcon className="w-4 h-4" /> {save.profile.stars} 顆星星
              </span>
              <span className="inline-flex items-center gap-1">
                <GlossyCoinIcon className="w-4 h-4" /> {save.profile.coins.toLocaleString()} 金幣
              </span>
              <span className="inline-flex items-center gap-1">
                <HandDrawnIcon name="trophy" className="w-4 h-4" /> {trophyCount}/5 科獎盃
              </span>
            </div>
          </div>
        </div>

        {/* 快捷功能按鈕群 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('backpack');
            }}
            className="cream-pill p-3.5 rounded-2xl flex items-center gap-3 text-left"
          >
            <HandDrawnIcon name="shirt" className="w-7 h-7" />
            <div>
              <div className="text-sm font-black text-[#4B2C08]">背包與 3D 換裝</div>
              <div className="text-sm font-bold text-[#8A6530]">更換帽子、眼鏡、背包與購物</div>
            </div>
          </button>

          <button
            onClick={() => {
              SoundService.playClick();
              setModal(null);
              setScreen('islandCustomization');
            }}
            className="cream-pill p-3.5 rounded-2xl flex items-center gap-3 text-left"
          >
            <HandDrawnIcon name="island" className="w-7 h-7" />
            <div>
              <div className="text-sm font-black text-[#4B2C08]">前往個人夢幻島嶼</div>
              <div className="text-sm font-bold text-[#8A6530]">佈置小屋、家具與科目獎盃</div>
            </div>
          </button>

          <button
            onClick={() => {
              SoundService.playClick();
              setModal('learningCenter');
            }}
            className="cream-pill p-3.5 rounded-2xl flex items-center gap-3 text-left"
          >
            <HandDrawnIcon name="chart" className="w-7 h-7" />
            <div>
              <div className="text-sm font-black text-[#4B2C08]">學習中心與弱點報告</div>
              <div className="text-sm font-bold text-[#8A6530]">查看各科正確率與模擬測驗</div>
            </div>
          </button>

          <button
            onClick={() => {
              SoundService.playClick();
              switchProfileScreen();
            }}
            className="cream-pill p-3.5 rounded-2xl flex items-center gap-3 text-left"
          >
            <HandDrawnIcon name="users" className="w-7 h-7" />
            <div>
              <div className="text-sm font-black text-[#4B2C08]">切換／建立其他檔案</div>
              <div className="text-sm font-bold text-[#8A6530]">多本機角色管理與備份還原</div>
            </div>
          </button>
        </div>
      </div>
    </CartoonModal>
  );
};
