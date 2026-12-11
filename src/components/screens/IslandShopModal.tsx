import React, { useState } from 'react';
import { RewardCatalogItem } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyCoinIcon, GlossyStarIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';
import { ResourceBadges } from '../ui/ResourceBadges';

/** 個人夢幻島嶼專屬商店彈窗（僅顯示島嶼家具與科目通關紀念獎盃，與角色換裝完全分離） */
export const IslandShopModal: React.FC = () => {
  const { save, rewardsCatalog, setModal, buyOrUnlockItem } = useGame();
  const [tab, setTab] = useState<'furniture' | 'trophy'>('furniture');

  if (!save) return null;

  const isItemOwned = (item: RewardCatalogItem) =>
    Boolean(item.starterUnlocked) || save.inventoryIds.includes(item.id);

  const items = rewardsCatalog.filter((r) => r.category === tab);

  const handleBuy = (item: RewardCatalogItem) => {
    if (isItemOwned(item) || item.category === 'trophy') return;
    if (save.profile.coins < item.priceCoins || save.profile.stars < (item.priceStars || 0)) {
      SoundService.playWrong();
      return;
    }
    buyOrUnlockItem(item.id, item.priceCoins, item.priceStars || 0);
  };

  return (
    <CartoonModal
      title="夢幻島嶼家具商店"
      subtitle="專為個人夢幻島嶼設計的庭園家具與通關獎盃，購買後即可回到島嶼自由擺設！"
      icon={<HandDrawnIcon name="island" className="w-9 h-9" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-4xl"
      headerRight={<ResourceBadges stars={save.profile.stars} coins={save.profile.coins} size="sm" />}
    >
      <div className="space-y-4">
        {/* 分頁切換：島嶼家具 / 科目獎盃 */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              SoundService.playClick();
              setTab('furniture');
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-sm font-black border-2 transition cursor-pointer ${
              tab === 'furniture'
                ? 'bg-[#FFBE2E] text-[#4A2805] border-[#C97B0C] shadow-sm'
                : 'bg-white text-[#6B4A1E] border-[#DFBC81] hover:bg-[#FFF9E6]'
            }`}
          >
            <HandDrawnIcon name="sofa" className="w-4 h-4" />
            島嶼家具 ({rewardsCatalog.filter((r) => r.category === 'furniture').length})
          </button>
          <button
            onClick={() => {
              SoundService.playClick();
              setTab('trophy');
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-sm font-black border-2 transition cursor-pointer ${
              tab === 'trophy'
                ? 'bg-[#FFBE2E] text-[#4A2805] border-[#C97B0C] shadow-sm'
                : 'bg-white text-[#6B4A1E] border-[#DFBC81] hover:bg-[#FFF9E6]'
            }`}
          >
            <HandDrawnIcon name="trophy" className="w-4 h-4" />
            科目獎盃 ({rewardsCatalog.filter((r) => r.category === 'trophy').length})
          </button>
        </div>

        {/* 商品網格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[440px] overflow-y-auto custom-scroll pr-1">
          {items.map((item) => {
            const owned = isItemOwned(item);
            const canAfford = save.profile.coins >= item.priceCoins && save.profile.stars >= (item.priceStars || 0);

            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                  owned ? 'bg-[#F4FFF7] border-emerald-300' : 'bg-white border-[#E5C996]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <HandDrawnIcon name={item.category === 'trophy' ? 'trophy' : 'sofa'} className="w-5 h-5 shrink-0" />
                      <span className="text-base font-black text-[#4B2C08] truncate">{item.name}</span>
                    </div>
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                  <p className="text-sm font-bold text-[#7D5E33] mt-1.5">{item.description}</p>
                  <div className="text-xs font-black text-[#9C7338] mt-1">{item.unlockConditionText}</div>
                </div>

                <div className="flex items-center justify-end pt-1">
                  {owned ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                      <HandDrawnIcon name="check" className="w-4 h-4" />
                      已收藏（可回島嶼擺設）
                    </span>
                  ) : item.category === 'trophy' ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-black text-slate-400">
                      <HandDrawnIcon name="lock" className="w-4 h-4" />
                      過關專屬獎勵
                    </span>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => handleBuy(item)}
                      className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1 ${
                        canAfford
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
                      <span className="ml-0.5">購買</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CartoonModal>
  );
};
