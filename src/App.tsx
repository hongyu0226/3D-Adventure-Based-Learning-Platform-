import React, { useEffect } from 'react';
import { ArrowLeft, Map } from 'lucide-react';
import { GameProvider, useGame } from './state/GameContext';
import { BgmTrackId, SoundService } from './services/SoundService';
import { resolveEggyStageConfig } from './data/eggyStageMatrix';
import { MainLobbyScene } from './components/three/MainLobbyScene';
import { SubjectWorldScene } from './components/three/SubjectWorldScene';
import { MainLobbyHUD } from './components/screens/MainLobbyHUD';
import { LoadingScreen } from './components/screens/LoadingScreen';
import { ProfileSetupScreen } from './components/screens/ProfileSetupScreen';
import { CharacterCreationScreen } from './components/screens/CharacterCreationScreen';
import { TutorialModal } from './components/screens/TutorialModal';
import { SubjectHubModal } from './components/screens/SubjectHubModal';
import { ChapterMapScreen } from './components/screens/ChapterMapScreen';
import { LevelIntroModal } from './components/screens/LevelIntroModal';
import { QuizExperienceScreen } from './components/screens/QuizExperienceScreen';
import { VideoLessonModal } from './components/screens/VideoLessonModal';
import { WrongAnswerBookModal } from './components/screens/WrongAnswerBookModal';
import { LearningCenterModal } from './components/screens/LearningCenterModal';
import { DailyTasksModal } from './components/screens/DailyTasksModal';
import { AchievementsModal } from './components/screens/AchievementsModal';
import { BackpackModal } from './components/screens/BackpackModal';
import { IslandCustomizationScreen } from './components/screens/IslandCustomizationScreen';
import { ProfileModal } from './components/screens/ProfileModal';
import { SettingsModal } from './components/screens/SettingsModal';
import { VirtualJoystick } from './components/ui/VirtualJoystick';
import { SweetAlertProvider } from './components/ui/SweetAlert';

// 3D 場景錯誤邊界保護（防止低階裝置 WebGL 異常導致整個學習平台白屏）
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

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-gradient-to-b from-[#59B5FA] to-[#BFE6FF] flex items-center justify-center p-6">
          <div className="modal-card rounded-3xl p-6 max-w-md text-center space-y-3">
            <h2 className="text-xl font-black text-[#4B2C08]">3D 場景初始化遇到環境限制</h2>
            <p className="text-xs font-bold text-[#7A5928]">
              你可以直接點擊下方按鈕打開學習中樞進行所有科目冒險，或重新整理網頁再試一次！
            </p>
            <div className="flex justify-center gap-2">
              <button
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onFallbackToHub();
                }}
                className="gold-cta px-5 py-2.5 rounded-full text-sm font-black text-[#4A2805]"
              >
                開啟科目選單繼續學習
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
    setModal,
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
    if (screen === 'subjectWorld' || screen === 'chapterMap') {
      track = selectedSubjectId;
    } else if (screen === 'islandCustomization') {
      track = 'stage_sky_islands';
    } else if (screen === 'quizMode' && activeQuiz) {
      if (activeQuiz.isBoss) {
        track = 'stage_boss';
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
    SoundService.setBgmTrack(track);
  }, [screen, selectedSubjectId, activeQuiz]);

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId);

  return (
    <div className="relative w-full h-full overflow-hidden">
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
          {/* 科目世界頂部操作條 */}
          <div className="fixed top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <button
              onClick={() => {
                SoundService.playClick();
                setScreen('lobby');
              }}
              className="pointer-events-auto cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-black text-[#4B2C08]"
            >
              <ArrowLeft className="w-4 h-4" />
              返回 3D 主大廳
            </button>

            <div className="pointer-events-auto navy-pill px-4 py-1.5 rounded-full text-center">
              <div className="text-sm font-black text-white">{currentSubject.worldName}</div>
              <div className="text-sm font-bold text-[#FFE074]">{currentSubject.gameModeName}</div>
            </div>

            <button
              onClick={() => openChapterMap(currentSubject.id)}
              className="pointer-events-auto gold-cta inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs md:text-sm font-black text-[#4A2805]"
            >
              <Map className="w-4 h-4" />
              打開章節地圖
            </button>
          </div>
          <VirtualJoystick onInteract={() => openChapterMap(currentSubject.id)} />
        </SceneErrorBoundary>
      )}

      {screen === 'chapterMap' && <ChapterMapScreen />}
      {screen === 'quizMode' && <QuizExperienceScreen />}
      {screen === 'islandCustomization' && (
        <SceneErrorBoundary onFallbackToHub={() => setScreen('lobby')}>
          <IslandCustomizationScreen />
        </SceneErrorBoundary>
      )}

      {/* 次要功能與學習系統彈窗 */}
      {modal === 'tutorial' && <TutorialModal />}
      {modal === 'subjectHub' && <SubjectHubModal />}
      {modal === 'levelIntro' && <LevelIntroModal />}
      {modal === 'wrongAnswerBook' && <WrongAnswerBookModal />}
      {modal === 'learningCenter' && <LearningCenterModal />}
      {modal === 'dailyTasks' && <DailyTasksModal />}
      {modal === 'achievements' && <AchievementsModal />}
      {modal === 'backpack' && <BackpackModal />}
      {modal === 'profile' && <ProfileModal />}
      {modal === 'settings' && <SettingsModal />}

      {/* 互動解題步驟動畫小課堂（可由任何題目解析或答對畫面開啟） */}
      {videoLessonQuestion && (
        <VideoLessonModal
          question={videoLessonQuestion}
          onClose={() => setVideoLessonQuestion(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <SweetAlertProvider>
        <AppContent />
      </SweetAlertProvider>
    </GameProvider>
  );
}
