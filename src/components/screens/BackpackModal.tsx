import React, { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { WebGLFallback } from '../three/WebGLFallback';
import { X } from 'lucide-react';
import { CharacterAppearance, RewardCatalogItem } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon } from '../ui/MascotIllustrations';
import { HandDrawnExpressionIcon, HandDrawnIcon, HandDrawnIconName } from '../ui/HandDrawnIcons';
import { ResourceBadges } from '../ui/ResourceBadges';
import { ChibiBeanMascot } from '../three/ChibiBeanMascot';
import {
  ALL_COSTUME_PRESETS,
  CostumePreset,
  EXPRESSION_OPTIONS,
  FANTASY_COSTUME_PRESETS,
} from '../../data/costumePresets';

const COLORS = ['#FFD043', '#FFE6D4', '#FF98B5', '#71B4FF', '#7FD88E', '#B69CFF'];

type BackpackTab =
  | 'presets'
  | 'outfit'
  | 'hair'
  | 'hat'
  | 'accessory'
  | 'backpack'
  | 'shoes'
  | 'expression';

const TAB_ITEMS: { id: BackpackTab; label: string; icon: HandDrawnIconName }[] = [
  { id: 'presets', label: '主題全套', icon: 'sparkles' },
  { id: 'outfit', label: '服裝', icon: 'shirt' },
  { id: 'hair', label: '髮型', icon: 'hair' },
  { id: 'hat', label: '帽子頭飾', icon: 'hat' },
  { id: 'accessory', label: '配件手持', icon: 'ribbon' },
  { id: 'backpack', label: '背包披風', icon: 'backpack' },
  { id: 'shoes', label: '鞋子', icon: 'shoes' },
  { id: 'expression', label: '七種表情', icon: 'smile' },
];

/** 背包、角色即時 3D 換裝與外觀商店畫面（支援全套主題預覽與自由混搭） */
export const BackpackModal: React.FC = () => {
  const {
    save,
    rewardsCatalog,
    setModal,
    updateAppearance,
    buyOrUnlockItem,
    unlockAndEquipBundle,
  } = useGame();
  const [tab, setTab] = useState<BackpackTab>('presets');
  const [previewAppearance, setPreviewAppearance] = useState<CharacterAppearance | null>(null);

  const rewardMap = useMemo(() => {
    const map = new Map<string, RewardCatalogItem>();
    rewardsCatalog.forEach((r) => map.set(r.id, r));
    return map;
  }, [rewardsCatalog]);

  if (!save) return null;

  const active3DAppearance = previewAppearance ?? save.profile.appearance;

  const isItemOwned = (item: RewardCatalogItem) =>
    Boolean(item.starterUnlocked) || save.inventoryIds.includes(item.id);

  const isEquipped = (item: RewardCatalogItem) => {
    const a = save.profile.appearance;
    return (
      a.outfitId === item.id ||
      a.hairId === item.id ||
      a.hatId === item.id ||
      a.accessoryId === item.id ||
      a.backpackId === item.id ||
      a.shoesId === item.id
    );
  };

  /** 計算一套完整造型尚需花費的金幣總額 */
  const getPresetPurchaseInfo = (preset: CostumePreset) => {
    const ids = [
      preset.appearance.outfitId,
      preset.appearance.hairId,
      preset.appearance.hatId,
      preset.appearance.accessoryId,
      preset.appearance.backpackId,
      preset.appearance.shoesId,
    ].filter((id): id is string => Boolean(id));

    const uniqueIds = Array.from(new Set(ids));
    const missingItems: { id: string; priceCoins: number; priceStars?: number }[] = [];
    for (const id of uniqueIds) {
      const catalogItem = rewardMap.get(id);
      if (catalogItem && !isItemOwned(catalogItem)) {
        missingItems.push({ id: catalogItem.id, priceCoins: catalogItem.priceCoins, priceStars: catalogItem.priceStars || 0 });
      }
    }
    const totalCost = missingItems.reduce((sum, x) => sum + x.priceCoins, 0);
    const totalStarCost = missingItems.reduce((sum, x) => sum + (x.priceStars || 0), 0);
    return { missingItems, totalCost, totalStarCost, allOwned: missingItems.length === 0 };
  };

  const handleEquipOrBuy = (item: RewardCatalogItem) => {
    const owned = isItemOwned(item);
    if (!owned) {
      if (item.category === 'trophy') return;
      if (save.profile.coins < item.priceCoins || save.profile.stars < (item.priceStars || 0)) {
        SoundService.playWrong();
        return;
      }
      const ok = buyOrUnlockItem(item.id, item.priceCoins, item.priceStars || 0);
      if (!ok) return;
    } else {
      SoundService.playClick();
    }

    setPreviewAppearance(null);
    const a = { ...save.profile.appearance };
    if (item.category === 'outfit') a.outfitId = item.id;
    else if (item.category === 'hair') a.hairId = item.id;
    else if (item.category === 'hat') a.hatId = item.id;
    else if (item.category === 'accessory') a.accessoryId = item.id;
    else if (item.category === 'backpack') a.backpackId = item.id;
    else if (item.category === 'shoes') a.shoesId = item.id;
    updateAppearance(a);
  };

  const handleApplyPreset = (preset: CostumePreset) => {
    const info = getPresetPurchaseInfo(preset);
    if (info.allOwned) {
      SoundService.playClick();
      setPreviewAppearance(null);
      updateAppearance(preset.appearance);
      return;
    }
    if (save.profile.coins < info.totalCost || save.profile.stars < info.totalStarCost) {
      SoundService.playWrong();
      return;
    }
    const ok = unlockAndEquipBundle(info.missingItems, preset.appearance);
    if (ok) {
      setPreviewAppearance(null);
    }
  };

  const items = rewardsCatalog.filter((r) => r.category === tab);

  return (
    <CartoonModal
      title="試衣間"
      subtitle={`收集 ${FANTASY_COSTUME_PRESETS.length} 款奇幻主題造型，點「試穿」可以預覽喔！部分稀有服裝需星星＋金幣解鎖`}
      icon={<HandDrawnIcon name="shirt" className="w-9 h-9" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-6xl"
      headerRight={
        <ResourceBadges stars={save.profile.stars} coins={save.profile.coins} size="sm" />
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 左側 3D 即時換裝展示區 */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative h-80 lg:h-96 rounded-3xl overflow-hidden bg-gradient-to-b from-[#69BFFF] to-[#BFE6FF] border-3 border-[#DFB975] shadow-inner">
            <Canvas fallback={<WebGLFallback sceneName="角色預覽" />} gl={{ antialias: false, powerPreference: 'default' }} shadows camera={{ position: [0, 1.32, 4.6], fov: 38 }}>
              <ambientLight intensity={0.68} />
              <hemisphereLight args={['#FFFFFF', '#FFE8BD', 1.05]} />
              <directionalLight position={[4, 7, 5]} intensity={1.15} castShadow />
              <directionalLight position={[-4, 2, 5]} intensity={0.55} color="#FFFDF5" />
              <Suspense fallback={null}>
                <mesh position={[0, -0.04, 0]} receiveShadow>
                  <cylinderGeometry args={[1.35, 1.48, 0.2, 32]} />
                  <meshStandardMaterial color="#FFE9B5" />
                </mesh>
                <ChibiBeanMascot appearance={active3DAppearance} position={[0, 0.06, 0]} scale={0.82} isBouncing />
                <OrbitControls target={[0, 0.85, 0]} enableZoom={false} enablePan={false} maxPolarAngle={Math.PI * 0.56} />
              </Suspense>
            </Canvas>

            {previewAppearance && (
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 bg-amber-950/80 text-amber-100 px-3 py-1.5 rounded-2xl text-sm font-black backdrop-blur-sm">
                <span>目前為預覽試穿狀態</span>
                <button
                  onClick={() => {
                    SoundService.playClick();
                    setPreviewAppearance(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-amber-950 text-xs font-black"
                >
                  <X className="w-3.5 h-3.5" />
                  回到目前穿搭
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#E4BE7E] p-3.5">
            <div className="text-sm font-black text-[#6B4616] mb-2">更換角色基底顏色：</div>
            <div className="flex flex-wrap gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    SoundService.playClick();
                    setPreviewAppearance(null);
                    updateAppearance({ ...save.profile.appearance, bodyColor: c });
                  }}
                  className={`w-9 h-9 rounded-full border-2 transition ${save.profile.appearance.bodyColor === c
                    ? 'border-[#314A94] scale-115 ring-2 ring-amber-300'
                    : 'border-white shadow'
                    }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 右側分頁與物品清單 */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {TAB_ITEMS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  SoundService.playClick();
                  setTab(t.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-black border transition ${tab === t.id
                  ? 'bg-[#FFBE2E] text-[#4A2805] border-[#C97B0C] shadow-sm'
                  : 'bg-white text-[#6B4A1E] border-[#DFBC81] hover:bg-[#FFF9E6]'
                  }`}
              >
                <HandDrawnIcon name={t.icon} className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>

          {/* 主題全套套裝頁面（日常混搭與奇幻主題） */}
          {tab === 'presets' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto custom-scroll pr-1">
              {ALL_COSTUME_PRESETS.map((preset) => {
                const info = getPresetPurchaseInfo(preset);
                const canAfford = save.profile.coins >= info.totalCost && save.profile.stars >= info.totalStarCost;
                const isActive =
                  save.profile.appearance.outfitId === preset.appearance.outfitId &&
                  save.profile.appearance.hatId === preset.appearance.hatId;

                return (
                  <div
                    key={preset.id}
                    className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 ${isActive
                      ? 'bg-[#FFF5CC] border-[#E09214]'
                      : preset.tier === 'fantasy'
                        ? 'bg-gradient-to-br from-white to-[#F6F3FF] border-[#D9CCFF]'
                        : 'bg-white border-[#E5C996]'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-black text-[#4B2C08]">{preset.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-black ${preset.tier === 'everyday'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                            }`}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#7D5E33] mt-1">{preset.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => {
                          SoundService.playClick();
                          setPreviewAppearance(preset.appearance);
                        }}
                        className="shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-full bg-sky-50 border border-sky-300 text-sky-900 text-xs font-black inline-flex items-center gap-1 hover:bg-sky-100"
                      >
                        <HandDrawnIcon name="eye" className="w-3.5 h-3.5 shrink-0" />
                        <span>試穿</span>
                      </button>

                      {info.allOwned ? (
                        <button
                          onClick={() => handleApplyPreset(preset)}
                          className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${isActive ? 'bg-emerald-500 text-white' : 'cream-pill text-[#4B2C08]'
                            }`}
                        >
                          {isActive ? <HandDrawnIcon name="check" className="w-3.5 h-3.5 shrink-0" /> : <HandDrawnIcon name="sparkles" className="w-3.5 h-3.5 shrink-0" />}
                          <span>{isActive ? '穿戴中' : '整套換上'}</span>
                        </button>
                      ) : (
                        <button
                          disabled={!canAfford}
                          onClick={() => handleApplyPreset(preset)}
                          className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${canAfford
                            ? 'gold-cta text-[#4A2805] cursor-pointer'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                        >
                          <GlossyCoinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{info.totalCost}</span>
                          {info.totalStarCost > 0 && (
                            <>
                              <GlossyStarIcon className="w-3.5 h-3.5 ml-0.5 shrink-0" />
                              <span>{info.totalStarCost}</span>
                            </>
                          )}
                          <span className="ml-0.5">解鎖</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 七大表情切換頁 */}
          {tab === 'expression' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto custom-scroll pr-1">
              {EXPRESSION_OPTIONS.map((exp) => {
                const isSelected = save.profile.appearance.expressionId === exp.id;
                return (
                  <div
                    key={exp.id}
                    className={`rounded-2xl border-2 p-4 flex items-center justify-between gap-3 ${isSelected ? 'bg-[#FFF5CC] border-[#E09214]' : 'bg-white border-[#E5C996]'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <HandDrawnExpressionIcon expressionId={exp.id} className="w-10 h-10" />
                      <div>
                        <div className="text-base font-black text-[#4B2C08]">{exp.name}</div>
                        <div className="text-sm font-bold text-[#7D5E33]">{exp.description}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        SoundService.playClick();
                        setPreviewAppearance(null);
                        updateAppearance({ ...save.profile.appearance, expressionId: exp.id });
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-black shrink-0 ${isSelected ? 'bg-emerald-500 text-white' : 'cream-pill text-[#4B2C08]'
                        }`}
                    >
                      {isSelected ? '使用中' : '切換'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 單品部件分類清單頁（服裝／髮型／帽子／配件／背包／鞋子／家具／獎盃） */}
          {tab !== 'presets' && tab !== 'expression' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto custom-scroll pr-1">
              {items.map((item) => {
                const owned = isItemOwned(item);
                const equipped = isEquipped(item);
                const canAfford = save.profile.coins >= item.priceCoins && save.profile.stars >= (item.priceStars || 0);
                const isEquipable = ['outfit', 'hair', 'hat', 'accessory', 'backpack', 'shoes'].includes(
                  item.category
                );

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2 ${equipped ? 'bg-[#FFF5CC] border-[#E09214]' : 'bg-white border-[#E5C996]'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-black text-[#4B2C08]">{item.name}</span>
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                      </div>
                      <p className="text-sm font-bold text-[#7D5E33] mt-1">{item.description}</p>
                      <div className="text-xs font-black text-[#9C7338] mt-1">{item.unlockConditionText}</div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {isEquipable && !owned && (
                        <button
                          onClick={() => {
                            SoundService.playClick();
                            const preview = { ...active3DAppearance };
                            if (item.category === 'outfit') preview.outfitId = item.id;
                            else if (item.category === 'hair') preview.hairId = item.id;
                            else if (item.category === 'hat') preview.hatId = item.id;
                            else if (item.category === 'accessory') preview.accessoryId = item.id;
                            else if (item.category === 'backpack') preview.backpackId = item.id;
                            else if (item.category === 'shoes') preview.shoesId = item.id;
                            setPreviewAppearance(preview);
                          }}
                          className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-sky-50 border border-sky-300 text-sky-900 text-xs font-black inline-flex items-center gap-1"
                        >
                          <HandDrawnIcon name="eye" className="w-3.5 h-3.5 shrink-0" />
                          <span>試穿</span>
                        </button>
                      )}

                      <div className="ml-auto shrink-0">
                        {owned ? (
                          isEquipable ? (
                            <button
                              onClick={() => handleEquipOrBuy(item)}
                              className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${equipped ? 'bg-emerald-500 text-white' : 'cream-pill text-[#4B2C08]'
                                }`}
                            >
                              {equipped ? <HandDrawnIcon name="check" className="w-3.5 h-3.5 shrink-0" /> : <HandDrawnIcon name="sparkles" className="w-3.5 h-3.5 shrink-0" />}
                              <span>{equipped ? '穿戴中' : '換上此裝扮'}</span>
                            </button>
                          ) : (
                            <span className="whitespace-nowrap px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                              ✓ 已收藏（可於島嶼擺設）
                            </span>
                          )
                        ) : item.category === 'trophy' ? (
                          <span className="whitespace-nowrap inline-flex items-center gap-1 text-xs font-black text-slate-400">
                            <HandDrawnIcon name="lock" className="w-3.5 h-3.5 shrink-0" /> 過關專屬獎勵
                          </span>
                        ) : (
                          <button
                            disabled={!canAfford}
                            onClick={() => handleEquipOrBuy(item)}
                            className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${canAfford
                              ? 'gold-cta text-[#4A2805] cursor-pointer'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                          >
                            <GlossyCoinIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.priceCoins}</span>
                            {(item.priceStars || 0) > 0 && (
                              <>
                                <GlossyStarIcon className="w-3.5 h-3.5 ml-0.5 shrink-0" />
                                <span>{item.priceStars}</span>
                              </>
                            )}
                            <span className="ml-0.5">解鎖</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </CartoonModal>
  );
};
