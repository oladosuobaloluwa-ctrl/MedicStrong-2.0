import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  MEDICAL_SCHOOL_EXAM_PAPERS,
  MedicalSchoolExamPaper,
  MedicalSchoolQuestion
} from '../data/medicalSchoolPastQuestions.ts';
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
  Filter,
  ShieldAlert,
  Sparkles,
  Info,
  FileText
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  onBackToDashboard?: () => void;
  onOpenTopic?: (topicId: string) => void;
  initialSchoolId?: string;
}

export const MedicalSchoolsPastQuestionsView: React.FC<Props> = ({
  onOpenTopic,
  initialSchoolId
}) => {
  const { user, recordActivity, refreshUser, celebrateBadges } = useAuth();

  // Filters
  const [selectedSchool, setSelectedSchool] = useState<string>(initialSchoolId || 'all');
  const [selectedExamType, setSelectedExamType] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Active Exam State
  const [activePaper, setActivePaper] = useState<MedicalSchoolExamPaper | null>(null);
  const [examMode, setExamMode] = useState<'simulated_exam' | 'study_mode'>('simulated_exam');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<{ [qId: string]: boolean }>({});
  const [revealedExplanations, setRevealedExplanations] = useState<{ [qId: string]: boolean }>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(0);
  const [isExamCompleted, setIsExamCompleted] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);

  // Filter exam papers
  const filteredPapers = MEDICAL_SCHOOL_EXAM_PAPERS.filter(paper => {
    if (selectedSchool !== 'all' && paper.schoolId !== selectedSchool) return false;
    if (selectedExamType !== 'all' && paper.examType !== selectedExamType) return false;
    if (selectedSubject !== 'all' && paper.subjectId !== selectedSubject) return false;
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

  // Timer effect during active simulated exam
  useEffect(() => {
    if (!activePaper || isExamCompleted || examMode !== 'simulated_exam') return;

    if (timeLeftSeconds <= 0) {
      handleFinishExam();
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
    setFlaggedQuestions({});
    setRevealedExplanations({});
    setTimeLeftSeconds(paper.durationMinutes * 60);
    setIsExamCompleted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isExamCompleted && examMode === 'simulated_exam') return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIdx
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

  const handleFinishExam = async () => {
    setIsExamCompleted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (activePaper) {
      try {
        const answersPayload = activePaper.questions.map(q => ({
          questionId: q.id,
          selectedOption: selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1,
          correctAnswerIndex: q.correctAnswerIndex,
          options: q.options,
          type: 'mcq'
        }));

        const res = await fetch('/api/quiz/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            subjectId: activePaper.subjectId || 'subj-anatomy',
            topicId: activePaper.id,
            difficulty: 'hard',
            answers: answersPayload
          })
        });

        if (res.ok) {
          const data = await res.json();
          await refreshUser();
          if (data.newlyUnlockedBadges && data.newlyUnlockedBadges.length > 0) {
            celebrateBadges(data.newlyUnlockedBadges);
          }
        }
      } catch (err) {
        console.error('Error submitting exam past questions:', err);
      }

      let correct = 0;
      activePaper.questions.forEach(q => {
        if (selectedAnswers[q.id] === q.correctAnswerIndex) {
          correct++;
        }
      });
      const pct = Math.round((correct / activePaper.questions.length) * 100);

      if (pct >= activePaper.passMarkPercentage) {
        try {
          confetti({
            particleCount: pct >= activePaper.distinctionPercentage ? 120 : 60,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // non-fatal
        }
      }

      recordActivity('quiz_completed', {
        paperId: activePaper.id,
        paperName: activePaper.paperName,
        school: activePaper.schoolName,
        score: pct
      });
    }
  };

  const handleExitExam = () => {
    setActivePaper(null);
    setIsExamCompleted(false);
    setShowExitConfirm(false);
  };

  const schoolsList = [
    {
      id: 'all',
      name: 'All Medical Colleges',
      short: 'All Schools',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.length
    },
    {
      id: 'lasu',
      name: 'Lagos State University (LASUCOM)',
      short: 'LASU / LASUCOM',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'lasu').length,
      isFeatured: true
    },
    {
      id: 'ui',
      name: 'University of Ibadan (UCH)',
      short: 'UI (UCH)',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'ui').length
    },
    {
      id: 'oau',
      name: 'Obafemi Awolowo University (OAUTHC)',
      short: 'OAU Ife',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'oau').length
    },
    {
      id: 'unilag',
      name: 'University of Lagos (CMUL / LUTH)',
      short: 'UNILAG (CMUL)',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'unilag').length
    },
    {
      id: 'abu',
      name: 'Ahmadu Bello University (ABUTH)',
      short: 'ABU Zaria',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'abu').length
    },
    {
      id: 'unn',
      name: 'University of Nigeria (UNTH)',
      short: 'UNN (UNTH)',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'unn').length
    },
    {
      id: 'uniben',
      name: 'University of Benin (UBTH)',
      short: 'UNIBEN (UBTH)',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'uniben').length
    },
    {
      id: 'babcock',
      name: 'Babcock University (BUTH)',
      short: 'Babcock',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'babcock').length
    },
    {
      id: 'mdcn',
      name: 'Medical and Dental Council of Nigeria',
      short: 'MDCN Council',
      count: MEDICAL_SCHOOL_EXAM_PAPERS.filter(p => p.schoolId === 'mdcn').length
    }
  ];

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  // --------------------------------------------------------------------------
  // ACTIVE EXAM RUNNER VIEW
  // --------------------------------------------------------------------------
  if (activePaper) {
    const currentQ: MedicalSchoolQuestion = activePaper.questions[currentQuestionIdx];
    const totalQuestions = activePaper.questions.length;
    const answeredCount = Object.keys(selectedAnswers).length;
    const isFlagged = flaggedQuestions[currentQ.id] || false;
    const isRevealed =
      revealedExplanations[currentQ.id] || false || isExamCompleted || examMode === 'study_mode';

    let correctCount = 0;
    if (isExamCompleted) {
      activePaper.questions.forEach(q => {
        if (selectedAnswers[q.id] === q.correctAnswerIndex) {
          correctCount++;
        }
      });
    }
    const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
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
                    onClick={handleFinishExam}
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

        {/* Question Pagination Grid */}
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-3.5 sm:p-4 border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {activePaper.questions.map((q, idx) => {
              const answered = selectedAnswers[q.id] !== undefined;
              const isCorrect =
                isExamCompleted && selectedAnswers[q.id] === q.correctAnswerIndex;
              const isWrong =
                isExamCompleted && answered && selectedAnswers[q.id] !== q.correctAnswerIndex;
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
                  className={`relative min-w-[38px] min-h-[38px] rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${btnStyle}`}
                >
                  <span>{idx + 1}</span>
                  {flagged && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#B45309] rounded-full border border-white" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium shrink-0 pl-2 border-l border-[#E2E8F0] dark:border-[#334155] hidden sm:block tabular-nums">
            Question <strong>{currentQuestionIdx + 1}</strong> of <strong>{totalQuestions}</strong>
          </div>
        </div>

        {/* OFFICIAL EXAM RESULTS SLIP */}
        {isExamCompleted && (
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Candidate
                </span>
                <span className="text-xs font-bold text-white truncate block">
                  {user?.name || 'Medical Student'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Correct Answers
                </span>
                <span className="text-xs font-bold text-[#60A5FA] tabular-nums">
                  {correctCount} / {totalQuestions}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Pass Standard
                </span>
                <span className="text-xs font-bold text-[#DBEAFE]">50% Pass · 70% Dist.</span>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#93C5FD] block">
                  Reference
                </span>
                <span className="text-xs font-bold text-[#E8E5DC]">MBBS Standard</span>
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

        {/* QUESTION CARD */}
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] shadow-sm space-y-5">
          {/* Question Tag Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFF6FF] dark:border-[#334155] pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-black text-[#0F172A] dark:text-[#F1F5F9] bg-[#EFF6FF] dark:bg-[#1E293B] px-2.5 py-1 rounded-lg">
                Question {currentQuestionIdx + 1}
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
                {currentQ.difficulty}
              </span>
            </div>

            <div className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Exam: <strong>{activePaper.schoolShortName}</strong> ({activePaper.session})
            </div>
          </div>

          {currentQ.clinicalVignette && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#D8D0C1] dark:border-[#334155] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA] font-mono block">
                Clinical Vignette / Presentation:
              </span>
              <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E8E5DC] leading-relaxed font-serif">
                {currentQ.clinicalVignette}
              </p>
            </div>
          )}

          <div className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
            {currentQ.questionStem}
          </div>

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

          {examMode === 'study_mode' && !isRevealed && (
            <button
              type="button"
              onClick={() => handleToggleReveal(currentQ.id)}
              className="w-full min-h-[46px] py-3 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A2C] hover:bg-[#D8ECE1] dark:hover:bg-[#254A38] border border-[#BFDBFE] dark:border-[#1D4ED8] text-[#0F172A] dark:text-[#DBEAFE] text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Reveal Departmental Examiners&apos; Analysis &amp; Reference</span>
            </button>
          )}

          {isRevealed && (
            <div className="mt-5 pt-5 border-t border-[#E2E8F0] dark:border-[#334155] space-y-4 animate-fadeIn">
              <div className="p-5 rounded-3xl bg-[#0F172A] text-white space-y-4 border border-[#1D4ED8]/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-black text-[#93C5FD] uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>Departmental Comprehensive Rationale</span>
                  </h4>
                  <span className="text-[10px] text-[#CBD5E1] font-mono">
                    Correct: Option {String.fromCharCode(65 + currentQ.correctAnswerIndex)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#E8E5DC] leading-relaxed">
                  {currentQ.detailedAnalysis}
                </p>

                {currentQ.examinerCommentary && (
                  <div className="p-3.5 rounded-2xl bg-[#B45309]/25 border border-[#F59E0B]/40 text-[#FEF3C7] text-xs leading-relaxed space-y-1">
                    <span className="font-black text-[#FCD34D] flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{activePaper.schoolShortName} Examiner&apos;s Clinical Pearl:</span>
                    </span>
                    <p>{currentQ.examinerCommentary}</p>
                  </div>
                )}

                {currentQ.highYieldPoints && currentQ.highYieldPoints.length > 0 && (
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
                  onClick={handleFinishExam}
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
  // ARCHIVE & SELECTOR HUB VIEW
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-6 pb-20 animate-fadeIn max-w-7xl mx-auto">
      {/* Hero Banner */}
      <div className="bg-[#0F172A] dark:bg-[#192820] text-white rounded-3xl p-5 sm:p-8 border border-[#1D4ED8]/50 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider bg-[#1D4ED8] text-[#DBEAFE] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>Medical Schools Archive</span>
              </span>
              <span className="text-xs text-[#93C5FD] font-mono">
                Authentic 2nd &amp; 3rd MBBS Professional Papers
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
              Medical Colleges Past Questions &amp; Professional Exams
            </h1>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              Practice authentic past examination papers from accredited medical colleges including{' '}
              <strong>LASUCOM</strong>, <strong>UI (UCH)</strong>, <strong>OAU Ife</strong>,{' '}
              <strong>UNILAG (CMUL)</strong>, <strong>ABU Zaria</strong>, <strong>UNN</strong>,{' '}
              <strong>UNIBEN</strong>, and <strong>MDCN Licensing Assessments</strong>.
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-black/25 border border-white/15 text-left sm:text-right shrink-0">
            <span className="text-[10px] text-[#93C5FD] font-mono uppercase tracking-wider block font-bold">
              Available Papers
            </span>
            <span className="text-2xl font-black text-white tabular-nums">
              {MEDICAL_SCHOOL_EXAM_PAPERS.length} Exams
            </span>
            <span className="text-[11px] text-[#CBD5E1] block mt-0.5">
              50+ High-Yield MBBS Questions
            </span>
          </div>
        </div>

        {/* Medical Schools Strip */}
        <div className="pt-4 border-t border-white/15 space-y-2.5">
          <span className="text-[11px] font-bold text-[#93C5FD] uppercase tracking-wider block">
            Select Medical School / College of Medicine:
          </span>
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

      {/* Filter & Search Ribbon */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#334155] space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search papers by school or topic (e.g. LASU, Cavernous Sinus, Thorax)..."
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

        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#EFF6FF] dark:border-[#334155] text-[11px] font-bold pb-1">
          <span className="text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider shrink-0 mr-1">
            Subject:
          </span>
          {[
            { id: 'all', label: 'All Subjects' },
            { id: 'subj-anatomy', label: 'Gross Anatomy' },
            { id: 'subj-physiology', label: 'Physiology' },
            { id: 'subj-pharmacology', label: 'Pharmacology' },
            { id: 'subj-pathology', label: 'Pathology' },
            { id: 'subj-histology', label: 'Histology' },
            { id: 'subj-microbiology', label: 'Microbiology' }
          ].map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSubject(s.id)}
              className={`min-h-[38px] px-3 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                selectedSubject === s.id
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#334155]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* EXAM PAPERS GRID */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Available Examination Papers ({filteredPapers.length})</span>
          </h2>
          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Standard Nigerian medical board formats
          </span>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-10 text-center border border-[#E2E8F0] dark:border-[#334155] space-y-3">
            <Building2 className="w-10 h-10 text-[#9AA89D] mx-auto" />
            <h3 className="font-extrabold text-[#0F172A] dark:text-[#F1F5F9] text-base">
              No examination papers match your filters
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
              Reset your school or subject filters to view all available past question papers.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSchool('all');
                setSelectedExamType('all');
                setSelectedSubject('all');
                setSearchTerm('');
              }}
              className="min-h-[44px] px-5 py-2 bg-[#1D4ED8] text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredPapers.map(paper => {
              const isLasu = paper.schoolId === 'lasu';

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
                      Featured LASUCOM Paper
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#0F172A] text-[#93C5FD] font-mono">
                        {paper.schoolShortName}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EFF6FF] dark:bg-[#1E3A2C] text-[#1D4ED8] dark:text-[#60A5FA] border border-[#BFDBFE] dark:border-[#334155]">
                        {paper.examTypeLabel}
                      </span>
                      <span className="text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium">
                        {paper.session}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight leading-snug">
                        {paper.paperName}
                      </h3>
                      <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium flex items-center gap-1.5 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                        <span className="truncate">{paper.collegeName}</span>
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
                          Standard
                        </span>
                        <span className="text-xs font-black text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                          {paper.passMarkPercentage}% Pass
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
        )}
      </div>
    </div>
  );
};
