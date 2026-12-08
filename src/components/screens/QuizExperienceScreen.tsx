import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QuizResultScreen, QuizResultSummary } from './QuizResultScreen';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Video,
  Volume2,
  XCircle,
} from 'lucide-react';
import { QuestionItem } from '../../types/learniverse';
import { shuffleQuestions } from '../../services/QuestionRepository';
import { useGame } from '../../state/GameContext';
import { evaluateQuestionAnswer, formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { SoundService } from '../../services/SoundService';
import { VisualDiagramCard } from '../ui/Diagrams';
import { MathScratchpad } from '../ui/MathScratchpad';
import { SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { VirtualJoystick } from '../ui/VirtualJoystick';
import { useInputDevice } from '../../hooks/useInputDevice';
import { useSweetAlert } from '../ui/SweetAlert';
import { EggyPartyStage3D } from '../three/EggyPartyStage3D';
import { EggyActionStats } from '../three/EggyInteractables3D';
import {
  canSettleQuiz,
  getStageMissionProgressText,
  isStageMissionDone,
  resolveEggyStageConfig,
  resolveStageMission,
} from '../../data/eggyStageMatrix';
import { DetectiveModePanel } from '../modes/DetectiveModeView';
import { TreasureEscapePanel } from '../modes/TreasureEscapeModeView';
import { StrategyArenaPanel } from '../modes/StrategyArenaModeView';
import { ScienceEscapePanel } from '../modes/ScienceEscapeModeView';

type QuizPhase = 'answering' | 'firstWrongHint' | 'fullExplanation' | 'correctNext' | 'paused' | 'result';

// 統合五科代表遊戲模式與 SRS 兩次作答、提示、完整教學、相似題確認及結算流程的核心畫面
export const QuizExperienceScreen: React.FC = () => {
  const { isTouch } = useInputDevice();
  const {
    save,
    activeQuiz,
    modal,
    subjects,
    recordQuestionOutcome,
    markQuestionMastered,
    completeQuizSession,
    exitQuizToChapterOrLobby,
    setVideoLessonQuestion,
  } = useGame();

  const { confirm } = useSweetAlert();
  const [qIndex, setQIndex] = useState(0);
  const [phase, setPhase] = useState<QuizPhase>('answering');
  const [attemptCount, setAttemptCount] = useState<0 | 1 | 2>(0);
  const [firstAttemptStr, setFirstAttemptStr] = useState('');
  const [hintOpened, setHintOpened] = useState(false);

  // 不同題型的作答暫存狀態
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [optionPresentation, setOptionPresentation] = useState<{
    questionId: string;
    options: QuestionItem['options'];
  }>({ questionId: '', options: [] });
  const previousCorrectOptionIndexRef = useRef<number | null>(null);
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [orderedSelection, setOrderedSelection] = useState<string[]>([]);

  // 相似確認題狀態
  const [similarChoice, setSimilarChoice] = useState<string>('');
  const [similarChecked, setSimilarChecked] = useState<boolean>(false);

  // 五種遊戲模式各自進度與表現（獨立於學習成績之外）
  const [cluesCollected, setCluesCollected] = useState<string[]>([]);
  const [keysCollected, setKeysCollected] = useState(0);
  const [apparatusUnlocked, setApparatusUnlocked] = useState(0);
  const [arenaResources, setArenaResources] = useState({ energy: 100, consensus: 65, order: 70 });
  const [shieldActive, setShieldActive] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [usedCardsThisQ, setUsedCardsThisQ] = useState<string[]>([]);
  const [actionStats, setActionStats] = useState<EggyActionStats>({
    crates: 0,
    totalCrates: 0,
    switches: 0,
    totalSwitches: 0,
    goals: 0,
    totalGoals: 1,
    coins: 0,
    totalCoins: 0,
  });
  const [missionCompleted, setMissionCompleted] = useState(false);
  const missionDoneRef = useRef(false);
  const pausedFromPhaseRef = useRef<QuizPhase>('answering');

  // 五大科目皆擁有專屬 3D 探索遊戲（非模擬考時先進入 3D 遊戲關卡探索互動，抵達目標或點擊物件再展開題目）
  const has3DLevelGame = Boolean(activeQuiz && !activeQuiz.isMockExam);
  const isBoss = Boolean(activeQuiz?.isBoss);
  const [stagePanelOpen, setStagePanelOpen] = useState<boolean>(!has3DLevelGame);
  const [stageIntroOpen, setStageIntroOpen] = useState<boolean>(has3DLevelGame);

  useEffect(() => {
    settlementStartedRef.current = false;
  }, [activeQuiz]);

  // 學習統計追蹤
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [masteredQuestions, setMasteredQuestions] = useState<Set<string>>(() => new Set());
  const finalMasteredCount = masteredQuestions.size;
  const countMasteredQuestion = (id: string) => {
    setMasteredQuestions(previous => previous.has(id) ? previous : new Set(previous).add(id));
  };
  const [wrongKnowledgeNames, setWrongKnowledgeNames] = useState<string[]>([]);
  const settlementStartedRef = useRef(false);

  const [resultSummary, setResultSummary] = useState<QuizResultSummary | null>(null);

  const sessionStartRef = useRef<number>(Date.now());
  const [bossDamageCount, setBossDamageCount] = useState(0);
  const [bossAttackSignal, setBossAttackSignal] = useState(0);
  const [bossAttackPlaying, setBossAttackPlaying] = useState(false);
  const bossDamagedQuestionsRef = useRef<Set<string>>(new Set());
  const bossQueuedQuestionsRef = useRef<Set<string>>(new Set());
  const pendingBossDamageRef = useRef<string | null>(null);
  const bossAttackTimeoutRef = useRef<number | null>(null);

  // 答對只排入攻擊佇列；真正扣血必須等答案視窗關閉、角色攻擊演出播放完畢。
  const queueBossDamage = (questionId: string) => {
    if (!activeQuiz?.isBoss || bossDamagedQuestionsRef.current.has(questionId) || bossQueuedQuestionsRef.current.has(questionId)) return;
    bossQueuedQuestionsRef.current.add(questionId);
    pendingBossDamageRef.current = questionId;
  };

  // 每次開啟新關卡重置本輪答題與探索任務狀態，避免沿用上一輪進度。
  useEffect(() => {
    if (!activeQuiz) return;
    setQIndex(0);
    previousCorrectOptionIndexRef.current = null;
    setOptionPresentation({ questionId: '', options: [] });
    setPhase('answering');
    pausedFromPhaseRef.current = 'answering';
    setAttemptCount(0);
    setFirstAttemptStr('');
    setHintOpened(false);
    setSelectedOption('');
    setTextAnswer('');
    setOrderedSelection([]);
    setSimilarChoice('');
    setSimilarChecked(false);
    setCluesCollected([]);
    setKeysCollected(0);
    setApparatusUnlocked(0);
    setArenaResources({ energy: 100, consensus: 65, order: 70 });
    setShieldActive(false);
    setEliminatedIds([]);
    setUsedCardsThisQ([]);
    setActionStats({
      crates: 0,
      totalCrates: 0,
      switches: 0,
      totalSwitches: 0,
      goals: 0,
      totalGoals: 1,
      coins: 0,
      totalCoins: 0,
    });
    setMissionCompleted(false);
    missionDoneRef.current = false;
    pausedFromPhaseRef.current = 'answering';
    setStagePanelOpen(Boolean(activeQuiz.isMockExam));
    setStageIntroOpen(!activeQuiz.isMockExam);
    setFirstTryCorrectCount(0);
    setMasteredQuestions(new Set());
    setWrongKnowledgeNames([]);
    setResultSummary(null);
    setBossDamageCount(0);
    setBossAttackSignal(0);
    setBossAttackPlaying(false);
    if (bossAttackTimeoutRef.current !== null) window.clearTimeout(bossAttackTimeoutRef.current);
    bossAttackTimeoutRef.current = null;
    pendingBossDamageRef.current = null;
    bossDamagedQuestionsRef.current.clear();
    bossQueuedQuestionsRef.current.clear();
    sessionStartRef.current = Date.now();
    settlementStartedRef.current = false;
  }, [activeQuiz]);

  useEffect(() => () => {
    if (bossAttackTimeoutRef.current !== null) window.clearTimeout(bossAttackTimeoutRef.current);
  }, []);

  const currentQ: QuestionItem | undefined = activeQuiz?.questions[qIndex];

  // 每題獨立洗牌選項，保留原始 option.id 供答案判斷／錯題紀錄使用；顯示字母則依新順序產生。
  // 同時避免相鄰兩題的正確答案連續落在同一個顯示位置（例如 A、A、A）。
  useEffect(() => {
    if (!currentQ) {
      setOptionPresentation({ questionId: '', options: [] });
      return;
    }
    const isChoiceQuestion = ['singleChoice', 'trueFalse', 'listening'].includes(currentQ.type);
    if (!isChoiceQuestion || currentQ.options.length < 2) {
      setOptionPresentation({ questionId: currentQ.id, options: currentQ.options });
      return;
    }

    const shuffled = shuffleQuestions(currentQ.options);
    let correctIndex = shuffled.findIndex((option) => option.id === currentQ.answer.correctOptionId);
    if (
      correctIndex >= 0 &&
      previousCorrectOptionIndexRef.current !== null &&
      correctIndex === previousCorrectOptionIndexRef.current
    ) {
      const candidates = shuffled.map((_, index) => index).filter((index) => index !== correctIndex);
      const swapIndex = candidates[Math.floor(Math.random() * candidates.length)];
      [shuffled[correctIndex], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[correctIndex]];
      correctIndex = swapIndex;
    }
    if (correctIndex >= 0) previousCorrectOptionIndexRef.current = correctIndex;
    setOptionPresentation({ questionId: currentQ.id, options: shuffled });
  }, [activeQuiz, currentQ?.id]);

  const displayedOptions = currentQ && optionPresentation.questionId === currentQ.id
    ? optionPresentation.options
    : currentQ?.options || [];
  const getDisplayedOptionLabel = (optionId: string) => {
    const index = displayedOptions.findIndex((option) => option.id === optionId);
    return index >= 0 ? String.fromCharCode(65 + index) : optionId;
  };
  const displayedCorrectAnswerText = currentQ && ['singleChoice', 'trueFalse', 'listening'].includes(currentQ.type)
    ? (() => {
        const correct = displayedOptions.find((option) => option.id === currentQ.answer.correctOptionId);
        return correct ? `${getDisplayedOptionLabel(correct.id)}. ${correct.text}` : formatCorrectAnswerText(currentQ);
      })()
    : currentQ ? formatCorrectAnswerText(currentQ) : '';

  const currentSubject = subjects.find((s) => s.id === (currentQ?.subjectId || activeQuiz?.subjectId));
  const stageMission = useMemo(
    () => resolveStageMission(activeQuiz?.subjectId || 'math', activeQuiz?.unit?.order),
    [activeQuiz?.subjectId, activeQuiz?.unit?.order]
  );
  const missionProgressText = getStageMissionProgressText(stageMission, actionStats);

  // 需完整完成場景內對應任務的全部生成數量（例如全金幣、全驚喜箱、全開關）才算達成目標
  const handleActionStatsChange = useCallback((stats: EggyActionStats) => {
    setActionStats(stats);
    if (has3DLevelGame && !isBoss && isStageMissionDone(stageMission, stats)) {
      if (!missionDoneRef.current) {
        missionDoneRef.current = true;
        SoundService.playFanfare();
      }
      setMissionCompleted(true);
    }
  }, [has3DLevelGame, isBoss, stageMission]);


  // 依目前科目、章節順序、難易度與魔王關解析專屬蛋仔派對 3D 玩法與場景風格
  const eggyStageConfig = useMemo(() => {
    if (!activeQuiz) return null;
    return resolveEggyStageConfig(
      activeQuiz.subjectId,
      activeQuiz.unit?.order || 1,
      activeQuiz.difficulty,
      activeQuiz.isBoss
    );
  }, [activeQuiz]);

  const lastAutoSpokenKeyRef = useRef<string>('');

  // 切換題目時重設單題作答暫存，並中斷上一題尚未講完的語音
  useEffect(() => {
    setAttemptCount(0);
    setFirstAttemptStr('');
    setHintOpened(false);
    setSelectedOption('');
    setTextAnswer('');
    setOrderedSelection([]);
    setSimilarChoice('');
    setSimilarChecked(false);
    setEliminatedIds([]);
    setUsedCardsThisQ([]);
    setShieldActive(false);
    setPhase('answering');
    pausedFromPhaseRef.current = 'answering';
    lastAutoSpokenKeyRef.current = '';
    SoundService.stopEnglishSpeech();
  }, [qIndex, currentQ?.id]);

  // 離開答題頁面時中斷尚未唸完的語音並恢復背景音樂音量
  useEffect(() => {
    return () => {
      SoundService.stopEnglishSpeech();
    };
  }, []);

  // 只有在「題目面板已正式打開」且處於作答階段時，才自動溫和播放聽力英語語音
  useEffect(() => {
    const isQuestionOpen = (!has3DLevelGame || stagePanelOpen) && modal !== 'levelIntro';
    if (!isQuestionOpen) {
      lastAutoSpokenKeyRef.current = '';
      SoundService.stopEnglishSpeech();
      return;
    }
    if (phase !== 'answering' || currentQ?.type !== 'listening' || !currentQ.audioText) {
      return;
    }
    const key = `${currentQ.id}_${qIndex}`;
    if (lastAutoSpokenKeyRef.current === key) return;
    lastAutoSpokenKeyRef.current = key;

    const t = setTimeout(() => SoundService.speakEnglish(currentQ.audioText!), 350);
    return () => clearTimeout(t);
  }, [qIndex, currentQ?.id, currentQ?.type, currentQ?.audioText, has3DLevelGame, stagePanelOpen, modal, phase]);

  const totalCount = activeQuiz?.questions.length || 0;
  const allQuestionsAnswered = Boolean(
    activeQuiz && totalCount > 0 && qIndex + 1 >= totalCount && (phase === 'correctNext' || phase === 'fullExplanation')
  );
  const isMissionLocked = !canSettleQuiz(has3DLevelGame, isBoss, missionCompleted, bossDamageCount, totalCount);

  const finalizeSettlement = useCallback(() => {
    if (!activeQuiz || totalCount === 0) return;
    const missionDone = canSettleQuiz(has3DLevelGame, isBoss, missionDoneRef.current, bossDamageCount, totalCount);
    if (!missionDone) {
      // 未完成 3D 指定任務時嚴禁進入結算與返回畫面，強制退回 3D 場景繼續解任務
      SoundService.playWrong();
      setStagePanelOpen(false);
      return;
    }
    if (settlementStartedRef.current) return;
    settlementStartedRef.current = true;
    const studySeconds = Math.max(15, Math.round((Date.now() - sessionStartRef.current) / 1000));
    const accuracyPercent = Math.round((firstTryCorrectCount / totalCount) * 100);
    const rewardOut = completeQuizSession({
      accuracyPercent,
      firstTryCorrectCount,
      totalQuestions: totalCount,
      studySeconds,
      missionCompleted: missionDone,
    });
    setResultSummary({
      ...rewardOut,
      accuracyPercent,
      studySeconds,
      missionCompleted: missionDone,
    });
    setPhase('result');
    if (accuracyPercent >= 60) {
      SoundService.playFanfare();
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 } });
    }
  }, [activeQuiz, totalCount, has3DLevelGame, isBoss, bossDamageCount, firstTryCorrectCount, completeQuizSession]);

  // 當最後一題早已答完、玩家剛回 3D 場景補齊最後一個目標使任務完成時，短暫提示後自動進入勝利結算
  useEffect(() => {
    if (!allQuestionsAnswered || isMissionLocked || stagePanelOpen) return;
    if (settlementStartedRef.current || phase === 'result') return;
    const timer = window.setTimeout(() => {
      finalizeSettlement();
    }, 520);
    return () => window.clearTimeout(timer);
  }, [allQuestionsAnswered, isMissionLocked, stagePanelOpen, phase, finalizeSettlement]);

  // 排序題預先洗牌顯示選項
  const shuffledOrderingOptions = useMemo(() => {
    if (!currentQ || currentQ.type !== 'ordering') return [];
    // 每次題目進入畫面時重新打亂排序素材，避免固定排序讓答案線索可被背熟。
    return shuffleQuestions(currentQ.options);
  }, [currentQ]);

  if (!activeQuiz || !save || !currentQ) {
    return null;
  }

  const bossHpPct = totalCount > 0 ? Math.max(0, Math.round(((totalCount - bossDamageCount) / totalCount) * 100)) : 0;

  // 取得玩家當前填入的答案值
  const getCurrentSubmission = (): string | string[] => {
    if (currentQ.type === 'fillBlank' || currentQ.type === 'spelling') {
      return textAnswer;
    }
    if (currentQ.type === 'ordering') {
      return orderedSelection;
    }
    return selectedOption;
  };

  const canSubmit = () => {
    if (currentQ.type === 'fillBlank' || currentQ.type === 'spelling') return textAnswer.trim().length > 0;
    if (currentQ.type === 'ordering') return orderedSelection.length === currentQ.options.length;
    return selectedOption.length > 0;
  };

  // 送出作答並執行 SRS 4.5 兩次機會＋提示＋完整教學流程
  const handleSubmitAnswer = () => {
    if (!canSubmit()) return;
    const submission = getCurrentSubmission();
    const { isCorrect, normalizedText } = evaluateQuestionAnswer(currentQ, submission);

    if (attemptCount === 0) {
      // 第一次作答
      if (isCorrect) {
        SoundService.playCorrect();
        setFirstTryCorrectCount((c) => c + 1);
        countMasteredQuestion(currentQ.id);
        applyGameModeProgressOnSuccess(currentQ);
        queueBossDamage(currentQ.id);
        recordQuestionOutcome({
          question: currentQ,
          firstAttempt: normalizedText,
          isCorrectFirstTry: true,
          isCorrectFinal: true,
          usedHint: hintOpened,
          viewedExplanation: false,
          passedSimilarCheck: false,
        });
        setPhase('correctNext');
      } else {
        // 若社會科啟動了「防護卡」，給予一次免費反思不計錯（仍提示思考方向）
        if (shieldActive) {
          SoundService.playClick();
          setShieldActive(false);
          setHintOpened(true);
          setPhase('firstWrongHint');
          return;
        }
        SoundService.playWrong();
        setAttemptCount(1);
        setFirstAttemptStr(normalizedText);
        setHintOpened(true);
        setPhase('firstWrongHint');
      }
    } else {
      // 第二次作答
      if (isCorrect) {
        SoundService.playCorrect();
        countMasteredQuestion(currentQ.id);
        applyGameModeProgressOnSuccess(currentQ);
        queueBossDamage(currentQ.id);
        recordQuestionOutcome({
          question: currentQ,
          firstAttempt: firstAttemptStr || normalizedText,
          secondAttempt: normalizedText,
          isCorrectFirstTry: false,
          isCorrectFinal: true,
          usedHint: hintOpened,
          viewedExplanation: false,
          passedSimilarCheck: false,
        });
        setPhase('correctNext');
      } else {
        // 第二次依然答錯 → 進入完整 6 大要素教學與相似確認題
        SoundService.playWrong();
        setAttemptCount(2);
        setWrongKnowledgeNames((prev) =>
          prev.includes(currentQ.knowledgePointName) ? prev : [...prev, currentQ.knowledgePointName]
        );
        recordQuestionOutcome({
          question: currentQ,
          firstAttempt: firstAttemptStr,
          secondAttempt: normalizedText,
          isCorrectFirstTry: false,
          isCorrectFinal: false,
          usedHint: hintOpened,
          viewedExplanation: true,
          passedSimilarCheck: false,
        });
        setPhase('fullExplanation');
      }
    }
  };

  // 答對時更新各科目專屬遊戲回饋
  const applyGameModeProgressOnSuccess = (q: QuestionItem) => {
    if (q.subjectId === 'chinese') {
      setCluesCollected((prev) => [...prev, `${q.knowledgePointName}：${q.explanation.summary}`]);
    } else if (q.subjectId === 'english') {
      setKeysCollected((k) => k + 1);
    } else if (q.subjectId === 'science') {
      setApparatusUnlocked((a) => a + 1);
    } else if (q.subjectId === 'social') {
      setArenaResources((r) => ({
        energy: Math.min(120, r.energy + 8),
        consensus: Math.min(100, r.consensus + 7),
        order: Math.min(100, r.order + 6),
      }));
    }
  };

  // 進入下一題或結算（未完成 3D 指定任務前絕對禁止結算，會直接回到 3D 場景繼續解完）
  const handleAdvanceNext = () => {
    SoundService.playClick();

    // 魔王戰：先關閉答題視窗，再播放玩家衝刺攻擊與命中特效；特效結束後才扣除魔王 HP。
    const pendingBossQuestionId = isBoss ? pendingBossDamageRef.current : null;
    if (pendingBossQuestionId && !bossAttackPlaying) {
      pendingBossDamageRef.current = null;
      setStagePanelOpen(false);
      setBossAttackPlaying(true);
      setBossAttackSignal((signal) => signal + 1);
      SoundService.playJump();
      if (bossAttackTimeoutRef.current !== null) window.clearTimeout(bossAttackTimeoutRef.current);
      bossAttackTimeoutRef.current = window.setTimeout(() => {
        bossDamagedQuestionsRef.current.add(pendingBossQuestionId);
        bossQueuedQuestionsRef.current.delete(pendingBossQuestionId);
        setBossDamageCount((count) => Math.min(totalCount, count + 1));
        setBossAttackPlaying(false);
        bossAttackTimeoutRef.current = null;
        if (qIndex + 1 < totalCount) setQIndex((index) => index + 1);
      }, 3120);
      return;
    }

    if (qIndex + 1 >= totalCount) {
      if (isMissionLocked) {
        setStagePanelOpen(false);
        return;
      }
      finalizeSettlement();
      return;
    }

    setQIndex((i) => i + 1);
    if (has3DLevelGame) {
      // 完成後關閉作答面板，讓玩家在 3D 場景中推進到下一個線索／寶箱／閘門／回合／實驗台。
      setStagePanelOpen(false);
    }
  };

  // 社會競技場卡牌互動
  const handleUseStrategyCard = (cardId: 'hint' | 'analyze' | 'action' | 'shield' | 'knowledge') => {
    if (usedCardsThisQ.includes(cardId)) return;
    SoundService.playClick();
    setUsedCardsThisQ((prev) => [...prev, cardId]);

    if (cardId === 'hint') {
      setHintOpened(true);
    } else if (cardId === 'analyze') {
      const wrongOpt = currentQ.options.find(
        (o) => o.id !== currentQ.answer.correctOptionId && !eliminatedIds.includes(o.id)
      );
      if (wrongOpt) setEliminatedIds((prev) => [...prev, wrongOpt.id]);
    } else if (cardId === 'action') {
      setArenaResources((r) => ({ ...r, consensus: Math.min(100, r.consensus + 5) }));
    } else if (cardId === 'shield') {
      setShieldActive(true);
    }
  };

  // 最後一題完成時若尚未解完 3D 指定任務，禁止通關結算；玩家仍可透過頂部退出按鈕安全離開
  const unfinishedMissionReminder =
    qIndex + 1 >= totalCount && isMissionLocked ? (
      <div className="rounded-2xl bg-amber-100 border-2 border-amber-400 p-3.5 text-xs md:text-sm font-black text-amber-950 flex flex-wrap items-center justify-between gap-2">
        <span>
          🔒 {isBoss ? `魔王尚有 ${Math.max(0, totalCount - bossDamageCount)} 點 HP。每題答對才能造成 1 點傷害，擊敗魔王後才能結算。` : `題目已作答完！還需在 3D 場景把剩餘任務「${stageMission.emoji} ${stageMission.title}（目前進度 ${missionProgressText}）」全部完成才算通關。你仍可使用上方「退出」暫時離開，但未完成任務不會取得通關結算或獎勵。`}
        </span>
      </div>
    ) : null;

  // 結算摘要獨立成元件，答題控制器只負責流程與狀態管理。
  if (phase === 'result' && resultSummary) {
    return (
      <QuizResultScreen
        title={activeQuiz.title}
        subjectId={activeQuiz.subjectId}
        summary={resultSummary}
        passed={resultSummary.accuracyPercent >= 60 && resultSummary.missionCompleted}
        has3DLevelGame={has3DLevelGame}
        missionEmoji={stageMission.emoji}
        missionTitle={stageMission.title}
        missionProgressText={missionProgressText}
        profileLevel={save.profile.level}
        firstTryCorrectCount={firstTryCorrectCount}
        totalCount={totalCount}
        finalMasteredCount={finalMasteredCount}
        wrongKnowledgeNames={wrongKnowledgeNames}
        cluesCollectedCount={cluesCollected.length}
        keysCollected={keysCollected}
        arenaConsensus={arenaResources.consensus}
        apparatusUnlocked={apparatusUnlocked}
        actionStats={actionStats}
        onExit={exitQuizToChapterOrLobby}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-20 flex flex-col overflow-hidden bg-gradient-to-b from-[#6CC4FF] to-[#DFF3FF]">
      {/* 依「科目 × 章節 × 難易度」動態生成的專屬蛋仔派對 3D 冒險關卡舞台！ */}
      {has3DLevelGame && eggyStageConfig && (
        <div className="absolute inset-0 z-0">
          <EggyPartyStage3D
            config={eggyStageConfig}
            subjectId={activeQuiz.subjectId}
            appearance={save.profile.appearance}
            totalStages={totalCount}
            currentStageIndex={qIndex}
            isModalOpen={stageIntroOpen || stagePanelOpen || phase === 'paused' || bossAttackPlaying}
            isBoss={activeQuiz.isBoss}
            missionStat={stageMission.stat}
            bossDamageCount={bossDamageCount}
            bossAttackSignal={bossAttackSignal}
            extraMetric={arenaResources.consensus}
            onActionStatsChange={handleActionStatsChange}
            onTriggerStage={(stageIdx) => {
              // 全部題目皆已完成、正在等待玩家於 3D 場景收尾剩餘任務時，不重複彈出題目卡片打斷跑酷
              if (allQuestionsAnswered && isMissionLocked) return true;
              SoundService.playStageCheckpointCue(stageIdx, Boolean(activeQuiz.isBoss));
              setStagePanelOpen(true);
              return true;
            }}
          />
        </div>
      )}

      {/* 頂部藍色 HUD：集中顯示題次、魔王血量、通關任務與場景收集進度 */}
      <div className="relative z-30 shrink-0 w-full flex flex-col gap-2 px-3 py-2.5 sm:px-4 md:px-6 bg-[#1C2F66]/95 text-white border-b-2 border-white/30 shadow-[0_3px_14px_rgba(20,38,82,.25)] backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
            <button
              onClick={() => {
                SoundService.playClick();
                pausedFromPhaseRef.current = phase;
                setPhase('paused');
              }}
              aria-label="暫停關卡"
              className="px-3 sm:px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-sm font-black inline-flex items-center gap-1.5 shrink-0"
            >
              <Pause className="w-4 h-4" /> 暫停
            </button>
            {currentSubject && <SubjectBadgeIcon subjectId={currentSubject.id} className="w-7 h-7 shrink-0" />}
            <div className="min-w-0 flex-1 sm:flex-none">
              <div className="text-sm md:text-base font-black truncate">{activeQuiz.title}</div>
              <div className="text-sm md:text-base font-bold text-amber-200 truncate">第 {qIndex + 1} / {totalCount} 題・{currentQ.knowledgePointName}</div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto min-w-0 flex-wrap">
            {has3DLevelGame && stagePanelOpen && (
              <button type="button" onClick={() => setStagePanelOpen(false)} className="px-3 py-2 rounded-full bg-amber-400 text-[#4A2805] text-xs sm:text-sm font-black shadow">
                🗺️ 回到 3D 遊戲畫面
              </button>
            )}
            {isBoss ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-rose-100">👑 魔王 HP {Math.max(0, totalCount - bossDamageCount)} / {totalCount}</span>
                <div className="w-20 sm:w-28 md:w-40 h-3 rounded-full bg-slate-900 border border-white/40 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all" style={{ width: `${bossHpPct}%` }} />
                </div>
              </div>
            ) : (
              <div className="w-20 sm:w-28 md:w-44 h-3 rounded-full bg-slate-900/70 border border-white/35 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#FFE875] to-[#FFAC24] transition-all" style={{ width: `${Math.round(((qIndex + 1) / totalCount) * 100)}%` }} />
              </div>
            )}
            <button
              onClick={() => {
                void confirm({
                  title: '要暫時離開冒險嗎？',
                  text: '離開不會判定通關；已完成的作答紀錄會保留。指定 3D 任務仍須完成才能取得通關結算或獎勵。',
                  confirmText: '離開關卡', cancelText: '繼續挑戰', tone: 'warning',
                }).then((accepted) => { if (accepted) exitQuizToChapterOrLobby(); });
              }}
              aria-label="退出目前關卡"
              className="px-3.5 py-2 rounded-full bg-rose-500/90 hover:bg-rose-500 text-sm font-black inline-flex items-center gap-1.5 shrink-0"
            ><ArrowLeft className="w-3.5 h-3.5" />退出</button>
          </div>
        </div>

        {has3DLevelGame && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-white/20 pt-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="inline-flex max-w-full items-center rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs sm:text-sm font-black leading-snug text-amber-100">
                {eggyStageConfig?.mechanicEmoji} <span className="ml-1 truncate">{eggyStageConfig?.stageName}</span><span className="mx-1.5 text-white/55">／</span>{eggyStageConfig?.mechanicLabel}
              </span>
              {isBoss ? (
                <span className="inline-flex items-center rounded-lg bg-rose-500/20 px-2.5 py-1.5 text-xs sm:text-sm font-black text-rose-100">⚔️ 答對後角色會自動走近魔王攻擊</span>
              ) : (
                <span className={`inline-flex max-w-full items-center rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-black leading-snug ${missionCompleted ? 'bg-emerald-500/20 text-emerald-100' : 'bg-white/10 text-white'}`}>
                  {missionCompleted ? '✓' : '🎯'} <span className="ml-1">通關任務：{stageMission.title}</span><span className="mx-1.5 text-white/55">｜</span><span className="text-amber-100">{missionProgressText}</span>
                </span>
              )}
            </div>
            <span className="text-xs sm:text-sm font-bold leading-snug text-blue-100/90 lg:text-right">
              {isTouch ? '搖桿移動・拖曳畫面轉視角' : 'WASD 移動・滑鼠拖曳轉視角・Space 跳躍・Shift 衝刺'}
            </span>
          </div>
        )}
      </div>

      {/* 入場教學只在每次進入關卡時出現一次；關閉後不再佔據場景上方 */}
      {has3DLevelGame && stageIntroOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10234E]/48 backdrop-blur-[3px] p-4">
          <div className="w-full max-w-xl rounded-[30px] border-[3px] border-[#F7C65B] bg-gradient-to-br from-[#FFFDF7] via-[#FFF8E8] to-[#E9F7FF] p-5 sm:p-7 shadow-[0_18px_55px_rgba(19,39,82,.42)]">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFDA66] to-[#FF9F43] text-3xl shadow-md">{eggyStageConfig?.mechanicEmoji || '🏁'}</div>
            <div className="text-center">
              <p className="text-xs font-black tracking-[.2em] text-[#7990B5]">LEARNIVERSE ・ 關卡入場指南</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-[#233B70]">{eggyStageConfig?.stageName || activeQuiz.title}</h2>
              <p className="mt-1 text-sm font-black text-[#D47B32]">{eggyStageConfig?.mechanicLabel}</p>
            </div>
            {!isBoss ? (
              <div className="mt-5 rounded-2xl border border-[#E6C987] bg-white/85 p-4">
                <p className="text-sm font-black text-[#72501E]">🎯 本關通關任務</p>
                <p className="mt-1 text-base font-black text-[#2E4777]">{stageMission.emoji} {stageMission.title}</p>
                <p className="mt-1 text-sm leading-relaxed font-bold text-[#776344]">{stageMission.howTo}</p>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-rose-200 bg-white/90 p-4 text-center">
                <p className="text-lg font-black text-rose-700">👑 科目魔王戰</p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-slate-600">每答對一題，玩家角色會自動走近魔王並發動攻擊；演出結束後才會扣除魔王 1 點 HP。</p>
              </div>
            )}
            <div className="mt-4 rounded-2xl bg-[#E8F3FF] px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed text-[#3B5683]">
              {eggyStageConfig?.gameplayTip || '沿著場景探索並完成關卡目標。'}<br />
              {isTouch ? '使用左下角搖桿移動，拖曳畫面旋轉視角。' : '使用 WASD 移動、滑鼠拖曳旋轉視角、Space 跳躍、Shift 衝刺。'}
            </div>
            <button onClick={() => { SoundService.playClick(); setStageIntroOpen(false); }} className="gold-cta mt-5 w-full rounded-full py-3 text-base font-black text-[#563407]">開始冒險！</button>
          </div>
        </div>
      )}

      {has3DLevelGame && !stageIntroOpen && !stagePanelOpen && phase !== 'paused' && (
        <VirtualJoystick onInteract={() => { if (!allQuestionsAnswered) setStagePanelOpen(true); }} showActionSkills />
      )}

      {/* 暫停遮罩 */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#142040]/65 backdrop-blur-sm p-4">
          <div className="modal-card rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <h3 className="text-2xl font-black text-[#4B2C08]">⏸️ 冒險暫停休息中</h3>
            <p className="text-xs font-bold text-[#7A5928]">深呼吸喝口水，準備好隨時繼續挑戰！</p>
            <div className="space-y-2.5">
              <button
                onClick={() => setPhase(pausedFromPhaseRef.current)}
                className="gold-cta w-full py-2.5 rounded-full font-black text-[#4A2805] inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                繼續闖關
              </button>
              <button
                onClick={() => {
                  void confirm({
                    title: '確認退出關卡？',
                    text: '退出只會離開關卡，不會算作通關。指定任務未完成時，通關結算與獎勵仍不會解鎖。',
                    confirmText: '退出關卡',
                    cancelText: '繼續挑戰',
                    tone: 'warning',
                  }).then((accepted) => {
                    if (accepted) exitQuizToChapterOrLobby();
                  });
                }}
                className="cream-pill w-full py-2.5 rounded-full font-black text-[#5C3408]"
              >
                儲存已完成紀錄並退出
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 主題遊戲題目操作核心卡片 */}
      {(stagePanelOpen || !has3DLevelGame) && phase !== 'paused' && (
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto custom-scroll p-2.5 sm:p-3 md:p-6 flex justify-center items-start">
          <div className="w-full max-w-3xl min-w-0 modal-card rounded-2xl sm:rounded-[30px] p-3.5 sm:p-5 md:p-7 my-1 sm:my-auto">
            {/* 本關通關雙條件提示列（即時顯示 3D 指定任務完成狀態） */}
            {has3DLevelGame && !isBoss && (
              <div
                className={`mb-4 rounded-2xl border-2 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm font-black ${
                  missionCompleted
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <span>
                  {missionCompleted ? '✅ 已完成通關任務：' : '🎯 尚須於 3D 場景全數完成：'}
                  {stageMission.emoji} {stageMission.title}（{missionProgressText}）
                </span>
                {!missionCompleted && (
                  <button
                    type="button"
                    onClick={() => {
                      SoundService.playClick();
                      setStagePanelOpen(false);
                    }}
                    className="px-3 py-1 rounded-full bg-white border border-amber-400 text-[#7A4400] text-xs font-black shadow-sm cursor-pointer"
                  >
                    先回 3D 場景完成 →
                  </button>
                )}
              </div>
            )}

            {/* 依科目呈現專屬玩法互動物件區 */}
            {currentQ.subjectId === 'chinese' && (
              <DetectiveModePanel key={currentQ.id} question={currentQ} collectedClues={cluesCollected} />
            )}
            {currentQ.subjectId === 'english' && (
              <TreasureEscapePanel question={currentQ} keysCollected={keysCollected} totalKeys={totalCount} />
            )}
            {currentQ.subjectId === 'social' && (
              <StrategyArenaPanel
                question={currentQ}
                arenaResources={arenaResources}
                shieldActive={shieldActive}
                eliminatedOptionIds={eliminatedIds}
                usedCardsThisQuestion={usedCardsThisQ}
                onUseCard={handleUseStrategyCard}
              />
            )}
            {currentQ.subjectId === 'science' && (
              <ScienceEscapePanel question={currentQ} unlockedApparatusCount={apparatusUnlocked} />
            )}

            {/* 閱讀短文或圖表框 */}
            {currentQ.readingPassage && (
              <div className="min-w-0 break-words rounded-2xl bg-[#FFFDF8] border-2 border-[#E2C287] p-3 sm:p-5 mb-4 text-base md:text-[17px] font-bold text-[#3F2A10] whitespace-pre-line leading-[1.85] tracking-[0.025em]">
                {currentQ.readingPassage}
              </div>
            )}

            {/* 題目主幹 */}
            <div className="flex items-start justify-between gap-2 sm:gap-4 mb-5 min-w-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-3.5 py-1 rounded-full text-xs font-black tracking-wider bg-[#3A569E] text-white">
                    {currentQ.difficulty === 'basic'
                      ? '基礎 ★'
                      : currentQ.difficulty === 'intermediate'
                      ? '進階 ★★'
                      : '挑戰 ★★★'}
                  </span>
                  <span className="px-3.5 py-1 rounded-full text-xs font-black tracking-wide bg-[#FFF2CE] text-[#6E4917] border border-[#E5C37C]">
                    {currentQ.source.textbook}・{currentQ.source.reviewStatus === 'Verified' ? '✓ 已核對' : '依指定教材範圍自編'}
                  </span>
                </div>
                <h3 className="text-lg md:text-2xl font-black text-[#3B2308] leading-[1.55] tracking-[0.025em] break-words">{currentQ.question}</h3>
              </div>

              {currentQ.audioText && currentQ.subjectId !== 'english' && (
                <button
                  type="button"
                  onClick={() => SoundService.speakEnglish(currentQ.audioText!)}
                  aria-label="播放題目語音"
                  className="p-2.5 rounded-full bg-sky-100 text-sky-700 shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* 數學題專屬手寫計算方格白板（支援滑鼠、手指觸控與手寫筆列直式計算） */}
            {currentQ.subjectId === 'math' && (phase === 'answering' || phase === 'firstWrongHint' || phase === 'fullExplanation') && (
              <MathScratchpad questionId={currentQ.id} />
            )}

            {/* 正在作答或第一次答錯重新思考中 */}
            {(phase === 'answering' || phase === 'firstWrongHint') && (
              <div className="space-y-4">
                {/* 第一次答錯提示卡（不直接公布答案） */}
                {(phase === 'firstWrongHint' || hintOpened) && (
                  <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-sm md:text-base font-bold text-[#754806] leading-relaxed tracking-wide">
                      <span className="font-black">
                        {phase === 'firstWrongHint' ? '再試一次！貼心方向提示：' : '💡 提示卡：'}
                      </span>
                      {currentQ.hint}
                    </div>
                  </div>
                )}

                {/* 選擇題 / 是非題 / 聽音選字 */}
                {(currentQ.type === 'singleChoice' || currentQ.type === 'trueFalse' || currentQ.type === 'listening') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {displayedOptions.map((opt, optionIndex) => {
                      const isEliminated = eliminatedIds.includes(opt.id);
                      const isSelected = selectedOption === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isEliminated}
                          onClick={() => {
                            SoundService.playClick();
                            setSelectedOption(opt.id);
                          }}
                          className={`text-left p-4 md:p-5 rounded-2xl border-2 font-bold text-base md:text-lg transition flex items-start gap-3.5 cursor-pointer ${
                            isEliminated
                              ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#FFEBA3] border-[#D9880C] text-[#4A2805] shadow-md scale-[1.01]'
                              : 'bg-white border-[#E5C996] hover:border-[#F2A42B] text-[#4A3010]'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 mt-0.5 ${
                              isSelected ? 'bg-[#D9880C] text-white' : 'bg-[#F5E4C3] text-[#6E4917]'
                            }`}
                          >
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span className="min-w-0 break-words pt-0.5 leading-[1.6] tracking-[0.02em]">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 填空題與英文拼字題（含可點擊字母方塊） */}
                {(currentQ.type === 'fillBlank' || currentQ.type === 'spelling') && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={textAnswer}
                      onChange={(e) => setTextAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && canSubmit()) handleSubmitAnswer();
                      }}
                      placeholder={currentQ.type === 'spelling' ? '輸入或點擊下方字母拼出單字…' : '請輸入答案…'}
                      className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#DDB674] text-base font-black text-[#4B2C08] focus:outline-none focus:border-[#E59216]"
                    />
                    {currentQ.type === 'spelling' && currentQ.options.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {currentQ.options.map((tile) => (
                          <button
                            key={tile.id}
                            type="button"
                            onClick={() => {
                              SoundService.playClick();
                              setTextAnswer((t) => t + tile.text);
                            }}
                            className="cream-pill w-10 h-10 rounded-xl font-black text-base text-[#4B2C08]"
                          >
                            {tile.text}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setTextAnswer((t) => t.slice(0, -1))}
                          className="px-3 h-10 rounded-xl bg-rose-100 text-rose-700 text-xs font-black border border-rose-200"
                        >
                          ← 退格
                        </button>
                        <button
                          type="button"
                          onClick={() => setTextAnswer('')}
                          className="px-3 h-10 rounded-xl bg-slate-100 text-slate-700 text-xs font-black border border-slate-200"
                        >
                          清除
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 排序重組題 */}
                {currentQ.type === 'ordering' && (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#DFB571] p-3 min-h-[60px]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-black text-[#8A5A20]">已排出的順序（依點擊先後）：</span>
                        <button
                          type="button"
                          onClick={() => setOrderedSelection([])}
                          className="text-xs font-black text-rose-600 inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> 重新排序
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {orderedSelection.length === 0 && (
                          <span className="text-xs font-bold text-slate-400">請依序點擊下方卡片排成正確順序…</span>
                        )}
                        {orderedSelection.map((id, idx) => {
                          const item = currentQ.options.find((o) => o.id === id);
                          return (
                            <span
                              key={id}
                              onClick={() => setOrderedSelection((prev) => prev.filter((x) => x !== id))}
                              className="px-3 py-1.5 rounded-xl bg-[#FFE79E] border border-[#D9880C] text-xs font-black text-[#4B2C08] cursor-pointer"
                            >
                              {idx + 1}. {item?.text}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {shuffledOrderingOptions.map((item) => {
                        const used = orderedSelection.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={used}
                            onClick={() => {
                              SoundService.playClick();
                              setOrderedSelection((prev) => [...prev, item.id]);
                            }}
                            className={`text-left p-2.5 rounded-xl border-2 text-xs font-bold transition ${
                              used
                                ? 'bg-slate-100 border-slate-200 text-slate-400'
                                : 'bg-white border-[#E5C78E] hover:border-[#E59216] text-[#4B2C08] cursor-pointer'
                            }`}
                          >
                            {item.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 底部提示與確認送出鈕 */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      SoundService.playClick();
                      setHintOpened(true);
                    }}
                    className="cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black text-[#5C3408]"
                  >
                    <HelpCircle className="w-4 h-4 text-[#D9880C]" />
                    查看方向提示（不扣學習獎勵）
                  </button>

                  <button
                    type="button"
                    disabled={!canSubmit()}
                    onClick={handleSubmitAnswer}
                    className={`px-7 py-2.5 rounded-full text-sm md:text-base font-black transition ${
                      canSubmit()
                        ? 'gold-cta text-[#4A2805] cursor-pointer'
                        : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {attemptCount === 1 ? '再次送出作答' : '送出答案'}
                  </button>
                </div>
              </div>
            )}

            {/* 答對回饋畫面 */}
            {phase === 'correctNext' && (
              <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-300 p-4 space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-800">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-lg font-black">太棒了！答對囉！</div>
                    <div className="text-xs font-bold text-emerald-700">{currentQ.explanation.summary}</div>
                  </div>
                </div>

                {currentQ.subjectId === 'social' && (
                  <div className="rounded-xl bg-white p-2.5 border border-emerald-200 text-xs font-bold text-emerald-900">
                    🎴 知識卡整理：{currentQ.explanation.whyCorrect}
                  </div>
                )}

                {unfinishedMissionReminder}

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setVideoLessonQuestion(currentQ)}
                    className="cream-pill px-4 py-2 rounded-full text-xs font-black text-[#5C3408] inline-flex items-center gap-1"
                  >
                    <Video className="w-3.5 h-3.5" />
                    看動畫解題
                  </button>
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="gold-cta px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805]"
                  >
                    {qIndex + 1 >= totalCount
                      ? isMissionLocked
                        ? '🗺️ 回到 3D 場景完成剩下任務'
                        : '查看關卡結算 →'
                      : !has3DLevelGame
                      ? '下一題 →'
                      : currentQ.subjectId === 'math'
                      ? '開啟彩虹橋跑向下一關 →'
                      : currentQ.subjectId === 'chinese'
                      ? '收錄線索繼續搜查 →'
                      : currentQ.subjectId === 'english'
                      ? '收下金鑰尋找下個寶箱 →'
                      : currentQ.subjectId === 'social'
                      ? '升級能量塔前往下回合 →'
                      : '解開機關前往下座實驗台 →'}
                  </button>
                </div>
              </div>
            )}

            {/* 第二次仍答錯：顯示 SRS 4.5 規定之完整六要素教學與相似確認題 */}
            {phase === 'fullExplanation' && (
              <div className="rounded-3xl bg-[#FFFBF2] border-2 border-rose-300 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-rose-700">
                    <XCircle className="w-6 h-6 shrink-0" />
                    <span className="text-base font-black">沒關係，我們一起徹底搞懂這題！</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoLessonQuestion(currentQ)}
                    className="candy-btn px-3 py-1.5 rounded-full bg-[#9370F0] text-white text-xs font-black inline-flex items-center gap-1 shadow"
                  >
                    <Video className="w-3.5 h-3.5" />
                    觀看步驟動畫教學
                  </button>
                </div>

                {/* 1. 正確答案 */}
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3 text-sm font-black text-emerald-900">
                  ✅ 正確答案：{displayedCorrectAnswerText}
                </div>

                {/* 2. 正確解題步驟 */}
                <div className="rounded-2xl bg-white border border-[#E7C98E] p-3 space-y-1">
                  <div className="text-xs font-black text-[#7D5016]">📝 正確解題步驟：</div>
                  <ol className="list-decimal list-inside space-y-1 text-xs md:text-sm font-bold text-[#4B2C08]">
                    {currentQ.explanation.steps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>

                {/* 3. 為什麼正確 & 4. 其他選項為何錯誤 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-bold">
                  <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-sky-950">
                    <div className="font-black mb-1">💡 為什麼這個答案正確？</div>
                    <p>{currentQ.explanation.whyCorrect}</p>
                  </div>
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-rose-950">
                    <div className="font-black mb-1">⚠️ 常見誤選原因解析：</div>
                    {Object.keys(currentQ.explanation.wrongOptionsReason).length > 0 ? (
                      <ul className="space-y-0.5">
                        {Object.entries(currentQ.explanation.wrongOptionsReason).map(([k, reason]) => (
                          <li key={k} className="rounded-lg bg-white/70 border border-rose-100 p-2">
                            <div className="font-black text-rose-900 mb-0.5">
                              {getDisplayedOptionLabel(k)}｜{currentQ.options?.find((opt) => opt.id === k)?.text ?? '此錯誤選項'}
                            </div>
                            <p className="font-semibold leading-relaxed">{reason}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>請核對公式單位、字母拼法或邏輯排序是否遺漏細節。</p>
                    )}
                  </div>
                </div>

                {/* 5. 視覺圖解 */}
                <VisualDiagramCard spec={currentQ.explanation.visualDiagram} animated />

                {/* 6. 相似題確認理解（不會鎖死進度，鼓勵完成確認） */}
                <div className="rounded-2xl bg-[#EEF5FF] border-2 border-[#8FB8FF] p-3.5 space-y-2">
                  <div className="text-xs font-black text-[#1E4D99]">🧩 相似題馬上確認一下（確認理解）：</div>
                  <p className="text-sm font-black text-[#243B6E]">{currentQ.explanation.similarQuestion.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentQ.explanation.similarQuestion.options.map((opt) => {
                      const picked = similarChoice === opt.id;
                      const isRight = opt.id === currentQ.explanation.similarQuestion.correctOptionId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSimilarChoice(opt.id);
                            setSimilarChecked(true);
                            if (isRight) {
                              SoundService.playCorrect();
                              markQuestionMastered(currentQ.id);
                              countMasteredQuestion(currentQ.id);
                              queueBossDamage(currentQ.id);
                            } else SoundService.playWrong();
                          }}
                          className={`text-left px-3 py-2 rounded-xl border-2 text-xs font-black transition cursor-pointer ${
                            similarChecked && isRight
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                              : picked && !isRight
                              ? 'bg-rose-100 border-rose-400 text-rose-900'
                              : 'bg-white border-[#BBD4FF] text-[#243B6E]'
                          }`}
                        >
                          {opt.id}. {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {similarChecked && (
                    <div className="text-xs font-black text-emerald-700">
                      💬 {currentQ.explanation.similarQuestion.feedback}
                      {isBoss && similarChoice === currentQ.explanation.similarQuestion.correctOptionId && '・反擊成功！魔王受到 1 點傷害。'}
                    </div>
                  )}
                </div>

                {unfinishedMissionReminder}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    disabled={isBoss && !(similarChecked && similarChoice === currentQ.explanation.similarQuestion.correctOptionId)}
                    className="gold-cta px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {qIndex + 1 >= totalCount && isMissionLocked
                      ? '🗺️ 回到 3D 場景完成剩下任務'
                      : qIndex + 1 >= totalCount
                      ? '查看關卡結算 →'
                      : '我明白了，繼續往前 →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
