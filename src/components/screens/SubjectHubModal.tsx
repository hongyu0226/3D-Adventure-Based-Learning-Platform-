import React from 'react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { GlossyStarIcon, SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 點擊「開始冒險」後彈出的五大科目與夢幻島嶼快速傳送中樞
export const SubjectHubModal: React.FC = () => {
  const { subjects, subjectSummaries, setModal, enterSubjectWorld, openChapterMap, setScreen } = useGame();

  return (
    <CartoonModal
      title="選擇你的學習冒險世界"
      subtitle="五大科目 × 五種專屬遊戲模式，或前往打造你的個人夢幻島嶼！"
      icon={<HandDrawnIcon name="compass" className="w-9 h-9" />}
      onClose={() => setModal(null)}
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {subjects.map((sub) => {
            const sum = subjectSummaries?.[sub.id];
            const earnedStars = sum?.earnedStars || 0;
            const maxStars = sum?.maxStars || 18;
            return (
              <div
                key={sub.id}
                className="rounded-3xl bg-white border-3 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition"
                style={{ borderColor: sub.accentColor }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner"
                        style={{ backgroundColor: `${sub.accentColor}38` }}
                      >
                        <SubjectBadgeIcon subjectId={sub.id} className="w-9 h-9" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-[#3D270C] tracking-wide">{sub.name}</span>
                          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {sub.textbook}
                          </span>
                        </div>
                        <div className="text-xs font-extrabold tracking-wide" style={{ color: sub.themeColor }}>
                          {sub.worldName}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 px-3 py-2.5 rounded-2xl bg-[#FFF9ED] border border-[#F0DCBA] space-y-1">
                    <div className="text-xs font-black text-[#6E4917] tracking-wide flex items-center gap-1.5">
                      <HandDrawnIcon name="gamepad" className="w-4 h-4 shrink-0" />
                      <span>代表玩法：{sub.gameModeName}</span>
                    </div>
                    <p className="text-sm font-bold text-[#7A592B] leading-relaxed tracking-wide">{sub.gameModeDescription}</p>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between text-xs md:text-sm font-black text-[#6E5025] tracking-wide">
                    <span>單元進度：{sum?.completedUnitsCount || 0}/{sum?.totalUnitsCount || 6} 關</span>
                    <span className="inline-flex items-center gap-1">
                      <GlossyStarIcon className="w-4 h-4 shrink-0" />
                      <span>{earnedStars}/{maxStars}</span>
                    </span>
                  </div>
                  {(sum?.weakPointCount || 0) > 0 && (
                    <div className="mt-2 text-xs md:text-sm font-black text-rose-600 tracking-wide flex items-center gap-1.5">
                      <HandDrawnIcon name="alert" className="w-4 h-4 shrink-0" />
                      <span>有 {sum?.weakPointCount} 個知識點建議加強複習</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => enterSubjectWorld(sub.id)}
                    className="candy-btn py-2.5 px-3 rounded-xl text-xs md:text-sm font-black text-white shadow tracking-wide"
                    style={{ backgroundColor: sub.themeColor }}
                  >
                    進入 3D 世界
                  </button>
                  <button
                    onClick={() => openChapterMap(sub.id)}
                    className="cream-pill py-2.5 px-3 rounded-xl text-xs md:text-sm font-black text-[#4B2C08] inline-flex items-center justify-center gap-1 tracking-wide"
                  >
                    直接選關卡
                    <HandDrawnIcon name="chevronRight" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* 第六格：個人夢幻島嶼入口 */}
          <div className="rounded-3xl bg-gradient-to-br from-[#E2F9FF] to-[#D1F2FF] border-3 border-[#73D2F6] p-5 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-inner">
                  <HandDrawnIcon name="island" className="w-8 h-8" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-lg font-black text-[#124563] tracking-wide">個人夢幻島嶼</div>
                  <div className="text-xs font-extrabold text-[#1E75A3] tracking-wide">所有科目共用養成空間</div>
                </div>
              </div>
              <p className="mt-3.5 text-sm font-bold text-[#2B5B78] leading-relaxed tracking-wide">
                佈置你的夢想小屋、花園路燈、星空望遠鏡，還能把各科過關獲得的紀念獎盃全部展示在島嶼上！
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  SoundService.playClick();
                  setModal(null);
                  setScreen('islandCustomization');
                }}
                className="candy-btn py-2.5 px-3 rounded-xl text-xs md:text-sm font-black text-white bg-[#2CA0D9] shadow inline-flex items-center justify-center gap-1.5 tracking-wide"
              >
                <HandDrawnIcon name="island" className="w-4 h-4" />
                佈置島嶼
              </button>
              <button
                onClick={() => {
                  SoundService.playClick();
                  setModal('backpack');
                }}
                className="cream-pill py-2.5 px-3 rounded-xl text-xs md:text-sm font-black text-[#4B2C08] inline-flex items-center justify-center gap-1.5 tracking-wide"
              >
                <HandDrawnIcon name="shirt" className="w-4 h-4" />
                換裝背包
              </button>
            </div>
          </div>
        </div>

        {/* 底部快捷學習分析條 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFF6DC] border-2 border-[#E4BE7B] px-4 py-3">
          <div className="flex items-center gap-2 text-xs md:text-sm font-black text-[#5C3A12]">
            <HandDrawnIcon name="chart" className="w-5 h-5" />
            <span>想一次查看五科弱點與期末考衝刺排程？</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                SoundService.playClick();
                setModal('tutorial');
              }}
              className="cream-pill px-3.5 py-1.5 rounded-full text-xs font-black text-[#5C3408]"
            >
              操作指南
            </button>
            <button
              onClick={() => {
                SoundService.playClick();
                setModal('learningCenter');
              }}
              className="gold-cta px-4 py-1.5 rounded-full text-xs font-black text-[#4A2805]"
            >
              前往學習中心
            </button>
          </div>
        </div>
      </div>
    </CartoonModal>
  );
};
