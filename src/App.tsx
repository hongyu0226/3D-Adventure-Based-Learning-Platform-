import React, { Suspense, lazy, useEffect } from 'react';
import { GameProvider, useGame } from './state/GameContext';
import { BgmTrackId, SoundService } from './services/SoundService';
import { resolveEggyStageConfig } from './data/eggyStageMatrix';
import { LoadingScreen } from './components/screens/LoadingScreen';
import { VirtualJoystick } from './components/ui/VirtualJoystick';
import { HandDrawnIcon } from './components/ui/HandDrawnIcons';
import { SubjectBadgeIcon } from './components/ui/MascotIllustrations';
import { SweetAlertProvider } from './components/ui/SweetAlert';


// 依畫面需求載入獨立 chunk，避免初次進站同時下載所有 3D 場景與次要彈窗。
const MainLobbyScene = lazy(() => import('./components/three/MainLobbyScene').then((m) => ({ default: m.MainLobbyScene })));
const SubjectWorldScene = lazy(() => import('./components/three/SubjectWorldScene').then((m) => ({ default: m.SubjectWorldScene })));
const MainLobbyHUD = lazy(() => import('./components/screens/MainLobbyHUD').then((m) => ({ default: m.MainLobbyHUD })));
const ProfileSetupScreen = lazy(() => import('./components/screens/ProfileSetupScreen').then((m) => ({ default: m.ProfileSetupScreen })));
const CharacterCreationScreen = lazy(() => import('./components/screens/CharacterCreationScreen').then((m) => ({ default: m.CharacterCreationScreen })));
const TutorialModal = lazy(() => import('./components/screens/TutorialModal').then((m) => ({ default: m.TutorialModal })));
const SubjectHubModal = lazy(() => import('./components/screens/SubjectHubModal').then((m) => ({ default: m.SubjectHubModal })));
const ChapterMapScreen = lazy(() => import('./components/screens/ChapterMapScreen').then((m) => ({ default: m.ChapterMapScreen })));
const LevelIntroModal = lazy(() => import('./components/screens/LevelIntroModal').then((m) => ({ default: m.LevelIntroModal })));
const QuizExperienceScreen = lazy(() => import('./components/screens/QuizExperienceScreen').then((m) => ({ default: m.QuizExperienceScreen })));
const VideoLessonModal = lazy(() => import('./components/screens/VideoLessonModal').then((m) => ({ default: m.VideoLessonModal })));
const WrongAnswerBookModal = lazy(() => import('./components/screens/WrongAnswerBookModal').then((m) => ({ default: m.WrongAnswerBookModal })));
const LearningCenterModal = lazy(() => import('./components/screens/LearningCenterModal').then((m) => ({ default: m.LearningCenterModal })));
const DailyTasksModal = lazy(() => import('./components/screens/DailyTasksModal').then((m) => ({ default: m.DailyTasksModal })));
const AchievementsModal = lazy(() => import('./components/screens/AchievementsModal').then((m) => ({ default: m.AchievementsModal })));
const BackpackModal = lazy(() => import('./components/screens/BackpackModal').then((m) => ({ default: m.BackpackModal })));
const IslandShopModal = lazy(() => import('./components/screens/IslandShopModal').then((m) => ({ default: m.IslandShopModal })));
const IslandCustomizationScreen = lazy(() => import('./components/screens/IslandCustomizationScreen').then((m) => ({ default: m.IslandCustomizationScreen })));
const ProfileModal = lazy(() => import('./components/screens/ProfileModal').then((m) => ({ default: m.ProfileModal })));
const SettingsModal = lazy(() => import('./components/screens/SettingsModal').then((m) => ({ default: m.SettingsModal })));

// 3D 場景錯誤邊界保護（防止低階裝置 WebGL 異常導致整個學習平台白屏）
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('LEARNIVERSE application startup error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-b from-[#59B5FA] to-[#BFE6FF] p-6">
          <div className="modal-card w-full max-w-lg space-y-4 rounded-3xl p-6 text-center">
            <h1 className="text-2xl font-black text-[#4B2C08]">冒險世界暫時無法載入</h1>
            <p className="text-sm font-bold text-[#7A5928]">
              程式啟動時遇到錯誤。請重新整理頁面；如果問題持續，請將瀏覽器 Console 的錯誤訊息提供給開發者。
            </p>
            {import.meta.env.DEV && (
              <pre className="max-h-36 overflow-auto rounded-xl bg-black/5 p-3 text-left text-xs text-[#4B2C08] whitespace-pre-wrap">
                {this.state.error.message}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gold-cta rounded-full px-6 py-3 text-sm font-black text-[#4A2805]"
            >
              重新整理
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; onFallbackToHub: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; onFallbackToHub: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('LEARNIVERSE 3D scene initialization error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-gradient-to-b from-[#59B5FA] to-[#BFE6FF] flex items-center justify-center p-6">
          <div className="modal-card rounded-3xl p-6 max-w-md text-center space-y-3">
            <h2 className="text-xl font-black text-[#4B2C08]">3D 場景無法初始化</h2>
            <p className="text-xs font-bold text-[#7A5928]">
              這通常與瀏覽器 WebGL 2／WASM 執行環境或 3D 資源載入有關，不代表 GitHub Pages 禁止 3D。你可以先進入不依賴 3D 的章節地圖繼續學習。
            </p>
            <details className="rounded-xl bg-black/5 p-3 text-left">
              <summary className="cursor-pointer text-xs font-black text-[#4B2C08]">查看技術錯誤訊息</summary>
              <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-words text-[11px] text-[#5B3C18]">{this.state.message || '沒有提供錯誤訊息'}</pre>
            </details>
            <div className="flex justify-center gap-2">
              <button
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onFallbackToHub();
                }}
                className="gold-cta px-5 py-2.5 rounded-full text-sm font-black text-[#4A2805]"
              >
                前往章節地圖繼續學習
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AppContent: React.FC = () => {
  const {
    screen,
    setScreen,
    modal,
    subjects,
    selectedSubjectId,
    activeQuiz,
    openChapterMap,
    videoLessonQuestion,
    setVideoLessonQuestion,
  } = useGame();

  // 依據目前所在大廳、科目世界與蛋仔關卡模式，自動切換對應主題背景配樂
  useEffect(() => {
    let track: BgmTrackId = 'lobby';
    let stageSeed = 0;
    if (screen === 'subjectWorld' || screen === 'chapterMap') {
      track = selectedSubjectId;
    } else if (screen === 'islandCustomization') {
      track = 'stage_sky_islands';
    } else if (screen === 'quizMode' && activeQuiz) {
      const subjectIndex = ['chinese', 'english', 'math', 'social', 'science'].indexOf(activeQuiz.subjectId);
      const diffIndex = activeQuiz.difficulty === 'basic' ? 0 : activeQuiz.difficulty === 'intermediate' ? 1 : 2;
      stageSeed = (activeQuiz.unit?.order || 1) + Math.max(0, subjectIndex) * 3 + diffIndex * 2;
      if (activeQuiz.isBoss) {
        track = 'stage_boss';
        stageSeed = Math.max(0, subjectIndex);
      } else if (activeQuiz.isMockExam) {
        track = 'stage_turntable';
      } else {
        const stageCfg = resolveEggyStageConfig(
          activeQuiz.subjectId,
          activeQuiz.unit?.order || 1,
          activeQuiz.difficulty,
          activeQuiz.isBoss
        );
        const layoutTrackMap: Record<typeof stageCfg.layoutStyle, BgmTrackId> = {
          candy_race: 'stage_candy_race',
          factory_conveyor: 'stage_conveyor',
          hex_survival: 'stage_hex_survival',
          island_zigzag: 'stage_sky_islands',
          circular_turntable: 'stage_turntable',
        };
        track = layoutTrackMap[stageCfg.layoutStyle] || 'stage_candy_race';
      }
    }
    SoundService.setBgmTrack(track, stageSeed);
  }, [screen, selectedSubjectId, activeQuiz]);

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <Suspense fallback={<LoadingScreen />}>
        {/* 主要場景路由 */}
        {screen === 'loading' && <LoadingScreen />}
        {screen === 'profileSetup' && <ProfileSetupScreen />}
        {screen === 'characterCreation' && <CharacterCreationScreen />}

        {screen === 'lobby' && (
          <SceneErrorBoundary onFallbackToHub={() => openChapterMap('math')}>
            <MainLobbyScene />
            <MainLobbyHUD />
          </SceneErrorBoundary>
        )}

        {screen === 'subjectWorld' && currentSubject && (
          <SceneErrorBoundary onFallbackToHub={() => openChapterMap(currentSubject.id)}>
            <SubjectWorldScene
              subject={currentSubject}
              onEnterChapterMap={() => openChapterMap(currentSubject.id)}
            />
            {/* 科目世界頂部操作條（五科專屬雕花主題橫幅，已移除冗餘「打開章節地圖」按鈕） */}
            <div className="fixed top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <button
                onClick={() => {
                  SoundService.playClick();
                  setScreen('lobby');
                }}
                className="pointer-events-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-[2.5px] border-transparent px-4 py-2 text-xs md:text-sm font-black text-white shadow-[0_6px_18px_rgba(16,28,68,0.36)] transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 cursor-pointer"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #27448A 0%, #1B3068 62%, #152554 100%), linear-gradient(135deg, #BAE6FD 0%, #FFE680 55%, #7DD3FC 100%)',
                  backgroundOrigin: 'border-box',
                  backgroundClip: 'padding-box, border-box',
                }}
              >
                <HandDrawnIcon name="home" className="w-4 h-4" />
                <span>回主大廳</span>
              </button>

              {/* 五科專屬皇家學園主題橫幅徽章 */}
              <div
                className="pointer-events-auto relative inline-flex items-center gap-2.5 rounded-full border-[2.5px] border-transparent py-1.5 pl-2 pr-5 shadow-[0_8px_22px_rgba(16,28,68,0.38)] select-none"
                style={{
                  backgroundImage: `linear-gradient(135deg, rgba(24, 38, 78, 0.94) 0%, rgba(18, 30, 62, 0.96) 58%, ${currentSubject.themeColor}CC 100%), linear-gradient(135deg, #FFF4B8 0%, ${currentSubject.accentColor} 50%, #FFFFFF 100%)`,
                  backgroundOrigin: 'border-box',
                  backgroundClip: 'padding-box, border-box',
                }}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#FFF8D6] shadow-inner"
                  style={{ backgroundColor: `${currentSubject.accentColor}44` }}
                >
                  <SubjectBadgeIcon subjectId={currentSubject.id} className="w-7 h-7 drop-shadow-sm" />
                </span>
                <span className="flex flex-col text-left leading-tight">
                  <span className="whitespace-nowrap text-sm md:text-base font-black text-white tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                    {currentSubject.worldName}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap text-[11px] md:text-xs font-black text-[#FFE680]">
                    <span>✦</span>
                    <span>{currentSubject.gameModeName}</span>
                  </span>
                </span>
              </div>

              {/* 右側留空平衡（桌機視覺置中） */}
              <div className="hidden md:block w-[132px]" aria-hidden="true" />
            </div>
            <VirtualJoystick onInteract={() => openChapterMap(currentSubject.id)} />
          </SceneErrorBoundary>
        )}

        {screen === 'chapterMap' && <ChapterMapScreen />}
        {screen === 'quizMode' && (
          <SceneErrorBoundary onFallbackToHub={() => openChapterMap(activeQuiz?.subjectId || selectedSubjectId)}>
            <QuizExperienceScreen />
          </SceneErrorBoundary>
        )}
        {screen === 'islandCustomization' && (
          <SceneErrorBoundary onFallbackToHub={() => setScreen('lobby')}>
            <IslandCustomizationScreen />
          </SceneErrorBoundary>
        )}

        {/* 次要功能與學習系統彈窗：使用獨立 Suspense，避免載入彈窗時卸載底層關卡畫面導致重彈入場說明 */}
        <Suspense fallback={null}>
          {modal === 'tutorial' && <TutorialModal />}
          {modal === 'subjectHub' && <SubjectHubModal />}
          {modal === 'levelIntro' && <LevelIntroModal />}
          {modal === 'wrongAnswerBook' && <WrongAnswerBookModal />}
          {modal === 'learningCenter' && <LearningCenterModal />}
          {modal === 'dailyTasks' && <DailyTasksModal />}
          {modal === 'achievements' && <AchievementsModal />}
          {modal === 'backpack' && <BackpackModal />}
          {modal === 'islandShop' && <IslandShopModal />}
          {modal === 'profile' && <ProfileModal />}
          {modal === 'settings' && <SettingsModal />}

          {/* 互動解題步驟動畫小課堂（可由任何題目解析或答對畫面開啟） */}
          {videoLessonQuestion && (
            <VideoLessonModal
              question={videoLessonQuestion}
              onClose={() => setVideoLessonQuestion(null)}
            />
          )}
        </Suspense>
      </Suspense>
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <GameProvider>
        <SweetAlertProvider>
          <AppContent />
        </SweetAlertProvider>
      </GameProvider>
    </AppErrorBoundary>
  );
}
