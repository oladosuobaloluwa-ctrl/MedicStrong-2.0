import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  MedicalSchoolExamPaper,
  MedicalSchoolQuestion
} from '../data/medicalSchoolPastQuestions.ts';
import {
  getArchiveExamPapers,
  getBankStats,
  buildCustomPracticePaper
} from '../data/pastQuestionsBankGenerator.ts';
import {
  QuestionFormat,
  QuestionToughness,
  FORMAT_META,
  TOUGHNESS_META,
  QUESTION_XP_MATRIX,
  getQuestionXpReward,
  evaluateTextResponseMatch
} from '../data/pastQuestionsXp.ts';
import { apiUrl } from '../utils/api.ts';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import {
  GraduationCap,
  Building2,
  Clock,
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Flag,
  ChevronRight,
  ChevronLeft,
  Filter,
  ShieldAlert,
  Sparkles,
  Info,
  FileText,
  Mic,
  PenTool,
  Award,
  SlidersHorizontal,
  Layers,
  Timer
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  onBackToDashboard?: () => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenFocusMode?: () => void;
  initialSchoolId?: string;
}

interface SubmissionSummary {
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  totalXpEarned: number;
  baseXP: number;
  bonusXP: number;
  xpByFormat: Record<QuestionFormat, number>;
}

const PAPERS_PER_PAGE = 12;

export const MedicalSchoolsPastQuestionsView: React.FC<Props> = ({
  onOpenTopic,
  onOpenFocusMode,
  initialSchoolId
}) => {
  const { user, recordActivity, refreshUser, celebrateBadges, awardQuizProgressLocally } = useAuth();
  const { isRunning, mode: pomodoroMode, timeLeft: pomodoroLeft, startFocus25Session } =
    usePomodoro();

  // Lazily initialized 5,000+ question bank & organized papers (runs only when Past Questions opens)
  const bankStats = useMemo(() => getBankStats(), []);
  const allPapers = useMemo(() => getArchiveExamPapers(), []);

  // Archive Filters
  const [selectedSchool, setSelectedSchool] = useState<string>(initialSchoolId || 'all');
  const [selectedExamType, setSelectedExamType] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedFormatFilter, setSelectedFormatFilter] = useState<'all' | QuestionFormat>('all');
  const [selectedToughnessFilter, setSelectedToughnessFilter] = useState<'all' | QuestionToughness>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [archivePage, setArchivePage] = useState<number>(1);

  // Custom Practice Paper Builder State
  const [builderSubject, setBuilderSubject] = useState<
    'all' | 'subj-anatomy' | 'subj-physiology' | 'subj-biochemistry'
  >('subj-anatomy');
  const [builderFormat, setBuilderFormat] = useState<'all' | QuestionFormat>('objectives');
  const [builderToughness, setBuilderToughness] = useState<'all' | QuestionToughness>('hard');
  const [builderSchool, setBuilderSchool] = useState<string>('all');
  const [builderCount, setBuilderCount] = useState<number>(20);

  // Active Exam State
  const [activePaper, setActivePaper] = useState<MedicalSchoolExamPaper | null>(null);
  const [examMode, setExamMode] = useState<'simulated_exam' | 'study_mode'>('simulated_exam');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [textAnswers, setTextAnswers] = useState<{ [qId: string]: string }>({});
  const [selfVerifiedQuestions, setSelfVerifiedQuestions] = useState<{ [qId: string]: boolean }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<{ [qId: string]: boolean }>({});
  const [revealedExplanations, setRevealedExplanations] = useState<{ [qId: string]: boolean }>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(0);
  const [isExamCompleted, setIsExamCompleted] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [submissionSummary, setSubmissionSummary] = useState<SubmissionSummary | null>(null);

  // Filter exam papers
  const filteredPapers = useMemo(() => {
    return allPapers.filter(paper => {
      if (selectedSchool !== 'all' && paper.schoolId !== selectedSchool) return false;
      if (selectedExamType !== 'all' && paper.examType !== selectedExamType) return false;
      if (selectedSubject !== 'all' && paper.subjectId !== selectedSubject) return false;
      if (
        selectedFormatFilter !== 'all' &&
        paper.format !== 'mixed' &&
        (paper.format || 'objectives') !== selectedFormatFilter
      ) {
        return false;
      }
      if (
        selectedToughnessFilter !== 'all' &&
        paper.difficultyLevel !== 'mixed' &&
        (paper.difficultyLevel || 'hard') !== selectedToughnessFilter
      ) {
        return false;
      }
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchSchool =
          paper.schoolName.toLowerCase().includes(term) ||
          paper.schoolShortName.toLowerCase().includes(term);
        const matchPaper =
          paper.paperName.toLowerCase().includes(term) ||
          paper.collegeName.toLowerCase().includes(term);
        const matchDept = paper.department.toLowerCase().includes(term);
        if (!matchSchool && !matchPaper && !matchDept) return false;
      }
      return true;
    });
  }, [
    allPapers,
    selectedSchool,
    selectedExamType,
    selectedSubject,
    selectedFormatFilter,
    selectedToughnessFilter,
    searchTerm
  ]);

  useEffect(() => {
    setArchivePage(1);
  }, [
    selectedSchool,
    selectedExamType,
    selectedSubject,
    selectedFormatFilter,
    selectedToughnessFilter,
    searchTerm
  ]);

  const totalArchivePages = Math.max(1, Math.ceil(filteredPapers.length / PAPERS_PER_PAGE));
  const paginatedPapers = useMemo(() => {
    const start = (archivePage - 1) * PAPERS_PER_PAGE;
    return filteredPapers.slice(start, start + PAPERS_PER_PAGE);
  }, [filteredPapers, archivePage]);

  // Timer effect during active simulated exam
  useEffect(() => {
    if (!activePaper || isExamCompleted || examMode !== 'simulated_exam') return;

    if (timeLeftSeconds <= 0) {
      void handleFinishExam();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [activePaper, timeLeftSeconds, isExamCompleted, examMode]);

  const handleStartExam = (
    paper: MedicalSchoolExamPaper,
    mode: 'simulated_exam' | 'study_mode'
  ) => {
    setActivePaper(paper);
    setExamMode(mode);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setTextAnswers({});
    setSelfVerifiedQuestions({});
    setFlaggedQuestions({});
    setRevealedExplanations({});
    setSubmissionSummary(null);
    setTimeLeftSeconds(paper.durationMinutes * 60);
    setIsExamCompleted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchCustomPractice = (mode: 'study_mode' | 'simulated_exam') => {
    const customPaper = buildCustomPracticePaper({
      subjectId: builderSubject,
      format: builderFormat,
      toughness: builderToughness,
      schoolId: builderSchool,
      questionCount: builderCount
    });
    handleStartExam(customPaper, mode);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isExamCompleted && examMode === 'simulated_exam') return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleTextAnswerChange = (questionId: string, text: string) => {
    if (isExamCompleted && examMode === 'simulated_exam') return;
    setTextAnswers(prev => ({
      ...prev,
      [questionId]: text
    }));
  };

  const handleToggleSelfVerify = (questionId: string) => {
    if (isExamCompleted && examMode === 'simulated_exam') return;
    setSelfVerifiedQuestions(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const handleToggleReveal = (questionId: string) => {
    setRevealedExplanations(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const evaluatePaperLocally = (paper: MedicalSchoolExamPaper): SubmissionSummary => {
    let correctCount = 0;
    let baseXP = 0;
    const xpByFormat: Record<QuestionFormat, number> = {
      objectives: 0,
      viva: 0,
      theory: 0
    };

    for (const q of paper.questions) {
      const fmt: QuestionFormat = q.format || 'objectives';
      const tough: QuestionToughness = q.difficulty || 'hard';
      const maxXp = q.xpReward ?? getQuestionXpReward(fmt, tough);

      if (fmt === 'objectives') {
        const chosen = selectedAnswers[q.id];
        if (chosen !== undefined && chosen === q.correctAnswerIndex) {
          correctCount++;
          baseXP += maxXp;
          xpByFormat.objectives += maxXp;
        }
      } else if (fmt === 'viva') {
        const typed = textAnswers[q.id] || '';
        const textRes = evaluateTextResponseMatch(typed, q.acceptedKeywords || [], 'viva');
        const mcqOk = selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] === q.correctAnswerIndex;
        const verified = !!selfVerifiedQuestions[q.id];

        if (textRes.passed) {
          correctCount++;
          const earned = Math.round(maxXp * textRes.xpMultiplier);
          baseXP += earned;
          xpByFormat.viva += earned;
        } else if (mcqOk || verified) {
          correctCount++;
          baseXP += maxXp;
          xpByFormat.viva += maxXp;
        }
      } else {
        const typed = textAnswers[q.id] || '';
        const textRes = evaluateTextResponseMatch(typed, q.acceptedKeywords || [], 'theory');
        const verified = !!selfVerifiedQuestions[q.id];

        if (textRes.passed) {
          correctCount++;
          const earned = Math.round(maxXp * textRes.xpMultiplier);
          baseXP += earned;
          xpByFormat.theory += earned;
        } else if (verified) {
          correctCount++;
          const earned = Math.round(maxXp * 0.85);
          baseXP += earned;
          xpByFormat.theory += earned;
        }
      }
    }

    const totalQuestions = paper.questions.length;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const bonusXP = accuracy === 100 && totalQuestions >= 3 ? 50 : 0;
    return {
      correctCount,
      totalQuestions,
      accuracy,
      totalXpEarned: baseXP + bonusXP,
      baseXP,
      bonusXP,
      xpByFormat
    };
  };

  const isQuestionAnswered = (q: MedicalSchoolQuestion): boolean => {
    const fmt = q.format || 'objectives';
    if (fmt === 'objectives') {
      return selectedAnswers[q.id] !== undefined;
    }
    return (
      (textAnswers[q.id] || '').trim().length > 0 ||
      !!selfVerifiedQuestions[q.id] ||
      selectedAnswers[q.id] !== undefined
    );
  };

  const isQuestionEvaluatedCorrect = (q: MedicalSchoolQuestion): boolean => {
    const fmt = q.format || 'objectives';
    if (fmt === 'objectives') {
      return selectedAnswers[q.id] === q.correctAnswerIndex;
    }
    const textRes = evaluateTextResponseMatch(
      textAnswers[q.id] || '',
      q.acceptedKeywords || [],
      fmt
    );
    return (
      textRes.passed ||
      !!selfVerifiedQuestions[q.id] ||
      (fmt === 'viva' && selectedAnswers[q.id] === q.correctAnswerIndex)
    );
  };

  const handleFinishExam = async () => {
    if (!activePaper || isExamCompleted) return;
    setIsExamCompleted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const localSummary = evaluatePaperLocally(activePaper);
    setSubmissionSummary(localSummary);

    let syncedWithServer = false;

    try {
        const answersPayload = activePaper.questions.map(q => {
          const fmt: QuestionFormat = q.format || 'objectives';
          return {
            questionId: q.id,
            format: fmt,
            difficulty: q.difficulty,
            selectedOption: selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1,
            textAnswer: textAnswers[q.id] || '',
            selfVerified: !!selfVerifiedQuestions[q.id],
            acceptedKeywords: q.acceptedKeywords || [],
            correctAnswerIndex: q.correctAnswerIndex,
            options: q.options,
            type: fmt === 'theory' ? 'essay' : fmt === 'viva' ? 'short_answer' : 'mcq'
          };
        });

        const res = await fetch(apiUrl('/api/quiz/submit'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            subjectId: activePaper.subjectId || 'subj-anatomy',
            topicId: activePaper.id,
            difficulty:
              activePaper.difficultyLevel && activePaper.difficultyLevel !== 'mixed'
                ? activePaper.difficultyLevel
                : 'hard',
            answers: answersPayload
          })
        });

        let finalTotalQ = localSummary.totalQuestions;
        let finalCorrect = localSummary.correctCount;
        let finalAccuracy = localSummary.accuracy;
        let finalXp = localSummary.totalXpEarned;

        const isJson = (res.headers.get('content-type') || '').includes('application/json');
        if (res.ok && isJson) {
          const data = await res.json();
          if (data?.user) {
            syncedWithServer = true;
            finalCorrect = data.correctCount ?? localSummary.correctCount;
            finalTotalQ = data.totalQuestions ?? localSummary.totalQuestions;
            finalAccuracy = data.accuracy ?? localSummary.accuracy;
            finalXp = data.totalXpEarned ?? localSummary.totalXpEarned;

            setSubmissionSummary({
              correctCount: finalCorrect,
              totalQuestions: finalTotalQ,
              accuracy: finalAccuracy,
              totalXpEarned: finalXp,
              baseXP: data.baseXP ?? localSummary.baseXP,
              bonusXP: data.bonusXP ?? localSummary.bonusXP,
              xpByFormat: data.xpByFormat || localSummary.xpByFormat
            });
            if (data.newlyUnlockedBadges && data.newlyUnlockedBadges.length > 0) {
              celebrateBadges(data.newlyUnlockedBadges);
            }
          }
        }

        awardQuizProgressLocally({
          totalQuestions: finalTotalQ,
          correctCount: finalCorrect,
          xpEarned: finalXp,
          passed: finalAccuracy >= activePaper.passMarkPercentage
        });
      } catch (err) {
        console.warn('Server exam submit fallback to local XP:', err);
        awardQuizProgressLocally({
          totalQuestions: localSummary.totalQuestions,
          correctCount: localSummary.correctCount,
          xpEarned: localSummary.totalXpEarned,
          passed: localSummary.accuracy >= activePaper.passMarkPercentage
        });
      }

    if (localSummary.accuracy >= activePaper.passMarkPercentage) {
      try {
        confetti({
          particleCount: localSummary.accuracy >= activePaper.distinctionPercentage ? 120 : 60,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // non-fatal
      }
    }

    void recordActivity('quiz_completed', {
      paperId: activePaper.id,
      paperName: activePaper.paperName,
      school: activePaper.schoolName,
      score: localSummary.accuracy,
      xpEarned: localSummary.totalXpEarned
    });
  };

  const handleExitExam = () => {
    setActivePaper(null);
    setIsExamCompleted(false);
    setShowExitConfirm(false);
    setSubmissionSummary(null);
  };

  const schoolsList = useMemo(
    () => [
      { id: 'all', short: 'All Schools', count: allPapers.length },
      { id: 'lasu', short: 'LASU / LASUCOM', count: allPapers.filter(p => p.schoolId === 'lasu').length },
      { id: 'ui', short: 'UI (UCH)', count: allPapers.filter(p => p.schoolId === 'ui').length },
      { id: 'oau', short: 'OAU Ife', count: allPapers.filter(p => p.schoolId === 'oau').length },
      { id: 'unilag', short: 'UNILAG (CMUL)', count: allPapers.filter(p => p.schoolId === 'unilag').length },
      { id: 'abu', short: 'ABU Zaria', count: allPapers.filter(p => p.schoolId === 'abu').length },
      { id: 'unn', short: 'UNN (UNTH)', count: allPapers.filter(p => p.schoolId === 'unn').length },
      { id: 'uniben', short: 'UNIBEN (UBTH)', count: allPapers.filter(p => p.schoolId === 'uniben').length },
      { id: 'unilorin', short: 'UNILORIN', count: allPapers.filter(p => p.schoolId === 'unilorin').length },
      { id: 'unical', short: 'UNICAL', count: allPapers.filter(p => p.schoolId === 'unical').length },
      { id: 'unizik', short: 'UNIZIK (NAU)', count: allPapers.filter(p => p.schoolId === 'unizik').length },
      { id: 'babcock', short: 'Babcock', count: allPapers.filter(p => p.schoolId === 'babcock').length },
      { id: 'mdcn', short: 'MDCN Council', count: allPapers.filter(p => p.schoolId === 'mdcn').length }
    ],
    [allPapers]
  );

  const formatTimer = (secs: number) => {
    const mins = Math.floor(Math.max(0, secs) / 60);
    const remainder = Math.max(0, secs) % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  // --------------------------------------------------------------------------
  // ACTIVE EXAM RUNNER VIEW (Supports Objectives, Viva Voce & Theory)
  // --------------------------------------------------------------------------
  if (activePaper) {
    const currentQ: MedicalSchoolQuestion = activePaper.questions[currentQuestionIdx];
    const totalQuestions = activePaper.questions.length;
    const answeredCount = activePaper.questions.filter(q => isQuestionAnswered(q)).length;
    const isFlagged = flaggedQuestions[currentQ.id] || false;
    const isRevealed =
      revealedExplanations[currentQ.id] || false || isExamCompleted || examMode === 'study_mode';
    const currentFmt: QuestionFormat = currentQ.format || 'objectives';
    const currentXpWorth = currentQ.xpReward ?? getQuestionXpReward(currentFmt, currentQ.difficulty);
    const currentText = textAnswers[currentQ.id] || '';
    const currentTextMatch = evaluateTextResponseMatch(
      currentText,
      currentQ.acceptedKeywords || [],
      currentFmt
    );

    // Windowed question pagination strip so 50–100 item exams stay ultra-responsive
    const windowSize = 20;
    const windowStart = Math.floor(currentQuestionIdx / windowSize) * windowSize;
    const visibleQuestionsSlice = activePaper.questions.slice(windowStart, windowStart + windowSize);

    const effectiveSummary = submissionSummary || (isExamCompleted ? evaluatePaperLocally(activePaper) : null);
    const scorePct = effectiveSummary ? effectiveSummary.accuracy : 0;
    const correctCount = effectiveSummary ? effectiveSummary.correctCount : 0;
    const hasPassed = scorePct >= activePaper.passMarkPercentage;
    const hasDistinction = scorePct >= activePaper.distinctionPercentage;

    return (
      <div className="max-w-4xl mx-auto pb-24 animate-fadeIn space-y-5">
        {/* Exam Navigation Header */}
        <div className="relative md:sticky md:top-16 z-30 bg-[#0F172A] dark:bg-[#16281F] text-white rounded-2xl shadow-lg border border-[#1D4ED8]/50 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] border border-[#3B82F6]/40 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-[#DBEAFE]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider bg-[#1D4ED8] text-[#DBEAFE] px-2 py-0.5 rounded">
                  {activePaper.schoolShortName}
                </span>
                <span className="text-xs text-[#C7D7CD] truncate">{activePaper.session}</span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {activePaper.paperName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-between sm:justify-end flex-wrap">
            {examMode === 'simulated_exam' && !isExamCompleted && (
              <div className="flex items-center gap-2 px-3 min-h-[42px] rounded-xl bg-[#12241B] border border-[#1D4ED8]/60 font-mono text-sm font-bold text-[#FCD34D] tabular-nums">
                <Clock className="w-4 h-4 text-[#FCD34D]" />
                <span>{formatTimer(timeLeftSeconds)}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              {!isExamCompleted && (
                <button
                  type="button"
                  onClick={() => startFocus25Session(activePaper.schoolShortName + ' · ' + activePaper.paperName)}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isRunning && pomodoroMode === 'focus'
                      ? 'bg-[#1D4ED8] border-[#60A5FA] text-white'
                      : 'bg-white/10 border-white/20 text-[#DBEAFE] hover:bg-white/20'
                  }`}
                  title="Start 25-minute Focus session while answering this paper"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span className="font-mono tabular-nums">
                    {isRunning && pomodoroMode === 'focus' ? formatTimer(pomodoroLeft) : '25m Focus'}
                  </span>
                </button>
              )}
              {!isExamCompleted ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(currentQ.id)}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isFlagged
                        ? 'bg-[#B45309] border-[#F59E0B] text-white'
                        : 'bg-white/10 border-white/20 text-[#CBD5E1] hover:bg-white/20'
                    }`}
                    title="Flag this question for review"
                  >
                    <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                    <span className="hidden sm:inline">Flag</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowExitConfirm(true)}
                    className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#CBD5E1] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Exit
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleFinishExam()}
                    className="min-h-[42px] px-4 rounded-xl bg-[#FAF3E3] hover:bg-white text-[#0F172A] text-xs font-black transition-colors cursor-pointer active:scale-95"
                  >
                    Submit ({answeredCount}/{totalQuestions})
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleExitExam}
                  className="min-h-[42px] px-4 rounded-xl bg-[#FAF3E3] hover:bg-white text-[#0F172A] text-xs font-black transition-colors cursor-pointer"
                >
                  Return to Papers Archive
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Compact Windowed Question Pagination Strip */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-3.5 sm:p-4 border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {windowStart > 0 && (
              <button
                type="button"
                onClick={() => setCurrentQuestionIdx(Math.max(0, windowStart - 1))}
                className="min-w-[34px] min-h-[38px] px-2 rounded-lg text-xs font-bold bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
                title="Previous block"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {visibleQuestionsSlice.map((q, sliceIdx) => {
              const idx = windowStart + sliceIdx;
              const answered = isQuestionAnswered(q);
              const isCorrect = isExamCompleted && isQuestionEvaluatedCorrect(q);
              const isWrong = isExamCompleted && answered && !isCorrect;
              const flagged = flaggedQuestions[q.id];
              const isCurrent = idx === currentQuestionIdx;

              let btnStyle =
                'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#334155]';
              if (isCurrent) {
                btnStyle =
                  'ring-2 ring-[#1D4ED8] bg-[#0F172A] text-white border-transparent';
              } else if (isExamCompleted) {
                if (isCorrect)
                  btnStyle =
                    'bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#0F172A] dark:text-[#60A5FA] border-[#1D4ED8] font-bold';
                else if (isWrong)
                  btnStyle =
                    'bg-[#FDF2EE] dark:bg-[#3A221A] text-[#8C4A27] dark:text-[#FDBA74] border-[#C26D3D] font-bold';
              } else if (answered) {
                btnStyle =
                  'bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#1D4ED8] dark:text-[#60A5FA] border-[#3B82F6] font-bold';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentQuestionIdx(idx)}
                  className={`relative min-w-[36px] min-h-[38px] rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${btnStyle}`}
                >
                  <span>{idx + 1}</span>
                  {flagged && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#B45309] rounded-full border border-white" />
                  )}
                </button>
              );
            })}

            {windowStart + windowSize < totalQuestions && (
              <button
                type="button"
                onClick={() => setCurrentQuestionIdx(windowStart + windowSize)}
                className="min-w-[34px] min-h-[38px] px-2 rounded-lg text-xs font-bold bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
                title="Next block"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium shrink-0 pl-2 border-l border-[#E2E8F0] dark:border-[#334155] hidden sm:block tabular-nums">
            Q <strong>{currentQuestionIdx + 1}</strong> / <strong>{totalQuestions}</strong>
          </div>
        </div>

        {/* OFFICIAL EXAM RESULTS SLIP WITH FORMAT-BASED XP BREAKDOWN */}
        {isExamCompleted && effectiveSummary && (
          <div className="bg-[#0F172A] text-white rounded-3xl p-5 sm:p-8 border border-[#1D4ED8]/50 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#1D4ED8] text-[#DBEAFE]">
                    Examination Board Result Slip
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {activePaper.collegeName}
                </h2>
                <p className="text-xs text-[#C7D7CD] mt-0.5">
                  {activePaper.paperName} · {activePaper.session}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2.5 rounded-2xl text-center border border-[#F59E0B]/60 bg-[#B45309]/25 font-black tabular-nums">
                  <div className="text-2xl text-[#FDE68A]">+{effectiveSummary.totalXpEarned}</div>
                  <div className="text-[10px] tracking-wider uppercase font-bold text-[#FCD34D]">
                    Total XP Earned
                  </div>
                </div>

                <div
                  className={`px-4 py-2.5 rounded-2xl text-center border font-black tabular-nums ${
                    hasDistinction
                      ? 'bg-[#B45309]/30 border-[#F59E0B] text-[#FDE68A]'
                      : hasPassed
                      ? 'bg-[#1D4ED8]/40 border-[#3B82F6] text-[#DBEAFE]'
                      : 'bg-[#8C4A27]/40 border-[#E07A5F] text-[#FED7AA]'
                  }`}
                >
                  <div className="text-2xl">{scorePct}%</div>
                  <div className="text-[10px] tracking-wider uppercase font-bold">
                    {hasDistinction ? 'DISTINCTION' : hasPassed ? 'PASS' : 'RESIT / VIVA'}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Verified Score
                </span>
                <span className="text-xs font-bold text-[#60A5FA] tabular-nums">
                  {correctCount} / {totalQuestions}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Objectives XP
                </span>
                <span className="text-xs font-bold text-white tabular-nums">
                  +{effectiveSummary.xpByFormat.objectives} XP
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#FCD34D] block">
                  Viva Voce XP
                </span>
                <span className="text-xs font-bold text-[#FDE68A] tabular-nums">
                  +{effectiveSummary.xpByFormat.viva} XP
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">
                  Theory Essay XP
                </span>
                <span className="text-xs font-bold text-emerald-200 tabular-nums">
                  +{effectiveSummary.xpByFormat.theory} XP
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10 col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Bonus XP
                </span>
                <span className="text-xs font-bold text-[#E8E5DC] tabular-nums">
                  +{effectiveSummary.bonusXP} XP
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-black/20 border border-white/15 text-xs leading-relaxed space-y-1">
              <span className="font-black flex items-center gap-1.5 text-[#93C5FD]">
                <Info className="w-4 h-4" />
                <span>Departmental Chief Examiner&apos;s Assessment:</span>
              </span>
              <p className="text-[#E8E5DC] text-xs">{activePaper.examinerNotes}</p>
            </div>
          </div>
        )}

        {/* ACTIVE QUESTION CARD */}
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] shadow-sm space-y-5">
          {/* Question Metadata Ribbon: Number, Format, Subspecialty, Toughness & XP Reward */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFF6FF] dark:border-[#334155] pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-black text-[#0F172A] dark:text-[#F1F5F9] bg-[#EFF6FF] dark:bg-[#1E293B] px-2.5 py-1 rounded-lg">
                Question {currentQuestionIdx + 1}
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${FORMAT_META[currentFmt].badgeColor}`}
              >
                {currentFmt === 'viva' ? (
                  <Mic className="w-3 h-3" />
                ) : currentFmt === 'theory' ? (
                  <PenTool className="w-3 h-3" />
                ) : (
                  <CheckCircle2 className="w-3 h-3" />
                )}
                <span>{FORMAT_META[currentFmt].shortLabel}</span>
              </span>
              <span className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1E3A2C] px-2.5 py-1 rounded-lg border border-[#BFDBFE] dark:border-[#334155]">
                {currentQ.subspecialty}
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                  currentQ.difficulty === 'expert'
                    ? 'bg-[#FDF2EE] dark:bg-[#3A221A] text-[#8C4A27] dark:text-[#FDBA74]'
                    : currentQ.difficulty === 'hard'
                    ? 'bg-[#FEF3C7] dark:bg-[#3B2A12] text-[#92400E] dark:text-[#FCD34D]'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                {TOUGHNESS_META[currentQ.difficulty]?.shortLabel || currentQ.difficulty}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] dark:bg-[#3B2A12] text-[#92400E] dark:text-[#FCD34D] border border-[#F59E0B]/40 text-xs font-black flex items-center gap-1 tabular-nums">
                <Award className="w-3.5 h-3.5" />
                <span>+{currentXpWorth} XP</span>
              </span>
              <span className="text-xs text-[#475569] dark:text-[#94A3B8] hidden sm:inline">
                <strong>{activePaper.schoolShortName}</strong>
              </span>
            </div>
          </div>

          {currentQ.clinicalVignette && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#D8D0C1] dark:border-[#334155] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA] font-mono block">
                {currentFmt === 'viva'
                  ? 'Viva Voce Station / Spotter Context:'
                  : 'Clinical Vignette / Presentation:'}
              </span>
              <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E8E5DC] leading-relaxed font-serif">
                {currentQ.clinicalVignette}
              </p>
            </div>
          )}

          <div className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
            {currentQ.questionStem}
          </div>

          {/* FORMAT 1: OBJECTIVES (SBA / MCQ) */}
          {currentFmt === 'objectives' && (
            <div className="space-y-2.5 pt-1">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedAnswers[currentQ.id] === optIdx;
                const isCorrectOption = optIdx === currentQ.correctAnswerIndex;
                const showCorrectness = isRevealed || isExamCompleted;

                let optionClass =
                  'bg-white dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9]';

                if (showCorrectness) {
                  if (isCorrectOption) {
                    optionClass =
                      'bg-[#EFF6FF] dark:bg-[#1E3A2C] border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] ring-2 ring-[#1D4ED8]/20';
                  } else if (isSelected) {
                    optionClass =
                      'bg-[#FDF2EE] dark:bg-[#3A221A] border-[#C26D3D] text-[#8C4A27] dark:text-[#FED7AA] ring-2 ring-[#C26D3D]/20';
                  } else {
                    optionClass =
                      'bg-[#F8FAFC] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#9AA89D] opacity-75';
                  }
                } else if (isSelected) {
                  optionClass =
                    'bg-[#EFF6FF] dark:bg-[#1E3A2C] border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] ring-2 ring-[#1D4ED8]/25 font-bold';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, optIdx)}
                    className={`w-full min-h-[48px] text-left p-3.5 sm:p-4 rounded-2xl border transition-colors flex items-start gap-3 cursor-pointer ${optionClass}`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${
                        showCorrectness && isCorrectOption
                          ? 'bg-[#1D4ED8] text-white'
                          : showCorrectness && isSelected
                          ? 'bg-[#8C4A27] text-white'
                          : isSelected
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {showCorrectness && isCorrectOption ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : showCorrectness && isSelected ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        String.fromCharCode(65 + optIdx)
                      )}
                    </div>

                    <div className="flex-1 text-xs sm:text-sm leading-relaxed">
                      <span>{opt}</span>

                      {showCorrectness && currentQ.distractorBreakdown[optIdx] && (
                        <div
                          className={`mt-2 p-2.5 rounded-xl text-xs leading-relaxed font-sans ${
                            isCorrectOption
                              ? 'bg-[#DBEAFE]/70 dark:bg-[#14261C] text-[#0F172A] dark:text-[#DBEAFE] border border-[#93C5FD]/60 dark:border-[#1D4ED8]'
                              : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5CE] border border-[#E2E8F0] dark:border-[#334155]'
                          }`}
                        >
                          <span className="font-black block mb-0.5">
                            {isCorrectOption
                              ? '✓ Correct Choice Analysis:'
                              : `✗ Why option ${String.fromCharCode(65 + optIdx)} is incorrect:`}
                          </span>
                          {currentQ.distractorBreakdown[optIdx]}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* FORMAT 2 & 3: VIVA VOCE ORAL DEFENSE OR THEORY WRITTEN ESSAY */}
          {(currentFmt === 'viva' || currentFmt === 'theory') && (
            <div className="space-y-4 pt-1">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-black uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                    {currentFmt === 'viva' ? (
                      <>
                        <Mic className="w-4 h-4 text-[#B45309]" />
                        <span>Candidate Oral Viva Defense (Type key points or spotter defense):</span>
                      </>
                    ) : (
                      <>
                        <PenTool className="w-4 h-4 text-[#1D4ED8]" />
                        <span>MBBS Theory Answer Booklet (Structured Outline / Essay):</span>
                      </>
                    )}
                  </label>
                  <span className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]">
                    {currentText.trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>

                <textarea
                  rows={currentFmt === 'theory' ? 6 : 4}
                  value={currentText}
                  onChange={e => handleTextAnswerChange(currentQ.id, e.target.value)}
                  disabled={isExamCompleted && examMode === 'simulated_exam'}
                  placeholder={
                    currentFmt === 'viva'
                      ? 'State the exact structure, relations, innervation/vascular supply, or physiological/biochemical mechanism you would defend aloud to the examiner...'
                      : 'Write structured essay points covering definition, site/attachments or pathway, regulators/relations, and clinical correlations...'
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#394A40] bg-white dark:bg-[#0F172A] text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9] p-3.5 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-[#475569] dark:text-[#94A3B8]">
                    {currentTextMatch.passed ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          Examiner keywords detected ({currentTextMatch.matchedCount}/
                          {currentTextMatch.requiredCount} required) —{' '}
                          {currentTextMatch.xpMultiplier >= 1 ? 'Full' : 'Partial'} +{Math.round(currentXpWorth * currentTextMatch.xpMultiplier)} XP ready
                        </span>
                      </span>
                    ) : (
                      <span>
                        Include key anatomical/clinical terms (or verify after oral recall) to earn up to +{currentXpWorth} XP.
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleSelfVerify(currentQ.id)}
                    disabled={isExamCompleted && examMode === 'simulated_exam'}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      selfVerifiedQuestions[currentQ.id]
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155] hover:border-[#1D4ED8]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {selfVerifiedQuestions[currentQ.id]
                        ? currentFmt === 'viva'
                          ? 'Oral Station Verified'
                          : 'Essay Points Verified'
                        : currentFmt === 'viva'
                        ? 'Mark Oral Defense Cleared'
                        : 'Mark Essay Outline Complete'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Optional Viva Quick-Check Multiple Choice Confirmation */}
              {currentFmt === 'viva' && currentQ.options && currentQ.options.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
                    Quick Oral Station Self-Check (Optional Rapid Confirmation):
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {currentQ.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[currentQ.id] === optIdx;
                      const isCorrectOption = optIdx === currentQ.correctAnswerIndex;
                      const showCorrectness = isRevealed || isExamCompleted;

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(currentQ.id, optIdx)}
                          className={`w-full text-left p-3 rounded-xl border text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                            showCorrectness && isCorrectOption
                              ? 'bg-[#EFF6FF] dark:bg-[#1E3A2C] border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] font-bold'
                              : showCorrectness && isSelected
                              ? 'bg-[#FDF2EE] dark:bg-[#3A221A] border-[#C26D3D] text-[#8C4A27] dark:text-[#FED7AA]'
                              : isSelected
                              ? 'bg-[#EFF6FF] dark:bg-[#1E3A2C] border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] font-bold'
                              : 'bg-white dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] hover:border-[#1D4ED8]'
                          }`}
                        >
                          <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                          <span>{opt.replace(/^[A-E]\.\s*/, '')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {examMode === 'study_mode' && !isRevealed && (
            <button
              type="button"
              onClick={() => handleToggleReveal(currentQ.id)}
              className="w-full min-h-[46px] py-3 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A2C] hover:bg-[#D8ECE1] dark:hover:bg-[#254A38] border border-[#BFDBFE] dark:border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>
                {currentFmt === 'theory'
                  ? 'Reveal Marking Scheme & Full Model Essay'
                  : currentFmt === 'viva'
                  ? 'Reveal Expected Oral Answer & Examiner Follow-Up'
                  : "Reveal Departmental Examiners' Analysis & Reference"}
              </span>
            </button>
          )}

          {isRevealed && (
            <div className="mt-5 pt-5 border-t border-[#E2E8F0] dark:border-[#334155] space-y-4 animate-fadeIn">
              <div className="p-5 rounded-3xl bg-[#0F172A] text-white space-y-4 border border-[#1D4ED8]/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-black text-[#93C5FD] uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {currentFmt === 'theory'
                        ? 'Departmental Marking Scheme & Model Essay'
                        : currentFmt === 'viva'
                        ? 'Expected Oral Defense & Examiner Station Guide'
                        : 'Departmental Comprehensive Rationale'}
                    </span>
                  </h4>
                  {currentFmt === 'objectives' && (
                    <span className="text-[10px] text-[#CBD5E1] font-mono">
                      Correct: Option {String.fromCharCode(65 + currentQ.correctAnswerIndex)}
                    </span>
                  )}
                </div>

                {currentQ.markingScheme && currentQ.markingScheme.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-1.5">
                    <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                      Official Marking Scheme Allocation:
                    </span>
                    <ul className="space-y-1">
                      {currentQ.markingScheme.map((item, idx) => (
                        <li key={idx} className="text-xs text-[#E8E5DC] flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-[#E8E5DC] leading-relaxed whitespace-pre-line">
                  {currentQ.modelAnswer || currentQ.detailedAnalysis}
                </p>

                {currentQ.vivaFollowUp && (
                  <div className="p-3 rounded-2xl bg-[#1D4ED8]/25 border border-[#3B82F6]/40 text-xs text-[#DBEAFE] space-y-1">
                    <span className="font-black text-[#93C5FD] block">
                      External Examiner Follow-Up Question:
                    </span>
                    <p>{currentQ.vivaFollowUp}</p>
                  </div>
                )}

                {currentQ.examinerCommentary && (
                  <div className="p-3.5 rounded-2xl bg-[#B45309]/25 border border-[#F59E0B]/40 text-[#FEF3C7] text-xs leading-relaxed space-y-1">
                    <span className="font-black text-[#FCD34D] flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{activePaper.schoolShortName} Examiner&apos;s Clinical Pearl:</span>
                    </span>
                    <p>{currentQ.examinerCommentary}</p>
                  </div>
                )}

                {currentQ.highYieldPoints && currentQ.highYieldPoints.length > 0 && !currentQ.markingScheme && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-[#93C5FD] uppercase tracking-wider block">
                      High-Yield Board Takeaways:
                    </span>
                    <ul className="space-y-1">
                      {currentQ.highYieldPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="text-xs text-[#DBEAFE] flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#CBD5E1]">
                  <span className="italic truncate">
                    Prescribed Text: <strong>{currentQ.standardReference}</strong>
                  </span>
                  {onOpenTopic && (
                    <button
                      type="button"
                      onClick={() => onOpenTopic(currentQ.topicId)}
                      className="min-h-[36px] text-[#93C5FD] hover:text-white font-bold shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Study Full Topic</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Question Controls */}
          <div className="flex items-center justify-between gap-2 pt-4 border-t border-[#EFF6FF] dark:border-[#334155]">
            <button
              type="button"
              onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
              disabled={currentQuestionIdx === 0}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#394A40] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Previous
            </button>

            {currentQuestionIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentQuestionIdx(prev => Math.min(totalQuestions - 1, prev + 1))
                }
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Next Question</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              !isExamCompleted && (
                <button
                  type="button"
                  onClick={() => void handleFinishExam()}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-black transition-colors cursor-pointer active:scale-95"
                >
                  Complete &amp; Submit Paper
                </button>
              )
            )}
          </div>
        </div>

        {/* Exit Confirmation Modal */}
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl p-6 max-w-sm w-full space-y-4 border border-[#E2E8F0] dark:border-[#334155] shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-[#FDF2EE] dark:bg-[#3A221A] text-[#8C4A27] dark:text-[#FDBA74] flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0F172A] dark:text-[#F1F5F9] text-base">
                  Exit Active Examination?
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                  Your current progress will be lost. Are you sure you want to return to the papers archive?
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="w-full min-h-[44px] py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#394A40] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] cursor-pointer"
                >
                  Stay in Exam
                </button>
                <button
                  type="button"
                  onClick={handleExitExam}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#8C4A27] hover:bg-[#723B1E] text-white text-xs font-bold cursor-pointer"
                >
                  Exit Exam
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // ARCHIVE & CUSTOM QUESTION BANK BUILDER HUB VIEW
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-6 pb-20 animate-fadeIn max-w-7xl mx-auto">
      {/* Hero Banner with 5,000+ Question Bank Telemetry */}
      <div className="bg-[#0F172A] dark:bg-[#192820] text-white rounded-3xl p-5 sm:p-8 border border-[#1D4ED8]/50 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider bg-[#1D4ED8] text-[#DBEAFE] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>Medical Schools Past Questions Bank</span>
              </span>
              <span className="text-xs text-[#93C5FD] font-mono">
                Objectives • Viva Voce • Theory Essays
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
              5,000+ Anatomy, Physiology &amp; Biochemistry Past Questions
            </h1>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              Train with <strong>2,000 Anatomy</strong>, <strong>1,500 Physiology</strong>, and{' '}
              <strong>1,500 Biochemistry</strong> MBBS questions across{' '}
              <strong>Objectives</strong>, <strong>Viva Voce</strong>, and <strong>Theory</strong>{' '}
              formats. Choose your toughness level — XP rewards scale automatically by format and difficulty.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 w-full lg:w-auto">
            <div className="px-3.5 py-2.5 rounded-2xl bg-black/30 border border-white/15 text-center">
              <span className="text-[10px] text-[#93C5FD] font-mono uppercase block font-bold">
                Anatomy
              </span>
              <span className="text-lg sm:text-xl font-black text-white tabular-nums">
                {bankStats.anatomy.total.toLocaleString()}
              </span>
              <span className="text-[10px] text-[#CBD5E1] block">Obj / Viva / Essay</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-black/30 border border-white/15 text-center">
              <span className="text-[10px] text-[#93C5FD] font-mono uppercase block font-bold">
                Physiology
              </span>
              <span className="text-lg sm:text-xl font-black text-white tabular-nums">
                {bankStats.physiology.total.toLocaleString()}
              </span>
              <span className="text-[10px] text-[#CBD5E1] block">Obj / Viva / Essay</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-black/30 border border-white/15 text-center">
              <span className="text-[10px] text-[#93C5FD] font-mono uppercase block font-bold">
                Biochem
              </span>
              <span className="text-lg sm:text-xl font-black text-white tabular-nums">
                {bankStats.biochemistry.total.toLocaleString()}
              </span>
              <span className="text-[10px] text-[#CBD5E1] block">Obj / Viva / Essay</span>
            </div>
          </div>
        </div>

        {/* Medical Schools Strip + 25m Focus Quick Bar */}
        <div className="pt-4 border-t border-white/15 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#93C5FD] uppercase tracking-wider block">
              Select University / College of Medicine (Named Past Questions):
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  startFocus25Session('MBBS Past Questions');
                  if (onOpenFocusMode) onOpenFocusMode();
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] border border-[#60A5FA]/50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Start 25m Focus Session</span>
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {schoolsList.map(sch => {
              const isSelected = selectedSchool === sch.id;
              return (
                <button
                  key={sch.id}
                  type="button"
                  onClick={() => setSelectedSchool(sch.id)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-[#FAF3E3] text-[#0F172A] border-white font-black'
                      : 'bg-white/10 border-white/15 text-[#E8E5DC] hover:bg-white/20'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{sch.short}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      isSelected ? 'bg-[#0F172A] text-[#FAF3E3]' : 'bg-black/25 text-[#93C5FD]'
                    }`}
                  >
                    {sch.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CUSTOM EXAM & FORMAT BUILDER */}
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-6 border border-[#1D4ED8]/30 dark:border-[#334155] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFF6FF] dark:border-[#334155] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0F172A] dark:text-[#F1F5F9]">
                Custom Past Question Builder
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Pick Subject, Question Format (Objectives, Viva, Theory), Toughness &amp; School
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Objectives: {QUESTION_XP_MATRIX.objectives.moderate}–{QUESTION_XP_MATRIX.objectives.expert} XP
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Viva: {QUESTION_XP_MATRIX.viva.moderate}–{QUESTION_XP_MATRIX.viva.expert} XP
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Theory: {QUESTION_XP_MATRIX.theory.moderate}–{QUESTION_XP_MATRIX.theory.expert} XP
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Subject Pick */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
              1. Subject Bank
            </label>
            <select
              value={builderSubject}
              onChange={e =>
                setBuilderSubject(
                  e.target.value as 'all' | 'subj-anatomy' | 'subj-physiology' | 'subj-biochemistry'
                )
              }
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] px-3"
            >
              <option value="subj-anatomy">Gross Anatomy (2,000 Qs)</option>
              <option value="subj-physiology">Physiology (1,500 Qs)</option>
              <option value="subj-biochemistry">Biochemistry (1,500 Qs)</option>
              <option value="all">All Three Combined (5,000 Qs)</option>
            </select>
          </div>

          {/* Question Format Pick */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
              2. Question Format (XP Tier)
            </label>
            <select
              value={builderFormat}
              onChange={e => setBuilderFormat(e.target.value as 'all' | QuestionFormat)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] px-3"
            >
              <option value="objectives">Objectives / SBA (10–22 XP)</option>
              <option value="viva">Viva Voce / Oral (18–36 XP)</option>
              <option value="theory">Theory / Essay (28–55 XP)</option>
              <option value="all">Mixed Formats (All Types)</option>
            </select>
          </div>

          {/* Toughness Pick */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
              3. Toughness / Exam Level
            </label>
            <select
              value={builderToughness}
              onChange={e => setBuilderToughness(e.target.value as 'all' | QuestionToughness)}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] px-3"
            >
              <option value="moderate">Foundation (Core MBBS)</option>
              <option value="hard">Standard (2nd/3rd MBBS)</option>
              <option value="expert">Distinction (Honours / Traps)</option>
              <option value="all">Mixed Toughness</option>
            </select>
          </div>

          {/* School & Count Pick */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
                4. College
              </label>
              <select
                value={builderSchool}
                onChange={e => setBuilderSchool(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] px-2.5"
              >
                <option value="all">All Schools</option>
                <option value="lasu">LASUCOM</option>
                <option value="ui">UI (UCH)</option>
                <option value="oau">OAU Ife</option>
                <option value="unilag">UNILAG</option>
                <option value="abu">ABU Zaria</option>
                <option value="unn">UNN</option>
                <option value="uniben">UNIBEN</option>
                <option value="unilorin">UNILORIN</option>
                <option value="unical">UNICAL</option>
                <option value="unizik">UNIZIK (NAU)</option>
                <option value="babcock">Babcock</option>
                <option value="mdcn">MDCN</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] block">
                5. Questions
              </label>
              <select
                value={builderCount}
                onChange={e => setBuilderCount(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] px-2.5"
              >
                <option value={10}>10 Questions</option>
                <option value={20}>20 Questions</option>
                <option value={30}>30 Questions</option>
                <option value={50}>50 Questions</option>
                <option value={100}>100 Questions</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#EFF6FF] dark:border-[#334155]">
          <div className="text-xs text-[#475569] dark:text-[#94A3B8] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>
              Selected reward rate:{' '}
              <strong className="text-[#0F172A] dark:text-white">
                {builderFormat === 'all'
                  ? '10–55 XP / question (scaled by type & toughness)'
                  : `+${getQuestionXpReward(
                      builderFormat,
                      builderToughness === 'all' ? 'hard' : builderToughness
                    )} XP per ${FORMAT_META[builderFormat].shortLabel} question`}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={() => handleLaunchCustomPractice('study_mode')}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#394A40] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Start Study Mode</span>
            </button>
            <button
              type="button"
              onClick={() => handleLaunchCustomPractice('simulated_exam')}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors active:scale-95"
            >
              <span>Launch Timed Exam</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Ribbon for Organized Exam Sets */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#334155] space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search exam papers by school, format, or toughness (e.g. LASU, Viva, Biochemistry, Distinction)..."
              className="w-full min-h-[44px] text-xs font-medium pl-9 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#394A40] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#8A948C] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
            <Building2 className="w-4 h-4 text-[#475569] absolute left-3 top-3.5 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold pb-1 md:pb-0">
            <span className="text-[#475569] dark:text-[#94A3B8] text-[11px] uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Diet:</span>
            </span>
            {[
              { id: 'all', label: 'All Diets' },
              { id: '2nd_mbbs', label: '2nd MBBS' },
              { id: '3rd_mbbs', label: '3rd MBBS' },
              { id: 'cat_continuous', label: 'In-Course' },
              { id: 'mdcn_assessment', label: 'MDCN' }
            ].map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedExamType(type.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl shrink-0 transition-colors cursor-pointer ${
                  selectedExamType === type.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] dark:hover:bg-[#334155]'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subject, Format & Toughness Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-2 border-t border-[#EFF6FF] dark:border-[#334155]">
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold pb-1">
            <span className="text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider shrink-0 mr-1">
              Subject:
            </span>
            {[
              { id: 'all', label: 'All' },
              { id: 'subj-anatomy', label: 'Anatomy (2,000)' },
              { id: 'subj-physiology', label: 'Physiology (1,500)' },
              { id: 'subj-biochemistry', label: 'Biochemistry (1,500)' },
              { id: 'subj-pharmacology', label: 'Pharmacology' },
              { id: 'subj-pathology', label: 'Pathology' },
              { id: 'subj-histology', label: 'Histology' },
              { id: 'subj-microbiology', label: 'Microbiology' }
            ].map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSubject(s.id)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  selectedSubject === s.id
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#334155]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold pb-1">
            <span className="text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider shrink-0 mr-1">
              Type:
            </span>
            {[
              { id: 'all', label: 'All Types' },
              { id: 'objectives', label: 'Objectives' },
              { id: 'viva', label: 'Viva Voce' },
              { id: 'theory', label: 'Theory' }
            ].map(fmt => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setSelectedFormatFilter(fmt.id as 'all' | QuestionFormat)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  selectedFormatFilter === fmt.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#334155]'
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold pb-1">
            <span className="text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider shrink-0 mr-1">
              Level:
            </span>
            {[
              { id: 'all', label: 'All Levels' },
              { id: 'moderate', label: 'Foundation' },
              { id: 'hard', label: 'Standard' },
              { id: 'expert', label: 'Distinction' }
            ].map(lvl => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedToughnessFilter(lvl.id as 'all' | QuestionToughness)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  selectedToughnessFilter === lvl.id
                    ? 'bg-[#B45309] text-white'
                    : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#334155]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* EXAM PAPERS GRID (PAGINATED) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>
              Structured Examination Sets ({filteredPapers.length} Papers ·{' '}
              {filteredPapers.reduce((acc, p) => acc + p.questions.length, 0).toLocaleString()} Questions)
            </span>
          </h2>
          <span className="text-xs text-[#475569] dark:text-[#94A3B8] flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>
              Page {archivePage} of {totalArchivePages}
            </span>
          </span>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-10 text-center border border-[#E2E8F0] dark:border-[#334155] space-y-3">
            <Building2 className="w-10 h-10 text-[#9AA89D] mx-auto" />
            <h3 className="font-extrabold text-[#0F172A] dark:text-[#F1F5F9] text-base">
              No examination papers match your filters
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
              Reset your school, format, toughness, or subject filters to view all available past question sets.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSchool('all');
                setSelectedExamType('all');
                setSelectedSubject('all');
                setSelectedFormatFilter('all');
                setSelectedToughnessFilter('all');
                setSearchTerm('');
              }}
              className="min-h-[44px] px-5 py-2 bg-[#1D4ED8] text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {paginatedPapers.map(paper => {
                const isLasu = paper.schoolId === 'lasu';
                const paperFmt: QuestionFormat =
                  paper.format && paper.format !== 'mixed' ? paper.format : 'objectives';
                const paperTough: QuestionToughness =
                  paper.difficultyLevel && paper.difficultyLevel !== 'mixed'
                    ? paper.difficultyLevel
                    : 'hard';
                const xpEach = getQuestionXpReward(paperFmt, paperTough);

                return (
                  <div
                    key={paper.id}
                    className={`bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-6 border transition-all flex flex-col justify-between space-y-4 relative overflow-hidden ${
                      isLasu
                        ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20'
                        : 'border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8]'
                    }`}
                  >
                    {isLasu && (
                      <div className="absolute top-0 right-0 bg-[#1D4ED8] text-white text-[9px] font-black uppercase px-3 py-1 rounded-bl-xl">
                        LASUCOM Highlight
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#0F172A] text-[#93C5FD] font-mono">
                          {paper.schoolShortName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${FORMAT_META[paperFmt].badgeColor}`}
                        >
                          {FORMAT_META[paperFmt].shortLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] dark:bg-[#3B2A12] text-[#92400E] dark:text-[#FCD34D]">
                          {TOUGHNESS_META[paperTough].shortLabel}
                        </span>
                        <span className="text-[11px] font-black text-[#B45309] dark:text-[#FCD34D] tabular-nums">
                          +{xpEach} XP/Q
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base sm:text-lg font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight leading-snug">
                          {paper.paperName}
                        </h3>
                        <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                          <span className="truncate">{paper.collegeName} · {paper.session}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[11px] text-[#475569] dark:text-[#CBD5CE] leading-relaxed italic line-clamp-2">
                        &ldquo;{paper.examinerNotes}&rdquo;
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                        <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#334155]">
                          <span className="text-[9px] uppercase font-bold text-[#475569] dark:text-[#9AA89D] block">
                            Questions
                          </span>
                          <span className="text-xs font-black text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                            {paper.questions.length} Items
                          </span>
                        </div>
                        <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#334155]">
                          <span className="text-[9px] uppercase font-bold text-[#475569] dark:text-[#9AA89D] block">
                            Duration
                          </span>
                          <span className="text-xs font-black text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                            {paper.durationMinutes} Mins
                          </span>
                        </div>
                        <div className="p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#334155]">
                          <span className="text-[9px] uppercase font-bold text-[#475569] dark:text-[#9AA89D] block">
                            Max XP
                          </span>
                          <span className="text-xs font-black text-[#B45309] dark:text-[#FCD34D] tabular-nums">
                            +{(paper.questions.length * xpEach).toLocaleString()} XP
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#EFF6FF] dark:border-[#334155]">
                      <button
                        type="button"
                        onClick={() => handleStartExam(paper, 'study_mode')}
                        className="w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-[#CBD5E1] dark:border-[#394A40] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                        <span>Study Mode</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartExam(paper, 'simulated_exam')}
                        className="w-full min-h-[46px] py-2.5 px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95"
                      >
                        <span>Simulate Exam</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalArchivePages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setArchivePage(p => Math.max(1, p - 1));
                    window.scrollTo({ top: 380, behavior: 'smooth' });
                  }}
                  disabled={archivePage <= 1}
                  className="min-h-[42px] px-4 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums">
                  Page {archivePage} of {totalArchivePages}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setArchivePage(p => Math.min(totalArchivePages, p + 1));
                    window.scrollTo({ top: 380, behavior: 'smooth' });
                  }}
                  disabled={archivePage >= totalArchivePages}
                  className="min-h-[42px] px-4 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
