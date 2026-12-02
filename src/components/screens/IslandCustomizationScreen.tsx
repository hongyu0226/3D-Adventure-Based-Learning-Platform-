import React, { useState } from 'react';
import { ArrowLeft, Home, Plus, RotateCw, Save, Trash2 } from 'lucide-react';
import { IslandLayout, IslandPlacedItem } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { DreamIsland3D } from '../three/DreamIsland3D';
import { VirtualJoystick } from '../ui/VirtualJoystick';

const ROOF_COLORS = ['#5C8DF6', '#FF6B8B', '#FFBE2E', '#5AC476', '#9370F0'];
const WALL_COLORS = ['#FFF7E8', '#FFE8F0', '#E8F4FF', '#EAF9EE'];

// 個人夢幻島嶼自訂與 3D 擺設畫面（SRS 第 13.3 節：房屋風格、家具裝飾、科目獎盃展示，不含農場種植經營）
export const IslandCustomizationScreen: React.FC = () => {
  const { save, rewardsCatalog, setScreen, setModal, updateIslandLayout } = useGame();

  const [draft, setDraft] = useState<IslandLayout>(() =>
    save ? JSON.parse(JSON.stringify(save.islandLayout)) : {
      houseRoofColor: '#5C8DF6',
      houseWallColor: '#FFF7E8',
      groundTheme: 'meadow',
      placedItems: [],
      updatedAt: new Date().toISOString(),
    }
  );
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [placingItemId, setPlacingItemId] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  if (!save) return null;

  const ownedDecorations = rewardsCatalog.filter(
    (r) => (r.category === 'furniture' || r.category === 'trophy') && save.inventoryIds.includes(r.id)
  );

  const handlePlaceOrMove = (x: number, z: number) => {
    // 限制在島嶼圓盤安全區域內且避開房屋中央
    const dist = Math.hypot(x, z);
    if (dist > 6.5) return;
    // 房屋位於島嶼中央，保留安全緩衝區避免家具與建築重疊。
    // 城堡主體與右側鐘樓的保留矩形（世界座標中心約在 z=-2.5）。
    const insideHouseFootprint = x > -2.05 && x < 3.15 && z > -4.35 && z < -0.65;
    if (insideHouseFootprint) return;

    if (placingItemId) {
      SoundService.playCoin();
      const newItem: IslandPlacedItem = {
        instanceId: `item_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        itemId: placingItemId,
        x,
        z,
        rotationY: 0,
      };
      setDraft((prev) => ({ ...prev, placedItems: [...prev.placedItems, newItem] }));
      setSelectedInstanceId(newItem.instanceId);
      setPlacingItemId(null);
      return;
    }

    if (selectedInstanceId) {
      SoundService.playClick();
      setDraft((prev) => ({
        ...prev,
        placedItems: prev.placedItems.map((it) => (it.instanceId === selectedInstanceId ? { ...it, x, z } : it)),
      }));
    }
  };

  const handleRotateSelected = () => {
    if (!selectedInstanceId) return;
    SoundService.playClick();
    setDraft((prev) => ({
      ...prev,
      placedItems: prev.placedItems.map((it) =>
        it.instanceId === selectedInstanceId ? { ...it, rotationY: it.rotationY + Math.PI / 4 } : it
      ),
    }));
  };

  const handleRemoveSelected = () => {
    if (!selectedInstanceId) return;
    SoundService.playClick();
    setDraft((prev) => ({
      ...prev,
      placedItems: prev.placedItems.filter((it) => it.instanceId !== selectedInstanceId),
    }));
    setSelectedInstanceId(null);
  };

  const handleSaveIsland = () => {
    try {
      updateIslandLayout(draft);
      SoundService.playFanfare();
      setSaveNotice('✨ 已成功儲存你的夢幻島嶼配置！');
      setTimeout(() => setSaveNotice(null), 2600);
    } catch {
      // SRS 13.11：儲存失敗時保留編輯中狀態並提示使用者
      setSaveNotice('⚠️ 暫時無法寫入儲存，你的編輯畫面仍安全保留，請稍後再試或先匯出備份。');
    }
  };

  return (
    <div className="fixed inset-0 z-10 flex flex-col md:flex-row bg-[#7EC8FF]">
      {/* 主 3D 島嶼互動預覽畫布 */}
      <div className="relative flex-1 h-[58vh] md:h-full">
        <DreamIsland3D
          layout={draft}
          appearance={save.profile.appearance}
          selectedInstanceId={selectedInstanceId}
          onSelectInstance={(id) => {
            SoundService.playClick();
            setPlacingItemId(null);
            setSelectedInstanceId(id);
          }}
          onPlaceOrMoveTo={handlePlaceOrMove}
        />

        {/* 頂部導覽與操作提示 */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex gap-2 pointer-events-auto">
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('lobby');
              }}
              className="cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-black text-[#4B2C08]"
            >
              <ArrowLeft className="w-4 h-4" />
              返回 3D 主大廳
            </button>
            <button
              onClick={() => setModal('backpack')}
              className="navy-pill px-4 py-2 rounded-full text-xs font-black text-white"
            >
              🛍️ 購買更多家具與換裝
            </button>
          </div>

          <button
            onClick={handleSaveIsland}
            className="pointer-events-auto gold-cta inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-black text-[#4A2805]"
          >
            <Save className="w-4 h-4" />
            儲存島嶼佈置
          </button>
        </div>

        {(placingItemId || selectedInstanceId || saveNotice) && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white/95 border-2 border-[#E3BE7B] shadow-lg text-xs font-black text-[#4B2C08] whitespace-nowrap">
            {saveNotice
              ? saveNotice
              : placingItemId
              ? '👆 請直接點擊島嶼草地放置選定的物品！'
              : '👆 點擊其他空地可移動此物品，或使用右側旋轉／收回鈕'}
          </div>
        )}

        {/* 左方 3D 島嶼區內嵌虛擬搖桿與跳躍按鈕，讓玩家在自家島嶼也能散步與跳高高 */}
        <VirtualJoystick contained onInteract={handleSaveIsland} />
      </div>

      {/* 右側 / 下方島嶼編輯工具面板 */}
      <div className="w-full md:w-96 h-[42vh] md:h-full bg-[#FFFDF7] border-t-4 md:border-t-0 md:border-l-4 border-[#E0BB7B] p-4 overflow-y-auto custom-scroll space-y-4">
        <div>
          <h2 className="text-xl font-black text-[#4B2C08] flex items-center gap-2">
            <Home className="w-5 h-5 text-[#2CA0D9]" />
            {save.profile.name} 的夢幻島嶼
          </h2>
          <p className="text-xs font-bold text-[#8A6530] leading-relaxed">
            可用左下搖桿或 WASD＋空白鍵在自家島嶼自由散步跳躍！拖曳左方畫面可 360° 旋轉欣賞，點選草地擺放家具。
          </p>
        </div>

        {/* 小屋外觀與地景主題 */}
        <div className="rounded-2xl bg-white border-2 border-[#E7C98E] p-3.5 space-y-3">
          <div>
            <div className="text-xs font-black text-[#6B4616] mb-1.5">🏠 屋頂顏色</div>
            <div className="flex gap-2">
              {ROOF_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setDraft((p) => ({ ...p, houseRoofColor: c }))}
                  className={`w-7 h-7 rounded-full border-2 ${
                    draft.houseRoofColor === c ? 'border-[#254296] scale-115' : 'border-white shadow'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-black text-[#6B4616] mb-1.5">🧱 牆面配色</div>
            <div className="flex gap-2">
              {WALL_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setDraft((p) => ({ ...p, houseWallColor: c }))}
                  className={`w-7 h-7 rounded-full border-2 ${
                    draft.houseWallColor === c ? 'border-[#254296] scale-115' : 'border-slate-200'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-black text-[#6B4616] mb-1.5">🌿 島嶼地面風格</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'meadow', label: '青翠草地' },
                { id: 'starlight', label: '星光藍晶' },
                { id: 'beach', label: '陽光沙灘' },
              ].map((g) => (
                <button
                  key={g.id}
                  onClick={() => setDraft((p) => ({ ...p, groundTheme: g.id as IslandLayout['groundTheme'] }))}
                  className={`py-1.5 rounded-xl text-xs font-black border ${
                    draft.groundTheme === g.id
                      ? 'bg-[#FFEBA3] border-[#D9880C] text-[#4A2805]'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 選取中物件控制 */}
        {selectedInstanceId && (
          <div className="rounded-2xl bg-[#FFF6D6] border-2 border-[#E3B45A] p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#5C3A12]">已選取擺設物品</span>
            <div className="flex gap-1.5">
              <button
                onClick={handleRotateSelected}
                className="px-3 py-1 rounded-full bg-white border border-[#D4A04A] text-xs font-black text-[#4B2C08] inline-flex items-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" /> 旋轉
              </button>
              <button
                onClick={handleRemoveSelected}
                className="px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-xs font-black text-rose-700 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> 收回
              </button>
            </div>
          </div>
        )}

        {/* 已擁有的家具與科目紀念獎盃清單 */}
        <div className="space-y-2">
          <div className="text-xs font-black text-[#6B4616]">
            📦 我的家具與通關紀念獎盃（點擊再點草地擺放）：
          </div>
          <div className="grid grid-cols-1 gap-2">
            {ownedDecorations.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  SoundService.playClick();
                  setSelectedInstanceId(null);
                  setPlacingItemId(item.id);
                }}
                className={`text-left p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 transition ${
                  placingItemId === item.id
                    ? 'bg-[#D9F4FF] border-[#2CA0D9] shadow-sm'
                    : 'bg-white border-[#E5C996] hover:border-[#D9880C]'
                }`}
              >
                <div>
                  <div className="text-xs font-black text-[#4B2C08]">
                    {item.category === 'trophy' ? '🏆 ' : '✨ '}
                    {item.name}
                  </div>
                  <div className="text-xs font-bold text-[#8A6530]">{item.description}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#FFF2CE] text-[#6E4917] text-sm font-black inline-flex items-center gap-0.5 shrink-0">
                  <Plus className="w-3 h-3" /> 擺放
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
