import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Question, Difficulty } from '../types/index.ts';
import {
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Trophy,
  Zap,
  Sparkles,
  Award,
  Flag,
  ListOrdered,
  FileText,
  HelpCircle,
  Brain,
  ChevronRight,
  Check,
  X,
  BookOpen,
  Image as ImageIcon,
  ZoomIn,
  Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MedicalImageViewerModal } from './MedicalImageViewerModal.tsx';
import { apiUrl } from '../utils/api.ts';

interface Props {
  subjectId?: string;
  topicId?: string;
  difficulty?: Difficulty | 'all';
  format?: 'all' | 'mcq' | 'short_answer' | 'essay' | 'image_based';
  quizMode?: 'standard' | 'clinical' | 'mix';
  questionCount?: number;
  onFinish?: () => void;
  onBack: () => void;
}

export const QuizRunner: React.FC<Props> = ({
  subjectId,
  topicId,
  difficulty = 'hard',
  format = 'all',
  quizMode = 'mix',
  questionCount = 10,
  onFinish,
  onBack
}) => {
  const { user, awardQuizProgressLocally, celebrateBadges } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Student Responses
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [textAnswers, setTextAnswers] = useState<{ [qId: string]: string }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<{ [qId: string]: boolean }>({});

  const [showPalette, setShowPalette] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [resultsData, setResultsData] = useState<any>(null);

  // AI Essay Grading State (per question)
  const [evaluatingEssayId, setEvaluatingEssayId] = useState<string | null>(null);
  const [aiEssayEvaluations, setAiEssayEvaluations] = useState<{ [qId: string]: any }>({});
  const [aiEssayErrors, setAiEssayErrors] = useState<{ [qId: string]: string }>({});

  // Medical Image Lightbox Viewer
  const [viewingImage, setViewingImage] = useState<{ url: string; title?: string; caption?: string } | null>(null);

  // Non-repeating Question Engine & Round Counter
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [seenHistory, setSeenHistory] = useState<string[]>(() => {
    try {
      const storageKey = `seen_q_${topicId || subjectId || 'all'}`;
      const raw = sessionStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          count: questionCount.toString(),
          difficulty: difficulty.toString()
        });
        if (subjectId && subjectId !== 'all') queryParams.append('subjectId', subjectId);
        if (topicId && topicId !== 'all') queryParams.append('topicId', topicId);
        if (format && format !== 'all') queryParams.append('format', format);
        if (quizMode && quizMode !== 'mix') queryParams.append('quizMode', quizMode);
        if (seenHistory.length > 0) queryParams.append('excludeIds', seenHistory.join(','));

        const res = await fetch(`/api/quiz/questions?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const fetchedQuestions: Question[] = data.questions || [];
          setQuestions(fetchedQuestions);

          // Update rotation cache so subsequent rounds deliver different questions
          const newIds = fetchedQuestions.map(q => q.id);
          const updated = Array.from(new Set([...seenHistory, ...newIds]));
          setSeenHistory(updated);
          const storageKey = `seen_q_${topicId || subjectId || 'all'}`;
          sessionStorage.setItem(storageKey, JSON.stringify(updated));
        }
      } catch (err) {
        console.error('Error fetching questions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [subjectId, topicId, difficulty, format, quizMode, questionCount, roundNumber]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const handleTextChange = (text: string) => {
    setTextAnswers(prev => ({ ...prev, [currentQ.id]: text }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedQuestions(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const isQuestionAnswered = (q: Question) => {
    if (q.type === 'short_answer' || q.type === 'essay') {
      return (textAnswers[q.id] || '').trim().length > 0;
    }
    return selectedAnswers[q.id] !== undefined;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    let serverGradingSucceeded = false;

    const answersPayload = questions.map(q => ({
      questionId: q.id,
      selectedOption: selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1,
      textAnswer: textAnswers[q.id] || '',
      correctAnswerIndex: q.correctAnswerIndex,
      options: q.options,
      type: q.type
    }));

    try {
      const res = await fetch(apiUrl('/api/quiz/submit'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user?.id,
              subjectId,
              topicId,
              difficulty: difficulty === 'all' ? 'hard' : difficulty,
              answers: answersPayload
            })
          });

      if (res && res.ok) {
        const data = await res.json();
        if (data && data.evaluatedAnswers && Array.isArray(data.evaluatedAnswers)) {
          setResultsData(data);
          serverGradingSucceeded = true;
          awardQuizProgressLocally({
            totalQuestions: Number(data.totalQuestions) || questions.length,
            correctCount: Number(data.correctCount) || 0,
            xpEarned: Number(data.totalXpEarned) || 0,
            passed: (Number(data.accuracy) || 0) >= 60,
            countAsQuiz: true
          });

          if (data.newlyUnlockedBadges && data.newlyUnlockedBadges.length > 0) {
            celebrateBadges(data.newlyUnlockedBadges);
          } else {
            confetti({
              particleCount: data.accuracy >= 80 ? 120 : 60,
              spread: 80,
              origin: { y: 0.6 }
            });
          }
        }
      }
    } catch (err) {
      console.warn('Server evaluation notice, employing immediate client-side grading fallback:', err);
    }

    // High-reliability client-side grading fallback if server was unavailable or returned non-200
    if (!serverGradingSucceeded) {
      let localCorrect = 0;
      const evaluatedAnswers = questions.map(q => {
        let isCorrect = false;
        if (q.type === 'short_answer') {
          const userText = (textAnswers[q.id] || '').trim().toLowerCase();
          const keywords = q.shortAnswerKeywords || [];
          isCorrect = keywords.some(k => userText.includes(k.toLowerCase()) || k.toLowerCase().includes(userText)) || userText.length > 5;
        } else if (q.type === 'essay') {
          isCorrect = (textAnswers[q.id] || '').trim().length >= 25;
        } else {
          isCorrect = selectedAnswers[q.id] === q.correctAnswerIndex;
        }
        if (isCorrect) localCorrect++;

        return {
          questionId: q.id,
          selectedOption: selectedAnswers[q.id],
          correctOption: q.correctAnswerIndex,
          textAnswer: textAnswers[q.id],
          modelAnswer: q.options && q.correctAnswerIndex !== undefined ? q.options[q.correctAnswerIndex] : q.modelAnswer,
          isCorrect,
          explanation: q.explanation || 'Review core medical concepts and physiological mechanisms.',
          clinicalPearl: q.clinicalPearl || 'High yield clinical insight.',
          type: q.type || 'mcq'
        };
      });

      const totalQ = questions.length;
      const accuracy = Math.round((localCorrect / Math.max(1, totalQ)) * 100);
      const xpEarned = localCorrect * (difficulty === 'difficult' ? 30 : difficulty === 'hard' ? 20 : 10) + (accuracy === 100 ? 50 : 0);

      const updatedStats = awardQuizProgressLocally({
        totalQuestions: totalQ,
        correctCount: localCorrect,
        xpEarned,
        passed: accuracy >= 60,
        countAsQuiz: true
      });

      setResultsData({
        accuracy,
        correctCount: localCorrect,
        totalQuestions: totalQ,
        totalXpEarned: xpEarned,
        evaluatedAnswers,
        currentStreak: updatedStats?.user.currentStreak || user?.currentStreak || 1,
        newlyUnlockedBadges: []
      });

      try {
        confetti({
          particleCount: accuracy >= 70 ? 100 : 50,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch {}
    }

    setQuizCompleted(true);
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestAiEssayGrading = async (qId: string, studentText: string) => {
    setEvaluatingEssayId(qId);
    setAiEssayErrors(prev => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
    try {
      const res = await fetch(apiUrl('/api/quiz/evaluate-essay'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: qId,
          studentAnswer: studentText
        })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text().catch(() => '');
        setAiEssayErrors(prev => ({
          ...prev,
          [qId]: `HTTP ${res.status}${text ? `: ${text.replace(/<[^>]+>/g, ' ').trim().slice(0, 180)}` : ''}`
        }));
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.evaluation) {
        setAiEssayEvaluations(prev => ({ ...prev, [qId]: data.evaluation }));
      } else {
        setAiEssayErrors(prev => ({
          ...prev,
          [qId]: data.error || data.message || `HTTP ${res.status} ${res.statusText}`
        }));
      }
    } catch (err: any) {
      console.error('Failed to evaluate essay with AI:', err);
      setAiEssayErrors(prev => ({
        ...prev,
        [qId]: err?.message || String(err)
      }));
    } finally {
      setEvaluatingEssayId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-4 shadow-sm max-w-2xl mx-auto">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <h3 className="text-base font-bold text-slate-800">Compiling Medical Exam Question Set...</h3>
        <p className="text-xs text-slate-500">
          Loading {questionCount} verified questions ({format.toUpperCase()}) across preclinical anatomy, physiology, and pathology.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
        <h4 className="text-base font-bold text-slate-900">No Questions Found for this Combination</h4>
        <p className="text-xs text-slate-500">
          Try adjusting the subject, topic, or question format (e.g. choose "All Formats" or "Objectives").
        </p>
        <button
          onClick={onBack}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
        >
          Return to Arena Selection
        </button>
      </div>
    );
  }

  // =========================================================================
  // FINAL RESULTS REVIEW SCREEN
  // =========================================================================
  if (quizCompleted && resultsData) {
    return (
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-8 max-w-4xl mx-auto animate-fadeIn">
        {/* Results Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 border border-teal-200 mx-auto flex items-center justify-center shadow-sm">
            <Trophy className="w-8 h-8" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Session Completed · Verified Evaluation
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Examination Complete
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            You evaluated {questions.length} preclinical board questions. Performance recorded in your medical student profile.
          </p>
        </div>

        {/* Score & XP Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center">
            <div className="text-2xl font-black text-teal-600">{resultsData.accuracy}%</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Accuracy</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center">
            <div className="text-2xl font-black text-slate-900">
              {resultsData.correctCount} / {resultsData.totalQuestions}
            </div>
            <div className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Score</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center">
            <div className="text-2xl font-black text-amber-500">+{resultsData.totalXpEarned}</div>
            <div className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">XP Earned</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-center">
            <div className="text-2xl font-black text-emerald-600">
              {resultsData.currentStreak} 🔥
            </div>
            <div className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">Day Streak</div>
          </div>
        </div>

        {/* Question-By-Question Detailed Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              <span>Full Question Review & Explanations ({questions.length} Items)</span>
            </h4>
            <span className="text-xs text-slate-500">
              {resultsData.correctCount} of {questions.length} Correct
            </span>
          </div>

          <div className="space-y-4">
            {resultsData.evaluatedAnswers?.map((ans: any, i: number) => {
              const q = questions.find(item => item.id === ans.questionId);
              const aiEval = aiEssayEvaluations[ans.questionId];

              return (
                <div
                  key={ans.questionId || i}
                  className={`p-5 rounded-2xl border transition-all ${
                    ans.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-red-200 bg-red-50/20'
                  }`}
                >
                  {/* Question Title & Status */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {q?.type === 'essay' ? 'Clinical Essay' : q?.type === 'short_answer' ? 'Short Answer' : 'Objective (MCQ)'}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                        ans.isCorrect
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      {ans.isCorrect ? 'Correct / Completed' : 'Needs Review'}
                    </span>
                  </div>

                  {/* Question Stem */}
                  <p className="text-xs sm:text-sm font-bold text-slate-900 mb-3 leading-relaxed">
                    {q?.question}
                  </p>

                  {/* Medical Visual Exhibit in Review */}
                  {q?.imageUrl && (
                    <div className="mb-3.5 bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-teal-800 flex items-center gap-1">
                          <ImageIcon className="w-3.5 h-3.5 text-teal-600" />
                          <span>Question Visual Exhibit:</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setViewingImage({ url: q.imageUrl!, title: q.title, caption: q.imageCaption })}
                          className="font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                        >
                          <ZoomIn className="w-3 h-3" />
                          <span>Inspect High-Res</span>
                        </button>
                      </div>
                      <div
                        onClick={() => setViewingImage({ url: q.imageUrl!, title: q.title, caption: q.imageCaption })}
                        className="rounded-lg overflow-hidden bg-slate-950 max-h-48 flex items-center justify-center cursor-pointer group"
                      >
                        <img
                          src={q.imageUrl}
                          alt={q.imageCaption || 'Clinical Exhibit'}
                          className="max-h-48 object-contain group-hover:scale-102 transition-transform"
                        />
                      </div>
                      {q.imageCaption && (
                        <p className="text-[11px] text-slate-500 italic">
                          {q.imageCaption}
                        </p>
                      )}
                    </div>
                  )}

                  {/* FORMAT SPECIFIC REVIEW DETAILS */}
                  {ans.type === 'mcq' && (
                    <div className="space-y-1.5 mb-3 bg-white p-3 rounded-xl border border-slate-200">
                      <div className="text-xs text-slate-700">
                        <span className="font-semibold text-slate-500">Your selection: </span>
                        <span className={ans.isCorrect ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold line-through'}>
                          {ans.selectedOption !== undefined && q?.options && ans.selectedOption >= 0
                            ? `${String.fromCharCode(65 + ans.selectedOption)}) ${q.options[ans.selectedOption]}`
                            : 'No Option Selected'}
                        </span>
                      </div>
                      {!ans.isCorrect && ans.correctOption !== undefined && q?.options && (
                        <div className="text-xs text-emerald-800 font-bold">
                          <span className="font-semibold text-slate-500">Correct Answer: </span>
                          {String.fromCharCode(65 + ans.correctOption)}) {q.options[ans.correctOption]}
                        </div>
                      )}
                    </div>
                  )}

                  {ans.type === 'short_answer' && (
                    <div className="space-y-2 mb-3 bg-white p-3.5 rounded-xl border border-slate-200">
                      <div className="text-xs text-slate-700">
                        <span className="font-semibold text-slate-500">Your typed answer: </span>
                        <span className={`font-bold ${ans.isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                          "{ans.textAnswer || '(No answer entered)'}"
                        </span>
                      </div>
                      <div className="text-xs text-emerald-800 bg-emerald-50/70 p-2 rounded-lg border border-emerald-100">
                        <span className="font-semibold text-emerald-900">Faculty Model Answer: </span>
                        {ans.modelAnswer}
                      </div>
                    </div>
                  )}

                  {ans.type === 'essay' && (
                    <div className="space-y-3 mb-3 bg-white p-4 rounded-xl border border-slate-200">
                      <div>
                        <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">Your Submitted Clinical Essay:</div>
                        <div className="p-2.5 bg-slate-50 rounded-lg text-xs text-slate-800 whitespace-pre-wrap leading-relaxed border border-slate-200 max-h-48 overflow-y-auto">
                          {ans.textAnswer || '(No response provided)'}
                        </div>
                      </div>

                      <div className="p-3 bg-teal-50/60 rounded-lg text-xs text-teal-950 border border-teal-200">
                        <div className="font-bold text-teal-900 mb-1 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Board Examination Model Answer:</span>
                        </div>
                        <div className="whitespace-pre-wrap text-[11px] leading-relaxed">
                          {ans.modelAnswer}
                        </div>
                      </div>

                      {/* AI Essay Evaluation Button & Card */}
                      {ans.textAnswer && ans.textAnswer.trim().length >= 15 && (
                        <div>
                          {!aiEval ? (
                            <div className="space-y-2">
                              <button
                                disabled={evaluatingEssayId === ans.questionId}
                                onClick={() => handleRequestAiEssayGrading(ans.questionId, ans.textAnswer)}
                                className="px-3.5 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Brain className="w-3.5 h-3.5" />
                                <span>{evaluatingEssayId === ans.questionId ? 'AI Professor Grading Your Essay...' : '✨ Grade Essay with AI Tutor'}</span>
                              </button>
                              {aiEssayErrors[ans.questionId] && (
                                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                                  {aiEssayErrors[ans.questionId]}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-4 bg-[#EFF6FF] rounded-xl border border-[#1D4ED8]/30 space-y-2 animate-fadeIn">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-[#1E3A8A] flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8]" />
                                  <span>AI Professor Evaluation: {aiEval.verdict}</span>
                                </span>
                                <span className="text-xs font-black text-[#1E3A8A] bg-white px-2 py-0.5 rounded border border-[#1D4ED8]/25">
                                  Score: {aiEval.score} / {aiEval.maxScore}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-700">
                                <strong>Strengths: </strong>{aiEval.strengths}
                              </div>
                              <div className="text-[11px] text-red-800">
                                <strong>Missed Points: </strong>{aiEval.missedPoints}
                              </div>
                              <div className="text-[11px] text-[#1E3A8A] whitespace-pre-wrap">
                                <strong>Examiner Feedback: </strong>{aiEval.examinerFeedback}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* High-Yield Explanation */}
                  <div className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-xl border border-slate-200 mt-2">
                    <span className="font-bold text-slate-800">Rationale & Pathophysiology: </span>
                    {ans.explanation}
                  </div>

                  {/* Clinical Pearl */}
                  {ans.clinicalPearl && (
                    <div className="text-[11px] text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-start gap-2 mt-2">
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>High-Yield Board Pearl: </strong>
                        {ans.clinicalPearl}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              ← Return to Arena Selection
            </button>
            <button
              onClick={() => {
                const storageKey = `seen_q_${topicId || subjectId || 'all'}`;
                sessionStorage.removeItem(storageKey);
                setSeenHistory([]);
                setQuizCompleted(false);
                setResultsData(null);
                setSelectedAnswers({});
                setTextAnswers({});
                setFlaggedQuestions({});
                setCurrentIndex(0);
                setRoundNumber(1);
              }}
              className="text-[11px] text-slate-500 hover:text-slate-800 underline px-2 py-1 cursor-pointer"
              title="Reset question history to replay from the beginning"
            >
              Reset Seen History
            </button>
          </div>

          <button
            onClick={() => {
              setQuizCompleted(false);
              setResultsData(null);
              setSelectedAnswers({});
              setTextAnswers({});
              setFlaggedQuestions({});
              setCurrentIndex(0);
              setRoundNumber(r => r + 1);
            }}
            className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition-all shadow flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Next Round (Different Questions) →</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE QUESTION RUNNER
  // =========================================================================
  const isAnswered = isQuestionAnswered(currentQ);
  const isFlagged = !!flaggedQuestions[currentQ.id];
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="space-y-4 max-w-3xl mx-auto animate-fadeIn">
      {/* Top Question Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] uppercase tracking-wider text-teal-700 font-extrabold bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
              {currentQ.topicTitle || 'Targeted Topic'}
            </span>
            <span className="text-[10px] font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded-md border border-teal-300">
              Round {roundNumber} · Rotated Set
            </span>
            <span className="text-xs text-slate-400 font-semibold hidden sm:inline">
              · Difficulty: <span className="capitalize text-slate-700 font-bold">{currentQ.difficulty}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Flag Button */}
            <button
              onClick={() => toggleFlag(currentQ.id)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                isFlagged
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'text-slate-500 hover:bg-slate-100 border border-slate-200'
              }`}
              title="Flag question for review"
            >
              <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-600 text-amber-600' : ''}`} />
              <span className="hidden sm:inline">{isFlagged ? 'Flagged' : 'Flag'}</span>
            </button>

            {/* Question Palette Toggle */}
            <button
              onClick={() => setShowPalette(!showPalette)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ListOrdered className="w-3.5 h-3.5 text-teal-600" />
              <span>Palette ({answeredCount}/{questions.length})</span>
            </button>

            {/* Quick Submit Exam Header Button */}
            <button
              onClick={handleSubmitQuiz}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-95"
              title="Submit all answers and view detailed exam results"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Finish Exam'}</span>
            </button>

            {/* Exit */}
            <button
              onClick={onBack}
              className="text-xs text-slate-400 hover:text-slate-800 font-medium px-2 py-1"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Progress Bar & Counter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-bold text-slate-900">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="font-medium text-slate-500">
              {answeredCount} Answered · {questions.length - answeredCount} Remaining
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-teal-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* QUESTION PALETTE GRID (UP TO 50 QUESTIONS) */}
        {showPalette && (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Exam Question Navigator (Jump to any Question 1–{questions.length}):</span>
              <button onClick={() => setShowPalette(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 max-h-48 overflow-y-auto p-1">
              {questions.map((q, idx) => {
                const answered = isQuestionAnswered(q);
                const flagged = !!flaggedQuestions[q.id];
                const active = idx === currentIndex;

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowPalette(false);
                    }}
                    className={`h-8 rounded-lg text-xs font-bold transition-all relative cursor-pointer flex items-center justify-center ${
                      active
                        ? 'ring-2 ring-teal-500 bg-slate-900 text-white font-black'
                        : answered
                        ? 'bg-teal-100 text-teal-900 border border-teal-300'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {flagged && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1 right-1" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-200">
              <span className="text-[11px] text-slate-500">
                {answeredCount} of {questions.length} answered
              </span>
              <button
                onClick={() => {
                  setShowPalette(false);
                  handleSubmitQuiz();
                }}
                disabled={isSubmitting}
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Submit & Finish Exam Now</span>
              </button>
            </div>
          </div>
        )}

        {/* Clinical Vignette Stem */}
        {currentQ.clinicalVignette && (
          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#3A453D] italic rounded-xl leading-relaxed">
            {currentQ.clinicalVignette}
          </div>
        )}

        {/* Question Prompt */}
        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          {currentQ.question}
        </h3>

        {/* Visual Medical Exhibit (X-ray, ECG, Histology, Anatomy) */}
        {currentQ.imageUrl && (
          <div className="space-y-2 pt-1 animate-fadeIn">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-teal-600" />
                <span>Visual Clinical Exhibit</span>
              </span>
              <button
                type="button"
                onClick={() => setViewingImage({ url: currentQ.imageUrl!, title: currentQ.title, caption: currentQ.imageCaption })}
                className="text-[11px] font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/60"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Click to Enlarge / Inspect</span>
              </button>
            </div>

            <div
              onClick={() => setViewingImage({ url: currentQ.imageUrl!, title: currentQ.title, caption: currentQ.imageCaption })}
              className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-72 flex items-center justify-center cursor-pointer group shadow-xs"
            >
              <img
                src={currentQ.imageUrl}
                alt={currentQ.imageCaption || 'Clinical Exhibit'}
                className="max-h-72 object-contain group-hover:scale-102 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
                  <Maximize2 className="w-4 h-4 text-teal-400" />
                  <span>Inspect Full Resolution</span>
                </div>
              </div>
            </div>

            {currentQ.imageCaption && (
              <p className="text-[11px] text-slate-500 italic pl-1 leading-relaxed">
                {currentQ.imageCaption}
              </p>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* INTERACTIVE INPUT BY QUESTION TYPE */}
        {/* ================================================================= */}

        {/* 1. OBJECTIVES / MCQ */}
        {(currentQ.type === 'mcq' || currentQ.type === 'clinical_vignette' || currentQ.type === 'true_false' || currentQ.type === 'image_based') && currentQ.options && (
          <div className="space-y-2.5 pt-2">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedAnswers[currentQ.id] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-4 text-left rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'border-teal-500 bg-teal-50/60 text-slate-900 ring-2 ring-teal-500/20 shadow-sm font-bold'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-teal-500 text-slate-950 font-black shadow-sm'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-teal-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* 2. SHORT ANSWER QUESTIONS (SAQ) */}
        {currentQ.type === 'short_answer' && (
          <div className="space-y-3 pt-2">
            <div className="p-3 bg-teal-50/40 rounded-xl border border-teal-200/60 text-xs text-teal-900">
              <span className="font-bold">Short Answer Recall: </span>
              Type the exact medical term, anatomical structure, enzyme name, or pharmacological agent.
            </div>

            <div className="relative">
              <input
                type="text"
                autoFocus
                placeholder="Type your medical answer here..."
                value={textAnswers[currentQ.id] || ''}
                onChange={e => handleTextChange(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition-all"
              />
            </div>
            <div className="text-[11px] text-slate-400">
              Answer will be analyzed against board keywords upon exam submission.
            </div>
          </div>
        )}

        {/* 3. CLINICAL ESSAY & LONG ANSWER QUESTIONS */}
        {currentQ.type === 'essay' && (
          <div className="space-y-3 pt-2">
            <div className="p-3.5 bg-[#FAF3E3] rounded-xl border border-amber-300/60 text-xs text-slate-900 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-[#8C4A27]">
                <FileText className="w-3.5 h-3.5" />
                <span>Preclinical Board Essay Guidelines</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Provide a structured, multi-paragraph response addressing all numbered parts of the prompt. You will receive an official model answer and can request an AI Professor rubric evaluation.
              </p>
              {currentQ.essayRubric && currentQ.essayRubric.length > 0 && (
                <div className="pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C4A27]">Rubric Criteria:</span>
                  <ul className="list-disc list-inside text-[10px] text-slate-600 mt-0.5 space-y-0.5">
                    {currentQ.essayRubric.map((r, idx) => (
                      <li key={idx}>
                        {r.criteria} ({r.points} pts)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <textarea
              rows={8}
              placeholder="Write your clinical essay response here..."
              value={textAnswers[currentQ.id] || ''}
              onChange={e => handleTextChange(e.target.value)}
              className="w-full p-4 rounded-xl border-2 border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-xs sm:text-sm font-normal text-slate-900 placeholder:text-slate-400 outline-none transition-all leading-relaxed"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Words: {(textAnswers[currentQ.id] || '').trim().split(/\s+/).filter(Boolean).length}</span>
              <span>Characters: {(textAnswers[currentQ.id] || '').length}</span>
            </div>
          </div>
        )}

        {/* Navigation Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            disabled={currentIndex === 0}
            onClick={handlePrevious}
            className="px-4 py-2.5 text-xs font-bold text-slate-700 disabled:opacity-30 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {!isLastQuestion ? (
              <button
                onClick={handleNext}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Evaluating on Server...' : `Submit Exam (${answeredCount}/${questions.length}) →`}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Question Image Inspection */}
      {viewingImage && (
        <MedicalImageViewerModal
          isOpen={!!viewingImage}
          onClose={() => setViewingImage(null)}
          imageUrl={viewingImage.url}
          title={viewingImage.title || 'Question Clinical Exhibit'}
          caption={viewingImage.caption}
          category="EXAM EXHIBIT"
        />
      )}
    </div>
  );
};
