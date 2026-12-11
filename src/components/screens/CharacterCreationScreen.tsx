import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { WebGLFallback } from '../three/WebGLFallback';
import { CharacterAppearance } from '../../types/learniverse';
import { useGame } from '../../state/GameContext';
import { SoundService } from '../../services/SoundService';
import { ChibiBeanMascot } from '../three/ChibiBeanMascot';
import { HandDrawnExpressionIcon, HandDrawnIcon } from '../ui/HandDrawnIcons';
import { EVERYDAY_COSTUME_PRESETS, EXPRESSION_OPTIONS, FANTASY_COSTUME_PRESETS } from '../../data/costumePresets';

const BODY_COLORS = [
  { id: '#FFD043', label: '金黃小星星（經典款）' },
  { id: '#FFE6D4', label: '奶油杏仁豆' },
  { id: '#FF98B5', label: '草莓粉粉圓' },
  { id: '#71B4FF', label: '天空藍莓果' },
  { id: '#7FD88E', label: '薄荷青蘋果' },
  { id: '#B69CFF', label: '薰衣草紫星' },
];

const STARTER_QUICK_SETS: { id: string; label: string; appearance: CharacterAppearance }[] = [
  {
    id: 'classic_explorer',
    label: '星光冒險家',
    appearance: {
      bodyColor: '#FFD043',
      outfitId: 'outfit_none',
      hairId: 'hair_none',
      hatId: 'hat_explorer_blue',
      accessoryId: 'acc_none',
      backpackId: 'bag_leather_star',
      shoesId: 'shoes_white_sneaker',
      expressionId: 'happy',
    },
  },
  ...EVERYDAY_COSTUME_PRESETS.map((p) => ({
    id: p.id,
    label: p.name,
    appearance: p.appearance,
  })),
];

/** 角色建立畫面（支援即時 3D 旋轉預覽與日常風格一套換裝＋七種表情選擇） */
export const CharacterCreationScreen: React.FC = () => {
  const { createNewProfile, localProfiles, setScreen } = useGame();
  const [name, setName] = useState('小星星');
  const [selectedPresetId, setSelectedPresetId] = useState('classic_explorer');
  const [appearance, setAppearance] = useState<CharacterAppearance>(
    STARTER_QUICK_SETS[0].appearance
  );
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    SoundService.playFanfare();
    await createNewProfile(name, appearance);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#55B3FA] via-[#9CD8FF] to-[#E6F7FF] flex items-start md:items-center justify-center p-3 sm:p-4 overflow-y-auto custom-scroll">
      <div className="w-full max-w-5xl modal-card rounded-[26px] md:rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-2 my-1 md:my-0 shrink-0">
        {/* 左半邊：即時 3D 角色旋轉展示舞台（手機直式自動精簡高度，避免把底部按鈕推到畫面外） */}
        <div className="relative h-60 sm:h-72 md:h-[540px] bg-gradient-to-b from-[#69BFFF] to-[#BCE7FF]">
          <Canvas fallback={<WebGLFallback sceneName="角色創建預覽" />} gl={{ antialias: false, powerPreference: 'default' }} shadows camera={{ position: [0, 1.35, 4.7], fov: 38 }}>
            <ambientLight intensity={0.68} />
            <hemisphereLight args={['#FFFFFF', '#FFE8BD', 1.05]} />
            <directionalLight position={[4, 8, 6]} intensity={1.15} castShadow />
            <directionalLight position={[-4, 2, 5]} intensity={0.55} color="#FFFDF5" />
            <Suspense fallback={null}>
              <mesh position={[0, -0.04, 0]} receiveShadow>
                <cylinderGeometry args={[1.35, 1.48, 0.2, 32]} />
                <meshStandardMaterial color="#FFE9B5" />
              </mesh>
              <ChibiBeanMascot appearance={appearance} position={[0, 0.06, 0]} scale={0.85} isBouncing />
              <OrbitControls target={[0, 0.85, 0]} enableZoom={false} enablePan={false} maxPolarAngle={Math.PI * 0.56} />
            </Suspense>
          </Canvas>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 rounded-full bg-white/95 border border-sky-200 text-sm font-black text-[#26438F] shadow">
            <HandDrawnIcon name="rotate" className="w-4 h-4" />
            拖曳可以 360° 轉動預覽造型
          </div>
          {localProfiles.length > 0 && (
            <button
              onClick={() => setScreen('profileSetup')}
              className="absolute top-4 left-4 cream-pill inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-black text-[#5C3408]"
            >
              <HandDrawnIcon name="arrowLeft" className="w-4 h-4" />
              返回檔案清單
            </button>
          )}
        </div>

        {/* 右半邊：外觀自訂表單（手機跟隨外層完整捲動，桌機於卡片內捲動） */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 md:p-7 flex flex-col justify-between gap-4 md:max-h-[90vh] md:overflow-y-auto custom-scroll">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-black text-[#4B2C08]">打造你的冒險夥伴</h2>
              <p className="text-sm font-bold text-[#8A5A20]">後續還能到「造型背包」切換 {FANTASY_COSTUME_PRESETS.length} 款奇幻套裝與各種配件喔！</p>
            </div>

            <div>
              <label className="block text-sm font-black text-[#6B4616] mb-1">冒險者暱稱</label>
              <input
                type="text"
                maxLength={12}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：小星星"
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#DDB674] text-base font-black text-[#4B2C08] focus:outline-none focus:border-[#F09A19]"
              />
            </div>

            <div>
              <label className="block text-sm font-black text-[#6B4616] mb-1.5">快速套用日常穿搭風格</label>
              <div className="grid grid-cols-2 gap-2">
                {STARTER_QUICK_SETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      SoundService.playClick();
                      setSelectedPresetId(preset.id);
                      setAppearance(preset.appearance);
                    }}
                    className={`px-3 py-2 rounded-xl text-sm font-black border-2 transition ${
                      selectedPresetId === preset.id
                        ? 'bg-[#FFEBA3] border-[#D9880C] text-[#4B2C08] shadow-sm'
                        : 'bg-white border-[#EAD0A0] text-[#7D5E33] hover:bg-[#FFF9E6]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-black text-[#6B4616] mb-1.5">選擇角色基底顏色</label>
              <div className="flex flex-wrap gap-2.5">
                {BODY_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => {
                      SoundService.playClick();
                      setAppearance((a) => ({ ...a, bodyColor: c.id }));
                    }}
                    className={`w-10 h-10 rounded-full border-3 shadow transition-transform ${
                      appearance.bodyColor === c.id ? 'border-[#314A94] scale-115 ring-2 ring-amber-300' : 'border-white'
                    }`}
                    style={{ backgroundColor: c.id }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-black text-[#6B4616] mb-1.5">選擇初始可愛表情</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {EXPRESSION_OPTIONS.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    title={`${exp.name}：${exp.description}`}
                    onClick={() => {
                      SoundService.playClick();
                      setAppearance((a) => ({ ...a, expressionId: exp.id }));
                    }}
                    className={`py-2 px-1 rounded-xl border-2 text-center transition ${
                      appearance.expressionId === exp.id
                        ? 'bg-[#FFEBA3] border-[#D9880C] scale-105'
                        : 'bg-white border-[#EAD0A0]'
                    }`}
                  >
                    <HandDrawnExpressionIcon expressionId={exp.id} className="w-8 h-8 mx-auto" />
                    <div className="text-[11px] font-black text-[#5C3408] mt-1 truncate">{exp.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="gold-cta w-full py-3.5 rounded-full text-lg font-black text-[#4A2805] inline-flex items-center justify-center gap-2"
          >
            <HandDrawnIcon name="check" className="w-6 h-6" />
            {creating ? '準備世界傳送中…' : '完成建立，進入 3D 大廳！'}
          </button>
        </form>
      </div>
    </div>
  );
};
