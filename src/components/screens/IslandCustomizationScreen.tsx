import React, { useState } from 'react';
import { IslandLayout, IslandPlacedItem } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { DreamIsland3D } from '../three/DreamIsland3D';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { ResourceBadges } from '../ui/ResourceBadges';
import { VirtualJoystick } from '../ui/VirtualJoystick';

const ROOF_COLORS = ['#5C8DF6', '#FF6B8B', '#FFBE2E', '#5AC476', '#9370F0'];
const WALL_COLORS = ['#FFF7E8', '#FFE8F0', '#E8F4FF', '#EAF9EE'];

// 個人夢幻島嶼自訂與 3D 擺設畫面（全螢幕 3D 浮空島＋右側精緻懸浮分頁工具卡，不再上下撐開）
export const IslandCustomizationScreen: React.FC = () => {
  const { save, rewardsCatalog, setScreen, setModal, updateIslandLayout } = useGame();

  const [draft, setDraft] = useState<IslandLayout>(() =>
    save
      ? JSON.parse(JSON.stringify(save.islandLayout))
      : {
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
  const [panelTab, setPanelTab] = useState<'style' | 'items'>('style');
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  if (!save) return null;

  const ownedDecorations = rewardsCatalog.filter(
    (r) => (r.category === 'furniture' || r.category === 'trophy') && save.inventoryIds.includes(r.id)
  );

  const handlePlaceOrMove = (x: number, z: number) => {
    const dist = Math.hypot(x, z);
    if (dist > 6.5) return;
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
      updateIslandLayout({ ...draft, updatedAt: new Date().toISOString() });
      SoundService.playFanfare();
      setSaveNotice('已儲存你的個人夢幻島嶼佈置！');
      window.setTimeout(() => setSaveNotice(null), 2400);
    } catch {
      SoundService.playWrong();
      setSaveNotice('儲存失敗，請確認瀏覽器儲存空間是否已滿');
      window.setTimeout(() => setSaveNotice(null), 3200);
    }
  };

  return (
    <div className="fixed inset-0 z-10 bg-[#7EC8FF] overflow-hidden">
      {/* 全畫面 3D 個人夢幻島嶼互動畫布 */}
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

      {/* 頂部導覽與星幣資源列 */}
      <div className="absolute top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              SoundService.playClick();
              setScreen('lobby');
            }}
            className="cream-pill inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-xs md:text-sm font-black text-[#4B2C08] cursor-pointer"
          >
            <HandDrawnIcon name="arrowLeft" className="w-4 h-4" />
            返回主大廳
          </button>
          <button
            onClick={() => {
              SoundService.playClick();
              setModal('islandShop');
            }}
            className="navy-pill inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-xs md:text-sm font-black text-white cursor-pointer"
          >
            <HandDrawnIcon name="sofa" className="w-4 h-4" />
            購買島嶼家具
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <ResourceBadges stars={save.profile.stars} coins={save.profile.coins} size="sm" />
          <button
            onClick={handleSaveIsland}
            className="gold-cta inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-xs md:text-sm font-black text-[#4A2805] cursor-pointer"
          >
            <HandDrawnIcon name="save" className="w-4 h-4" />
            儲存島嶼佈置
          </button>
        </div>
      </div>

      {/* 懸浮佈置面板：手機直式靠底部避免遮擋頂部「儲存島嶼佈置」，桌機懸浮於右上側 */}
      <div className="absolute bottom-3 left-3 right-3 md:bottom-auto md:left-auto md:top-20 md:right-4 z-30 md:w-[21.5rem] pointer-events-auto">
        <div className="modal-card rounded-[24px] md:rounded-[26px] overflow-hidden backdrop-blur-md max-h-[44vh] md:max-h-[calc(100vh-7rem)] flex flex-col">
          {/* 卡片標題列＋收合按鈕 */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b-2 border-[#EAD09B] bg-gradient-to-r from-[#FFFDF7] to-[#FFF4D6]">
            <div className="flex items-center gap-2 min-w-0">
              <HandDrawnIcon name="island" className="w-6 h-6 shrink-0" />
              <h2 className="text-base font-black text-[#4B2C08] truncate">
                {save.profile.name} 的夢幻島嶼
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                SoundService.playClick();
                setPanelCollapsed((v) => !v);
              }}
              className="shrink-0 whitespace-nowrap rounded-full border border-[#DFB975] bg-white px-2.5 py-1 text-[11px] font-black text-[#6B4616] hover:bg-[#FFF6DC] cursor-pointer"
            >
              {panelCollapsed ? '展開佈置' : '收合'}
            </button>
          </div>

          {!panelCollapsed && (
            <div className="p-3.5 space-y-3 max-h-[min(56vh,430px)] overflow-y-auto custom-scroll">
              {/* 兩大分頁切換：外觀風格 / 家具獎盃 */}
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#F5E6C8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    SoundService.playClick();
                    setPanelTab('style');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full py-1.5 text-xs font-black transition cursor-pointer ${panelTab === 'style'
                    ? 'bg-white text-[#4B2C08] shadow-sm'
                    : 'text-[#7A5928] hover:text-[#4B2C08]'
                    }`}
                >
                  <HandDrawnIcon name="home" className="w-4 h-4" />
                  外觀風格
                </button>
                <button
                  type="button"
                  onClick={() => {
                    SoundService.playClick();
                    setPanelTab('items');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full py-1.5 text-xs font-black transition cursor-pointer ${panelTab === 'items'
                    ? 'bg-white text-[#4B2C08] shadow-sm'
                    : 'text-[#7A5928] hover:text-[#4B2C08]'
                    }`}
                >
                  <HandDrawnIcon name="sofa" className="w-4 h-4" />
                  家具獎盃 ({ownedDecorations.length})
                </button>
              </div>

              {/* 選取中物件快速操作條 */}
              {selectedInstanceId && (
                <div className="rounded-2xl bg-[#FFF6D6] border-2 border-[#E3B45A] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#5C3A12] whitespace-nowrap">已選取物品</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleRotateSelected}
                      className="px-2.5 py-1 rounded-full bg-white border border-[#D4A04A] text-xs font-black text-[#4B2C08] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <HandDrawnIcon name="rotate" className="w-3.5 h-3.5" /> 旋轉
                    </button>
                    <button
                      onClick={handleRemoveSelected}
                      className="px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300 text-xs font-black text-rose-700 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <HandDrawnIcon name="trash" className="w-3.5 h-3.5" /> 收回
                    </button>
                  </div>
                </div>
              )}

              {/* 分頁一：小屋外觀與地景風格 */}
              {panelTab === 'style' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-white border border-[#E7C98E] p-3 space-y-2.5">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#6B4616] mb-1.5">
                        <HandDrawnIcon name="home" className="w-4 h-4" />
                        <span>屋頂顏色</span>
                      </div>
                      <div className="flex gap-2">
                        {ROOF_COLORS.map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              SoundService.playClick();
                              setDraft((p) => ({ ...p, houseRoofColor: c }));
                            }}
                            className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${draft.houseRoofColor === c ? 'border-[#254296] scale-115 ring-2 ring-amber-300' : 'border-slate-200'
                              }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#6B4616] mb-1.5">
                        <HandDrawnIcon name="sparkles" className="w-4 h-4" />
                        <span>牆面配色</span>
                      </div>
                      <div className="flex gap-2">
                        {WALL_COLORS.map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              SoundService.playClick();
                              setDraft((p) => ({ ...p, houseWallColor: c }));
                            }}
                            className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${draft.houseWallColor === c ? 'border-[#254296] scale-115 ring-2 ring-amber-300' : 'border-slate-200'
                              }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#6B4616] mb-1.5">
                        <HandDrawnIcon name="island" className="w-4 h-4" />
                        <span>島嶼地面風格</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'meadow', label: '青翠草地' },
                          { id: 'starlight', label: '星光藍晶' },
                          { id: 'beach', label: '陽光沙灘' },
                        ].map((g) => (
                          <button
                            key={g.id}
                            onClick={() => {
                              SoundService.playClick();
                              setDraft((p) => ({ ...p, groundTheme: g.id as IslandLayout['groundTheme'] }));
                            }}
                            className={`py-1.5 rounded-xl text-xs font-black border whitespace-nowrap cursor-pointer transition ${draft.groundTheme === g.id
                              ? 'bg-[#FFEBA3] border-[#D9880C] text-[#4A2805] shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-[#FFF9E6]'
                              }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* 分頁二：家具與通關獎盃清單 */}
              {panelTab === 'items' && (
                <div className="space-y-2">
                  {ownedDecorations.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-dashed border-[#DFB571] p-4 text-center text-xs font-bold text-[#8A6530]">
                      尚未擁有島嶼裝飾，點上方「購買島嶼家具」去逛逛吧！
                    </div>
                  ) : (
                    ownedDecorations.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          SoundService.playClick();
                          setSelectedInstanceId(null);
                          setPlacingItemId(item.id);
                        }}
                        className={`w-full text-left p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 transition cursor-pointer ${placingItemId === item.id
                          ? 'bg-[#D9F4FF] border-[#2CA0D9] shadow-sm'
                          : 'bg-white border-[#E5C996] hover:border-[#D9880C]'
                          }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-xs font-black text-[#4B2C08]">
                            <HandDrawnIcon name={item.category === 'trophy' ? 'trophy' : 'sparkles'} className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.name}</span>
                          </div>
                          <div className="text-[11px] font-bold text-[#8A6530] truncate mt-0.5">{item.description}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#FFF2CE] text-[#6E4917] text-xs font-black inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                          <HandDrawnIcon name="plus" className="w-3.5 h-3.5" /> 擺放
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 底部操作狀態提示膠囊 */}
      {(placingItemId || selectedInstanceId || saveNotice) && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 border-2 border-[#E3BE7B] shadow-lg text-xs font-black text-[#4B2C08] whitespace-nowrap">
          <HandDrawnIcon name={saveNotice ? 'check' : 'sparkles'} className="w-4 h-4" />
          <span>
            {saveNotice
              ? saveNotice
              : placingItemId
                ? '請直接點擊島嶼草地放置選定的物品！'
                : '點擊其他空地可移動此物品'}
          </span>
        </div>
      )}

      {/* 左下星辰羅盤搖桿與右下星翼跳躍按鈕 */}
      <VirtualJoystick contained onInteract={handleSaveIsland} />
    </div>
  );
};
