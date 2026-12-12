import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QuizResultScreen, QuizResultSummary } from './QuizResultScreen';
import confetti from 'canvas-confetti';
import { QuestionItem } from '../../types/learniverse';
import { shuffleQuestions } from '../../services/QuestionRepository';
import { useGame } from '../../state/GameContext';
import { evaluateQuestionAnswer, formatCorrectAnswerText } from '../../services/AnswerEvaluation';
import { SoundService } from '../../services/SoundService';
import { VisualDiagramCard } from '../ui/Diagrams';
import { MathScratchpad } from '../ui/MathScratchpad';
import { GlossyCoinIcon, SubjectBadgeIcon } from '../ui/MascotIllustrations';
import { HandDrawnIcon, HandDrawnIconName } from '../ui/HandDrawnIcons';
import { VirtualJoystick } from '../ui/VirtualJoystick';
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

  // 相似確認題狀態與錯誤詳解分頁（精簡版面避免垂直過長）
  const [similarChoice, setSimilarChoice] = useState<string>('');
  const [similarChecked, setSimilarChecked] = useState<boolean>(false);
  const [explainTab, setExplainTab] = useState<'steps' | 'wrong' | 'similar'>('steps');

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
  const [stageShieldActive, setStageShieldActive] = useState(false);
  const activeBossStrikeQuestionRef = useRef<string | null>(null);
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
    setExplainTab('steps');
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
    setExplainTab('steps');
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

  // 排序題與拼字題預先洗牌顯示選項（若隨機洗牌恰好維持原順序則自動對調首尾，確保不會直接洩漏答案順序）
  const shuffledOrderingOptions = useMemo(() => {
    if (!currentQ || currentQ.type !== 'ordering') return [];
    const mixed = shuffleQuestions(currentQ.options);
    if (mixed.length >= 2 && mixed.every((item, idx) => item.id === currentQ.options[idx]?.id)) {
      [mixed[0], mixed[mixed.length - 1]] = [mixed[mixed.length - 1], mixed[0]];
    }
    return mixed;
  }, [currentQ]);

  const shuffledSpellingOptions = useMemo(() => {
    if (!currentQ || currentQ.type !== 'spelling') return [];
    const mixed = shuffleQuestions(currentQ.options);
    if (mixed.length >= 2 && mixed.every((item, idx) => item.text === currentQ.options[idx]?.text)) {
      [mixed[0], mixed[mixed.length - 1]] = [mixed[mixed.length - 1], mixed[0]];
    }
    return mixed;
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

  const finishBossAttackStrike = useCallback(() => {
    const struckQuestionId = activeBossStrikeQuestionRef.current;
    if (!struckQuestionId) return;
    activeBossStrikeQuestionRef.current = null;
    if (bossAttackTimeoutRef.current !== null) {
      window.clearTimeout(bossAttackTimeoutRef.current);
      bossAttackTimeoutRef.current = null;
    }
    bossDamagedQuestionsRef.current.add(struckQuestionId);
    bossQueuedQuestionsRef.current.delete(struckQuestionId);
    setBossDamageCount((count) => Math.min(totalCount, count + 1));
    setBossAttackPlaying(false);
    if (qIndex + 1 < totalCount) setQIndex((index) => index + 1);
  }, [qIndex, totalCount]);

  // 進入下一題或結算（未完成 3D 指定任務前絕對禁止結算，會直接回到 3D 場景繼續解完）
  const handleAdvanceNext = () => {
    SoundService.playClick();

    // 魔王戰：先關閉答題視窗，由 3D 角色實際演完衝刺、揮劍與回位後再透過 onBossAttackComplete 扣除魔王 HP（附安全保底逾時）
    const pendingBossQuestionId = isBoss ? pendingBossDamageRef.current : null;
    if (pendingBossQuestionId && !bossAttackPlaying) {
      pendingBossDamageRef.current = null;
      activeBossStrikeQuestionRef.current = pendingBossQuestionId;
      setStagePanelOpen(false);
      setBossAttackPlaying(true);
      setBossAttackSignal((signal) => signal + 1);
      SoundService.playJump();
      if (bossAttackTimeoutRef.current !== null) window.clearTimeout(bossAttackTimeoutRef.current);
      bossAttackTimeoutRef.current = window.setTimeout(() => {
        finishBossAttackStrike();
      }, 6500);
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
      <div className="rounded-2xl bg-amber-100 border-2 border-amber-400 p-3.5 text-xs md:text-sm font-black text-amber-950 flex items-start gap-2">
        <HandDrawnIcon name="lock" className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {isBoss ? `魔王尚有 ${Math.max(0, totalCount - bossDamageCount)} 點 HP。每題答對才能造成 1 點傷害，擊敗魔王後才能結算。` : `題目已作答完！還需在 3D 場景把剩餘任務「${stageMission.title}（目前進度 ${missionProgressText}）」全部完成才算通關。你仍可使用上方「退出」暫時離開，但未完成任務不會取得通關結算或獎勵。`}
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
            onShieldStateChange={setStageShieldActive}
            onBossAttackComplete={finishBossAttackStrike}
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

      {/* 頂部星光玻璃 HUD：精簡清晰編排，集中顯示暫停、科目標題、題次／魔王血條與通關任務 */}
      <div className="relative z-30 shrink-0 w-full px-2.5 pt-2 pb-1.5 sm:px-4 md:px-5 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto max-w-6xl rounded-2xl sm:rounded-[22px] border-2 px-3 py-2 sm:px-4 sm:py-2.5 text-white backdrop-blur-md shadow-[0_10px_28px_rgba(24,38,92,0.3)] ${isBoss
            ? 'bg-gradient-to-r from-[#5B21B6]/92 via-[#7C3AED]/92 to-[#C026D3]/92 border-[#FDE047]/65'
            : 'bg-gradient-to-r from-[#1D3A7A]/92 via-[#274B9C]/92 to-[#1D3A7A]/92 border-[#93C5FD]/55'
            }`}
        >
          {/* 第一列：暫停 + 科目與題次 + 進度／魔王血條 + 退出 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  SoundService.playClick();
                  pausedFromPhaseRef.current = phase;
                  setPhase('paused');
                }}
                aria-label="暫停關卡"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 hover:bg-white/22 px-3 py-1.5 text-xs sm:text-sm font-black shrink-0 transition cursor-pointer"
              >
                <HandDrawnIcon name="pause" className="w-4 h-4" />
                <span>暫停</span>
              </button>

              {currentSubject && (
                <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 border border-white/20 shrink-0">
                  <SubjectBadgeIcon subjectId={currentSubject.id} className="w-6 h-6" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm sm:text-base font-black tracking-wide truncate">
                    {activeQuiz.title}
                  </span>
                  <span className="hidden md:inline-flex items-center rounded-full bg-[#FFE38A]/20 border border-[#FFE38A]/45 px-2.5 py-0.5 text-[11px] font-black text-[#FFE899] shrink-0">
                    {currentQ.knowledgePointName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-100/90 mt-0.5">
                  <span className="text-[#FFE27A] font-black">
                    第 {qIndex + 1} / {totalCount} 題
                  </span>
                  <span className="md:hidden text-white/40">•</span>
                  <span className="md:hidden truncate text-amber-100/95">{currentQ.knowledgePointName}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {has3DLevelGame && stagePanelOpen && (
                <button
                  type="button"
                  onClick={() => {
                    SoundService.playClick();
                    setStagePanelOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#FFE680] to-[#F59E0B] border border-[#FFF5C2] px-3 py-1.5 text-xs sm:text-sm font-black text-[#4A2805] shadow cursor-pointer"
                >
                  <HandDrawnIcon name="map" className="w-4 h-4" />
                  <span>回 3D 場景</span>
                </button>
              )}

              {isBoss ? (
                <div className="flex items-center gap-2 rounded-full bg-black/30 border border-rose-300/40 px-2.5 py-1">
                  <HandDrawnIcon name="crown" className="w-4 h-4" />
                  <span className="text-xs font-black text-rose-100 whitespace-nowrap">
                    HP {Math.max(0, totalCount - bossDamageCount)}/{totalCount}
                  </span>
                  <div className="w-16 sm:w-28 h-2.5 rounded-full bg-slate-950/80 border border-white/30 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF4D6D] via-[#FF7A59] to-[#FFD166] transition-all duration-300"
                      style={{ width: `${bossHpPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="hidden xs:flex items-center gap-2 rounded-full bg-black/25 border border-white/20 px-2.5 py-1">
                  <div className="w-16 sm:w-28 md:w-36 h-2.5 rounded-full bg-slate-950/75 border border-white/25 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FFE875] to-[#FF9F1C] transition-all duration-300"
                      style={{ width: `${Math.round(((qIndex + 1) / totalCount) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-black text-[#FFE588] whitespace-nowrap">
                    {Math.round(((qIndex + 1) / totalCount) * 100)}%
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  void confirm({
                    title: '要暫時離開冒險嗎？',
                    text: '離開不會判定通關；已完成的作答紀錄會保留。\n指定任務仍須完成才能取得通關結算或獎勵。',
                    confirmText: '離開關卡',
                    cancelText: '繼續挑戰',
                    tone: 'warning',
                  }).then((accepted) => {
                    if (accepted) exitQuizToChapterOrLobby();
                  });
                }}
                aria-label="退出目前關卡"
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#FB7185] to-[#E11D48] hover:brightness-110 border border-rose-200/45 px-3 py-1.5 text-xs sm:text-sm font-black shrink-0 shadow cursor-pointer"
              >
                <HandDrawnIcon name="arrowLeft" className="w-3.5 h-3.5" />
                <span>退出</span>
              </button>
            </div>
          </div>

          {/* 第二列：場景主題標籤 + 通關任務／魔王戰規則（已完全移除鍵盤按鍵說明） */}
          {has3DLevelGame && (
            <div className="mt-2 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-black text-amber-100">
                  <HandDrawnIcon name="compass" className="w-4 h-4" />
                  <span className="truncate">{eggyStageConfig?.stageName}</span>
                  <span className="hidden sm:inline text-white/45">｜</span>
                  <span className="hidden sm:inline truncate text-sky-100">{eggyStageConfig?.mechanicLabel}</span>
                </span>

                {isBoss ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/35 bg-rose-500/20 px-2.5 py-1 text-xs font-black text-rose-100">
                    <HandDrawnIcon name="sword" className="w-4 h-4" />
                    <span>答對題目即可向魔王發動攻擊</span>
                  </span>
                ) : (
                  <span
                    className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-black ${missionCompleted
                      ? 'border-emerald-300/50 bg-emerald-500/25 text-emerald-100'
                      : 'border-amber-200/35 bg-amber-400/15 text-amber-50'
                      }`}
                  >
                    <HandDrawnIcon name={missionCompleted ? 'check' : 'target'} className="w-4 h-4" />
                    <span className="truncate">
                      任務：{stageMission.title}
                    </span>
                    <span className="text-white/45">•</span>
                    {stageMission.stat === 'goals' ? (
                      <span className="inline-flex items-center gap-1.5 text-[#FFE484] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <HandDrawnIcon name="soccer" className="w-4 h-4" />
                          <span>{actionStats.goals}/{Math.max(1, actionStats.totalGoals)}</span>
                        </span>
                        <span className="text-white/45">・</span>
                        <span className="inline-flex items-center gap-1">
                          <GlossyCoinIcon className="w-4 h-4" />
                          <span>{actionStats.coins}/{actionStats.totalCoins}</span>
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#FFE484] whitespace-nowrap">
                        {stageMission.stat === 'coins' ? (
                          <GlossyCoinIcon className="w-4 h-4" />
                        ) : (
                          <HandDrawnIcon name={stageMission.stat === 'crates' ? 'gift' : ('bolt' satisfies HandDrawnIconName)} className="w-4 h-4" />
                        )}
                        <span>{missionProgressText}</span>
                      </span>
                    )}
                  </span>
                )}
              </div>

              <span className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-blue-100/85">
                <HandDrawnIcon name="gamepad" className="w-3.5 h-3.5" />
                <span>搖桿移動・拖曳畫面轉視角</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 入場教學只在每次進入關卡時出現一次；關閉後不再佔據場景上方 */}
      {has3DLevelGame && stageIntroOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10234E]/52 backdrop-blur-[4px] p-4">
          <div className="w-full max-w-lg rounded-[30px] border-[3px] border-[#F7C65B] bg-gradient-to-br from-[#FFFDF7] via-[#FFF8E8] to-[#E9F7FF] p-5 sm:p-6 shadow-[0_18px_55px_rgba(19,39,82,.42)]">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFDF73] to-[#FF9F43] border-2 border-[#FFF4CC] shadow-md">
              <HandDrawnIcon name={isBoss ? 'crown' : 'flag'} className="w-9 h-9" />
            </div>
            <div className="text-center">
              <p className="text-[11px] font-black tracking-[.18em] text-[#7990B5]">LEARNIVERSE ・ 關卡入場指南</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-[#233B70]">{eggyStageConfig?.stageName || activeQuiz.title}</h2>
              <p className="mt-1 text-sm font-black text-[#D47B32]">{eggyStageConfig?.mechanicLabel}</p>
            </div>
            {!isBoss ? (
              <div className="mt-4 rounded-2xl border-2 border-[#E8CC8E] bg-white/90 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#72501E]">
                  <HandDrawnIcon name="target" className="w-4 h-4" />
                  <span>本關通關任務</span>
                </div>
                <p className="mt-1 text-base font-black text-[#2E4777]">{stageMission.title}</p>
                <p className="mt-0.5 text-xs sm:text-sm leading-relaxed font-bold text-[#776344]">{stageMission.howTo}</p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border-2 border-rose-200 bg-rose-50/75 p-4 text-center">
                <div className="inline-flex items-center gap-1.5 text-lg font-black text-rose-700">
                  <HandDrawnIcon name="crown" className="w-5 h-5" />
                  <span>科目魔王決戰</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm font-bold leading-relaxed text-slate-600">
                  每答對一題，角色會自動衝向魔王並發動攻擊，擊破所有魔王血量即可獲勝！
                </p>
              </div>
            )}
            <div className="mt-3.5 rounded-2xl bg-[#E8F3FF] border border-[#BFDBFE] px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed text-[#334E7B] flex items-start gap-2.5">
              <HandDrawnIcon name="gamepad" className="w-5 h-5 mt-0.5 shrink-0" />
              <div>
                <div>{eggyStageConfig?.gameplayTip || '沿著場景探索並完成關卡目標。'}</div>
                <div className="mt-0.5 text-[#4B6B9E]">使用左下角搖桿移動、拖曳畫面旋轉視角，並點擊右側動作按鈕跳躍與衝刺。</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { SoundService.playClick(); setStageIntroOpen(false); }}
              className="gold-cta mt-5 w-full rounded-full py-3 text-base font-black text-[#563407] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <HandDrawnIcon name="play" className="w-4 h-4" />
              <span>開始冒險！</span>
            </button>
          </div>
        </div>
      )}

      {has3DLevelGame && !stageIntroOpen && !stagePanelOpen && phase !== 'paused' && (
        <VirtualJoystick
          onInteract={() => { if (!allQuestionsAnswered) setStagePanelOpen(true); }}
          showActionSkills
          shieldActive={stageShieldActive}
        />
      )}

      {/* 暫停遮罩 */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#142040]/65 backdrop-blur-sm p-4">
          <div className="modal-card rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-300">
              <HandDrawnIcon name="pause" className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-[#4B2C08]">冒險暫停休息中</h3>
            <p className="text-xs font-bold text-[#7A5928]">深呼吸喝口水，準備好隨時繼續挑戰！</p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPhase(pausedFromPhaseRef.current)}
                className="gold-cta w-full py-2.5 rounded-full font-black text-[#4A2805] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <HandDrawnIcon name="play" className="w-4 h-4" />
                <span>繼續闖關</span>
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

      {/* 主題遊戲題目操作核心卡片（固定外框＋卡片內部捲動，頂部色帶與圓角邊框永不被上方 HUD 遮擋） */}
      {(stagePanelOpen || !has3DLevelGame) && phase !== 'paused' && (
        <div className="relative z-10 flex-1 min-h-0 overflow-hidden px-3 pt-2 pb-4 sm:px-5 sm:pt-3 sm:pb-6 flex justify-center items-start">
          <div className="w-full max-w-4xl max-h-full min-w-0 flex flex-col rounded-[24px] sm:rounded-[30px] border-[3px] border-[#E8C47A] bg-gradient-to-b from-[#FFFDF9] via-[#FFF9EE] to-[#FFFDF9] shadow-[0_18px_46px_rgba(20,38,82,0.26)] overflow-hidden">
            {/* 卡片頂部題目資訊色帶（固定不隨內容捲走） */}
            <div className={`shrink-0 px-4 py-2.5 sm:px-6 sm:py-3 border-b-2 flex flex-wrap items-center justify-between gap-2 ${isBoss
              ? 'bg-gradient-to-r from-[#F3E8FF] via-[#FCE7F3] to-[#FEF3C7] border-[#E9D5FF]'
              : 'bg-gradient-to-r from-[#FFF5D6] via-[#FFF9E8] to-[#EBF4FF] border-[#F0D69A]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black tracking-wider bg-gradient-to-r from-[#3B5CCC] to-[#567AE8] text-white shadow-sm">
                  {currentQ.difficulty === 'basic'
                    ? '基礎 ★'
                    : currentQ.difficulty === 'intermediate'
                      ? '進階 ★★'
                      : '挑戰 ★★★'}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-black tracking-wide bg-white/90 text-[#6E4917] border border-[#E6C580]">
                  {currentQ.source.textbook}・{currentQ.source.reviewStatus === 'Verified' ? '✓ 已核對' : '依指定教材範圍自編'}
                </span>
              </div>
              <span className="text-xs font-black text-[#7C541C] bg-white/80 border border-[#EAD096] px-2.5 py-1 rounded-full">
                第 {qIndex + 1} / {totalCount} 題
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scroll p-4 sm:p-6 md:p-7">
            {/* 本關通關雙條件提示列（即時顯示 3D 指定任務完成狀態） */}
            {has3DLevelGame && !isBoss && (
              <div
                className={`mb-4 rounded-2xl border-2 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm font-black shadow-sm ${missionCompleted
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border-[#F6C85F] text-[#783F04]'
                  }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <HandDrawnIcon name={missionCompleted ? 'check' : 'target'} className="w-4 h-4" />
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span>
                      {missionCompleted ? '已完成通關任務：' : '尚須於 3D 場景全數完成：'}
                      {stageMission.title}（
                    </span>
                    {stageMission.stat === 'goals' ? (
                      <span className="inline-flex items-center gap-1">
                        <HandDrawnIcon name="soccer" className="w-4 h-4" />
                        <span>{actionStats.goals}/{Math.max(1, actionStats.totalGoals)}</span>
                        <span>・</span>
                        <GlossyCoinIcon className="w-4 h-4" />
                        <span>{actionStats.coins}/{actionStats.totalCoins}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        {stageMission.stat === 'coins' ? (
                          <GlossyCoinIcon className="w-4 h-4" />
                        ) : (
                          <HandDrawnIcon name={stageMission.stat === 'crates' ? 'gift' : 'bolt'} className="w-4 h-4" />
                        )}
                        <span>{missionProgressText}</span>
                      </span>
                    )}
                    <span>）</span>
                  </span>
                </span>
                {!missionCompleted && (
                  <button
                    type="button"
                    onClick={() => {
                      SoundService.playClick();
                      setStagePanelOpen(false);
                    }}
                    className="px-3.5 py-1 rounded-full bg-white hover:bg-amber-50 border-2 border-[#E6A835] text-[#7A4400] text-xs font-black shadow-sm cursor-pointer transition"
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
              <div className="min-w-0 break-words rounded-2xl bg-[#FFFDF8] border-2 border-[#E2C287] p-3.5 sm:p-5 mb-4 text-base md:text-[17px] font-bold text-[#3F2A10] whitespace-pre-line leading-[1.85] tracking-[0.025em] shadow-inner">
                {currentQ.readingPassage}
              </div>
            )}

            {/* 題目主幹 */}
            <div className="flex items-start justify-between gap-2 sm:gap-4 mb-5 min-w-0 rounded-2xl bg-white/85 border-2 border-[#EFE0BC] p-4 sm:p-5 shadow-sm">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg md:text-2xl font-black text-[#3B2308] leading-[1.55] tracking-[0.025em] break-words">{currentQ.question}</h3>
              </div>

              {currentQ.audioText && currentQ.subjectId !== 'english' && (
                <button
                  type="button"
                  onClick={() => SoundService.speakEnglish(currentQ.audioText!)}
                  aria-label="播放題目語音"
                  className="p-2.5 rounded-full bg-sky-100 hover:bg-sky-200 border border-sky-200 text-sky-700 shrink-0 cursor-pointer transition"
                >
                  <HandDrawnIcon name="volume" className="w-5 h-5" />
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
                    <HandDrawnIcon name="sparkles" className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-sm md:text-base font-bold text-[#754806] leading-relaxed tracking-wide">
                      <span className="font-black">
                        {phase === 'firstWrongHint' ? '再試一次！貼心方向提示：' : '提示卡：'}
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
                          className={`text-left p-4 md:p-5 rounded-2xl border-2 font-bold text-base md:text-lg transition-all flex items-start gap-3.5 cursor-pointer ${isEliminated
                            ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                            : isSelected
                              ? 'bg-gradient-to-b from-[#FFF3B8] to-[#FFE27A] border-[#D9880C] text-[#4A2805] shadow-[0_4px_0_#C97A08] -translate-y-0.5'
                              : 'bg-white border-[#E6CA96] hover:border-[#F0A429] hover:-translate-y-0.5 text-[#4A3010] shadow-[0_3px_0_#E7D0A4]'
                            }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 mt-0.5 ${isSelected ? 'bg-[#D9880C] text-white' : 'bg-[#F5E4C3] text-[#6E4917]'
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
                      maxLength={64}
                      value={textAnswer}
                      onChange={(e) => setTextAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && canSubmit()) handleSubmitAnswer();
                      }}
                      placeholder={currentQ.type === 'spelling' ? '輸入或點擊下方字母拼出單字…' : '請輸入答案…'}
                      className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#DDB674] text-base font-black text-[#4B2C08] focus:outline-none focus:border-[#E59216]"
                    />
                    {currentQ.type === 'spelling' && shuffledSpellingOptions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {shuffledSpellingOptions.map((tile) => (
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
                          className="text-xs font-black text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <HandDrawnIcon name="rotate" className="w-3.5 h-3.5" /> 重新排序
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
                            className={`text-left p-2.5 rounded-xl border-2 text-xs font-bold transition ${used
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
                    className="cream-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black text-[#5C3408] cursor-pointer"
                  >
                    <HandDrawnIcon name="help" className="w-4 h-4" />
                    查看方向提示（不扣學習獎勵）
                  </button>

                  <button
                    type="button"
                    disabled={!canSubmit()}
                    onClick={handleSubmitAnswer}
                    className={`px-7 py-2.5 rounded-full text-sm md:text-base font-black transition ${canSubmit()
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
                  <HandDrawnIcon name="check" className="w-7 h-7 shrink-0" />
                  <div>
                    <div className="text-lg font-black">太棒了！答對囉！</div>
                    <div className="text-xs font-bold text-emerald-700">{currentQ.explanation.summary}</div>
                  </div>
                </div>

                {currentQ.subjectId === 'social' && (
                  <div className="rounded-xl bg-white p-2.5 border border-emerald-200 text-xs font-bold text-emerald-900 inline-flex items-start gap-1.5 w-full">
                    <HandDrawnIcon name="scroll" className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>知識卡整理：{currentQ.explanation.whyCorrect}</span>
                  </div>
                )}

                {unfinishedMissionReminder}

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setVideoLessonQuestion({ ...currentQ, options: displayedOptions })}
                    className="cream-pill px-4 py-2 rounded-full text-xs font-black text-[#5C3408] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <HandDrawnIcon name="video" className="w-4 h-4" />
                    看動畫解題
                  </button>
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="gold-cta px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {qIndex + 1 >= totalCount
                      ? isMissionLocked
                        ? <>
                          <HandDrawnIcon name="map" className="w-4 h-4" />
                          <span>回到 3D 場景完成剩下任務</span>
                        </>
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

            {/* 第二次仍答錯：精簡分頁式完整教學卡片，大幅縮短垂直高度、一目了然 */}
            {phase === 'fullExplanation' && (
              <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#F5B0B9] p-4 sm:p-5 space-y-3.5 shadow-sm">
                {/* 頂部精簡橫幅：標題＋正確答案＋動畫教學按鈕 */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-rose-700">
                    <HandDrawnIcon name="xCircle" className="w-6 h-6 shrink-0" />
                    <span className="text-base sm:text-lg font-black">沒關係，一起快速搞懂這題！</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoLessonQuestion({ ...currentQ, options: displayedOptions })}
                    className="candy-btn px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#9B74FF] text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <HandDrawnIcon name="video" className="w-4 h-4" />
                    觀看步驟動畫教學
                  </button>
                </div>

                {/* 正確答案醒目膠囊 */}
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-3.5 py-2.5 text-sm sm:text-base font-black text-emerald-900 flex items-center gap-2">
                  <HandDrawnIcon name="check" className="w-5 h-5 shrink-0" />
                  <span>正確答案：{displayedCorrectAnswerText}</span>
                </div>

                {/* 三分頁切換列：避免六大區塊一次堆疊過長 */}
                <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F5ECDA] p-1 border border-[#E6CF9E]">
                  <button
                    type="button"
                    onClick={() => { SoundService.playClick(); setExplainTab('steps'); }}
                    className={`rounded-xl py-2 px-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${explainTab === 'steps'
                      ? 'bg-white text-[#3B2308] shadow-sm border border-[#E5C47E]'
                      : 'text-[#7A5724] hover:bg-white/50'
                      }`}
                  >
                    <HandDrawnIcon name="book" className="w-4 h-4" />
                    <span>步驟與圖解</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { SoundService.playClick(); setExplainTab('wrong'); }}
                    className={`rounded-xl py-2 px-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${explainTab === 'wrong'
                      ? 'bg-white text-rose-800 shadow-sm border border-rose-200'
                      : 'text-[#7A5724] hover:bg-white/50'
                      }`}
                  >
                    <HandDrawnIcon name="alert" className="w-4 h-4" />
                    <span>誤選解析</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { SoundService.playClick(); setExplainTab('similar'); }}
                    className={`rounded-xl py-2 px-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${explainTab === 'similar'
                      ? 'bg-white text-[#1E4D99] shadow-sm border border-[#93C5FD]'
                      : 'text-[#7A5724] hover:bg-white/50'
                      }`}
                  >
                    <HandDrawnIcon name={similarChecked && similarChoice === currentQ.explanation.similarQuestion.correctOptionId ? 'check' : 'sparkles'} className="w-4 h-4" />
                    <span>相似題確認</span>
                    {isBoss && !(similarChecked && similarChoice === currentQ.explanation.similarQuestion.correctOptionId) && (
                      <span className="ml-0.5 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </button>
                </div>

                {/* 分頁 1：解題步驟 + 為什麼正確 + 視覺圖解（若本題無視覺圖解則自動滿版延伸，不留右側空白） */}
                {explainTab === 'steps' && (
                  <div className={currentQ.explanation.visualDiagram ? 'grid grid-cols-1 md:grid-cols-2 gap-3 items-start' : 'space-y-3'}>
                    <div className="space-y-2.5">
                      <div className="rounded-2xl bg-white border border-[#E7C98E] p-3.5 sm:p-4 space-y-1.5">
                        <div className="text-xs sm:text-sm font-black text-[#7D5016] inline-flex items-center gap-1.5">
                          <HandDrawnIcon name="book" className="w-4 h-4" />
                          <span>正確解題步驟</span>
                        </div>
                        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-bold text-[#4B2C08] leading-relaxed">
                          {currentQ.explanation.steps.map((st, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-xl bg-[#FFFBF0] border border-[#F0DCAD] px-3 py-2"
                            >
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-[11px] font-black text-[#4A2805] mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="min-w-0 flex-1 break-words">{st}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 sm:p-4 text-sm font-bold text-sky-950 leading-relaxed">
                        <div className="font-black mb-1 inline-flex items-center gap-1.5 text-sky-900">
                          <HandDrawnIcon name="sparkles" className="w-4 h-4" />
                          <span>為什麼這個答案正確？</span>
                        </div>
                        <p>{currentQ.explanation.whyCorrect}</p>
                      </div>
                    </div>
                    {currentQ.explanation.visualDiagram && (
                      <div>
                        <VisualDiagramCard spec={currentQ.explanation.visualDiagram} animated />
                      </div>
                    )}
                  </div>
                )}

                {/* 分頁 2：常見誤選解析 */}
                {explainTab === 'wrong' && (
                  <div className="rounded-2xl bg-rose-50/90 border border-rose-200 p-3.5 text-sm font-bold text-rose-950">
                    <div className="font-black mb-2 inline-flex items-center gap-1.5 text-rose-800">
                      <HandDrawnIcon name="alert" className="w-4 h-4" />
                      <span>常見誤選原因解析</span>
                    </div>
                    {Object.keys(currentQ.explanation.wrongOptionsReason).length > 0 ? (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {Object.entries(currentQ.explanation.wrongOptionsReason).map(([k, reason]) => (
                          <li key={k} className="rounded-xl bg-white border border-rose-100 p-2.5">
                            <div className="font-black text-rose-900 mb-1 text-xs sm:text-sm">
                              {getDisplayedOptionLabel(k)}｜{currentQ.options?.find((opt) => opt.id === k)?.text ?? '此錯誤選項'}
                            </div>
                            <p className="font-semibold text-xs sm:text-sm leading-relaxed text-slate-700">{reason}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm leading-relaxed">請核對公式單位、字母拼法或邏輯排序是否遺漏細節。</p>
                    )}
                  </div>
                )}

                {/* 分頁 3：相似題馬上確認 */}
                {explainTab === 'similar' && (
                  <div className="rounded-2xl bg-[#EEF5FF] border-2 border-[#8FB8FF] p-4 space-y-3">
                    <div className="text-xs sm:text-sm font-black text-[#1E4D99] inline-flex items-center gap-1.5">
                      <HandDrawnIcon name="sparkles" className="w-4 h-4" />
                      <span>相似題馬上確認理解{isBoss ? '（答對即可反擊魔王！）' : ''}</span>
                    </div>
                    <p className="text-sm sm:text-base font-black text-[#243B6E] leading-relaxed">{currentQ.explanation.similarQuestion.prompt}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                            className={`text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-black transition cursor-pointer ${similarChecked && isRight
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                              : picked && !isRight
                                ? 'bg-rose-100 border-rose-400 text-rose-900'
                                : 'bg-white border-[#BBD4FF] hover:border-[#3B82F6] text-[#243B6E]'
                              }`}
                          >
                            {opt.id}. {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {similarChecked && (
                      <div className="rounded-xl bg-white/90 border border-emerald-200 px-3 py-2 text-xs sm:text-sm font-black text-emerald-800">
                        {currentQ.explanation.similarQuestion.feedback}
                        {isBoss && similarChoice === currentQ.explanation.similarQuestion.correctOptionId && '・反擊成功！點擊下方按鈕立刻攻擊魔王！'}
                      </div>
                    )}
                  </div>
                )}

                {unfinishedMissionReminder}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {explainTab !== 'similar' ? (
                    <button
                      type="button"
                      onClick={() => { SoundService.playClick(); setExplainTab('similar'); }}
                      className="cream-pill px-4 py-2 rounded-full text-xs sm:text-sm font-black text-[#1E4D99] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <HandDrawnIcon name="sparkles" className="w-4 h-4" />
                      <span>{isBoss ? '前往相似題反擊魔王 →' : '做一題相似題確認 →'}</span>
                    </button>
                  ) : <span />}

                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    disabled={isBoss && !(similarChecked && similarChoice === currentQ.explanation.similarQuestion.correctOptionId)}
                    className="gold-cta px-6 py-2.5 rounded-full text-sm font-black text-[#4A2805] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {qIndex + 1 >= totalCount && isMissionLocked ? (
                      <>
                        <HandDrawnIcon name="map" className="w-4 h-4" />
                        <span>回到 3D 場景完成剩下任務</span>
                      </>
                    ) : qIndex + 1 >= totalCount
                      ? '查看關卡結算 →'
                      : '我明白了，繼續往前 →'}
                  </button>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
