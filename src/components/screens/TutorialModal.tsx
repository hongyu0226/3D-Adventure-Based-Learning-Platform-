import React, { useState } from 'react';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { CartoonModal } from '../ui/CartoonPrimitives';
import { HeroBeanPortrait } from '../ui/MascotIllustrations';
import { HandDrawnIcon } from '../ui/HandDrawnIcons';

// 新手冒險教學導覽彈窗（介紹 3D 操作與「兩次作答＋提示＋完整教學」學習機制）
export const TutorialModal: React.FC = () => {
  const { markTutorialCompleted, save } = useGame();
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: '自由探索 3D 知識學園廣場！',
      icon: <HandDrawnIcon name="gamepad" className="w-10 h-10" />,
      body: '拖曳畫面可以 360° 旋轉視角，使用左下角星辰羅盤搖桿移動、右下角按鈕跳躍與施展技能！走到各科目神殿底座或直接點擊招牌即可進入學習世界。',
    },
    {
      title: '五大科目 × 五種專屬遊戲冒險',
      icon: <HandDrawnIcon name="sparkles" className="w-10 h-10" />,
      body: '國語化身推理偵探、英文聽音尋寶逃脫、數學挑戰 3D 空中跑酷、社會打出五大知識策略卡、自然親手安全模擬科學實驗！全部 42 個單元共有 840 道六年級精選題目等你來挑戰！',
    },
    {
      title: '不怕答錯！暖心兩次作答與詳解系統',
      icon: <HandDrawnIcon name="book" className="w-10 h-10" />,
      body: '第一次答錯時不會直接公布答案，而是給你方向提示讓你再想一次！第二次若仍未答對，就會開啟「完整教學＋圖解＋相似確認題」確保你真正學會，且不會卡關被鎖住！',
    },
  ];

  const cur = steps[step];

  return (
    <CartoonModal
      title="冒險者新手指南"
      subtitle={`歡迎來到 LEARNIVERSE，${save?.profile.name || '小星星'}！`}
      icon={<HeroBeanPortrait bodyColor={save?.profile.appearance.bodyColor} className="w-11 h-11" />}
      onClose={markTutorialCompleted}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex justify-center gap-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-full transition-all ${
                idx === step ? 'w-10 bg-[#FFB324]' : 'w-3 bg-[#E5CCA0]'
              }`}
            />
          ))}
        </div>

        <div className="rounded-3xl bg-white border-2 border-[#E6C78F] p-5 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF6DC] flex items-center justify-center shadow-inner">
            {cur.icon}
          </div>
          <h3 className="text-xl font-black text-[#4B2C08]">{cur.title}</h3>
          <p className="text-sm font-bold text-[#6E5025] leading-relaxed">{cur.body}</p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={markTutorialCompleted}
            className="text-xs font-black text-[#8A6736] hover:underline px-3 py-2"
          >
            略過教學
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => {
                  SoundService.playClick();
                  setStep((s) => s - 1);
                }}
                className="cream-pill px-4 py-2 rounded-full text-sm font-black text-[#5C3408]"
              >
                上一步
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                onClick={() => {
                  SoundService.playClick();
                  setStep((s) => s + 1);
                }}
                className="gold-cta px-6 py-2 rounded-full text-sm font-black text-[#4A2805]"
              >
                下一步 →
              </button>
            ) : (
              <button
                onClick={() => {
                  SoundService.playFanfare();
                  markTutorialCompleted();
                }}
                className="gold-cta px-6 py-2 rounded-full text-sm font-black text-[#4A2805]"
              >
                我準備好了，開始冒險！
              </button>
            )}
          </div>
        </div>
      </div>
    </CartoonModal>
  );
};
