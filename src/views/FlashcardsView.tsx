import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Flashcard } from '../types/index.ts';
import { AiFlashcardGeneratorModal } from '../components/AiFlashcardGeneratorModal.tsx';
import {
  Sparkles,
  Plus,
  RotateCw,
  CheckCircle,
  Brain,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Zap,
  RotateCcw,
  Grid,
  Maximize2,
  Clock,
  Play,
  Pause
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePomodoro } from '../context/PomodoroContext.tsx';

export const FlashcardsView: React.FC = () => {
  const { user, awardXp } = useAuth();
  const pomodoro = usePomodoro();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filter, setFilter] = useState<'all' | 'mastered' | 'learning' | 'needs_review' | 'ai_generated'>('all');
  const [viewMode, setViewMode] = useState<'study' | 'grid'>('study');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newPearl, setNewPearl] = useState('');
  const [newSubject, setNewSubject] = useState('Anatomy');

  const [deckStats, setDeckStats] = useState({
    total: 0,
    mastered: 0,
    learning: 0,
    needsReview: 0
  });

  const fetchCards = async (selectedFilter = filter) => {
    try {
      setLoading(true);
      const url = selectedFilter === 'all' ? '/api/flashcards' : `/api/flashcards?filter=${selectedFilter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setFlashcards(data.flashcards || []);
        if (data.stats) setDeckStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching cards:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards(filter);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionCompleted(false);
  }, [filter]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAiModalOpen || isManualAddOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped(prev => !prev);
      } else if (e.key === '1') {
        e.preventDefault();
        handleRate('hard');
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate('medium');
      } else if (e.key === '3') {
        e.preventDefault();
        handleRate('easy');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isFlipped, flashcards, isAiModalOpen, isManualAddOpen]);

  const currentCard = flashcards[currentIndex];

  const handleRate = async (rating: 'easy' | 'medium' | 'hard') => {
    if (!currentCard) return;

    try {
      const res = await fetch(`/api/flashcards/${currentCard.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.stats) setDeckStats(data.stats);
      }

      setIsFlipped(false);
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setSessionCompleted(true);
        try {
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } catch {}

        if (user?.id) {
          await awardXp(15, { actionLabel: 'save your flashcard session XP' });
        }
        await fetch('/api/flashcards/session-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            cardsReviewed: flashcards.length
          })
        }).catch(() => undefined);
      }
    } catch (err) {
      console.error('Error rating flashcard:', err);
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < flashcards.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const handleDeleteCard = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);

    try {
      const res = await fetch(`/api/flashcards/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchCards();
        if (currentIndex >= flashcards.length - 1) {
          setCurrentIndex(Math.max(0, flashcards.length - 2));
        }
      }
    } catch (err) {
      console.error('Error deleting card:', err);
    }
  };

  const handleCreateManualCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront || !newBack) return;

    try {
      const res = await fetch('/api/flashcards/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          subjectName: newSubject,
          topicTitle: 'Personal Deck',
          front: newFront,
          back: newBack,
          highYieldFact: newPearl,
          conceptTag: newSubject
        })
      });

      if (res.ok) {
        setNewFront('');
        setNewBack('');
        setNewPearl('');
        setIsManualAddOpen(false);
        await fetchCards();
      }
    } catch (err) {
      console.error('Error creating manual card:', err);
    }
  };

  const masteredPercentage =
    deckStats.total > 0 ? Math.round((deckStats.mastered / deckStats.total) * 100) : 0;

  return (
    <div className="space-y-5 pb-20 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
        <div>
          <span className="text-[11px] uppercase font-bold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wider">
            Active Recall · Spaced Repetition
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            Flashcard Deck
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
            Review high-yield medical pearls using spaced repetition.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 min-h-[44px] py-1.5 rounded-xl bg-[#0F172A] text-white text-xs">
            <button
              type="button"
              onClick={pomodoro.toggleExpanded}
              className="flex items-center gap-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
              title="Open Focus Timer"
            >
              <Clock className="w-3.5 h-3.5 text-[#93C5FD]" />
              <span className="font-mono font-bold">
                {String(Math.floor(pomodoro.timeLeft / 60)).padStart(2, '0')}:
                {String(pomodoro.timeLeft % 60).padStart(2, '0')}
              </span>
            </button>
            <button
              type="button"
              onClick={pomodoro.isRunning ? pomodoro.pauseTimer : pomodoro.startTimer}
              className="p-1 rounded hover:bg-white/10 text-[#93C5FD] cursor-pointer"
            >
              {pomodoro.isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 bg-[#0F172A] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span>Generate With AI</span>
          </button>
          <button
            type="button"
            onClick={() => setIsManualAddOpen(true)}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* Mastery Metric Bar */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] dark:border-[#334155] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] uppercase tracking-wider">
              Deck Mastery Progress
            </h4>
            <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
              Cards rated Easy advance to Mastered; Hard cards return sooner.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="font-black text-[#0F172A] dark:text-[#F1F5F9] text-sm">{masteredPercentage}%</span>{' '}
              <span className="text-[10px] text-[#475569] dark:text-[#9AA89D]">Mastered</span>
            </div>
            <span className="font-black text-[#1D4ED8] dark:text-[#60A5FA]">+15 XP / session</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="w-full bg-[#EFF6FF] dark:bg-[#1E293B] h-2.5 rounded-full overflow-hidden flex">
            <div
              className="bg-[#1D4ED8] h-full transition-all duration-300"
              style={{ width: `${(deckStats.mastered / (deckStats.total || 1)) * 100}%` }}
            />
            <div
              className="bg-[#D97706] h-full transition-all duration-300"
              style={{ width: `${(deckStats.learning / (deckStats.total || 1)) * 100}%` }}
            />
            <div
              className="bg-[#8C4A27] h-full transition-all duration-300"
              style={{ width: `${(deckStats.needsReview / (deckStats.total || 1)) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569] dark:text-[#94A3B8]">
            <span>{deckStats.mastered} Mastered</span>
            <span>{deckStats.learning} In Progress</span>
            <span>{deckStats.needsReview} Needs Review</span>
            <span>Total: {deckStats.total}</span>
          </div>
        </div>
      </div>

      {/* Filters & View Mode */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EFF6FF] dark:bg-[#1E293B] rounded-xl overflow-x-auto">
          {[
            { id: 'all', label: `All (${deckStats.total})` },
            { id: 'learning', label: `Learning (${deckStats.learning})` },
            { id: 'mastered', label: `Mastered (${deckStats.mastered})` },
            { id: 'needs_review', label: `Review (${deckStats.needsReview})` },
            { id: 'ai_generated', label: 'AI Decks' }
          ].map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id as typeof filter)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === item.id
                  ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] font-bold shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFF6FF] dark:bg-[#1E293B] rounded-xl self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('study')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              viewMode === 'study'
                ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] font-bold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Study</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] font-bold shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-14 text-center border border-[#E2E8F0] dark:border-[#334155]">
          <div className="w-9 h-9 border-4 border-[#1D4ED8] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] font-semibold mt-3">Loading flashcards...</p>
        </div>
      ) : flashcards.length === 0 ? (
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-10 text-center border border-[#E2E8F0] dark:border-[#334155] space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] mx-auto flex items-center justify-center">
            <Brain className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">No Cards in This Category</h4>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto mt-1">
              Generate flashcards with AI on any topic or add your own custom cards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="min-h-[44px] px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Cards with AI</span>
          </button>
        </div>
      ) : viewMode === 'study' ? (
        <div className="space-y-5">
          {sessionCompleted ? (
            <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-8 border border-[#E2E8F0] dark:border-[#334155] text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A2B] text-[#1D4ED8] dark:text-[#60A5FA] mx-auto flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9]">
                  Session Complete!
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto mt-1">
                  All cards reviewed and spaced repetition intervals updated.
                </p>
              </div>
              <div className="p-4 bg-[#EFF6FF] dark:bg-[#1E293B] rounded-2xl border border-[#BFDBFE] dark:border-[#334155] max-w-sm mx-auto flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A] dark:text-[#DBEAFE]">Session Reward</span>
                <span className="font-black text-[#1D4ED8] dark:text-[#93C5FD] flex items-center gap-1">
                  <Zap className="w-4 h-4 fill-current" /> +15 XP
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSessionCompleted(false);
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                  className="min-h-[44px] px-5 py-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Review Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate New Cards</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs px-1 text-[#475569] dark:text-[#94A3B8]">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Card {currentIndex + 1} / {flashcards.length}
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                    {currentCard?.subjectName}
                  </span>
                </div>
                <span className="text-[11px] font-semibold">
                  {currentCard?.mastered
                    ? 'Mastered'
                    : currentCard?.rating === 'hard'
                    ? 'Needs Review'
                    : `${currentCard?.repetitions || 0} Reviews`}
                </span>
              </div>

              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className={`min-h-[290px] sm:min-h-[340px] rounded-3xl p-6 sm:p-10 border-2 transition-all flex flex-col justify-between cursor-pointer select-none text-center ${
                  isFlipped
                    ? 'bg-[#EFF6FF] dark:bg-[#1D2B22] border-[#1D4ED8] dark:border-[#3B82F6]'
                    : 'bg-white dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider">
                  <span>{isFlipped ? 'Answer & Reasoning' : 'Prompt'}</span>
                  <span className="text-[#1D4ED8] dark:text-[#60A5FA] flex items-center gap-1 font-semibold">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Flip</span>
                  </span>
                </div>

                <div className="my-auto py-5">
                  {!isFlipped ? (
                    <div className="space-y-2.5 max-w-xl mx-auto">
                      <h3 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                        {currentCard?.front}
                      </h3>
                      <p className="text-xs text-[#475569] dark:text-[#9AA89D]">
                        Tap card or press Space to reveal answer
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-xl mx-auto">
                      <h3 className="text-base sm:text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                        {currentCard?.back}
                      </h3>
                      {currentCard?.highYieldFact && (
                        <div className="p-3.5 bg-[#FEF8EB] dark:bg-[#262118] rounded-xl border border-[#F3DFB6] dark:border-[#4A3B22] text-xs text-[#78350F] dark:text-[#FDE68A] flex items-start gap-2 text-left">
                          <Sparkles className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-bold">Clinical Pearl: </strong>
                            <span>{currentCard.highYieldFact}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#475569] dark:text-[#9AA89D] border-t border-[#E2E8F0]/60 dark:border-[#334155] pt-3">
                  <span className="truncate">{currentCard?.topicTitle}</span>
                  <span>{isFlipped ? 'Rate difficulty below' : 'Tap to flip'}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleRate('hard')}
                  className="min-h-[58px] p-3 rounded-2xl border border-[#E8C5B5] dark:border-[#5E3023] bg-[#FDF2EE] dark:bg-[#2B1914] text-[#8C4A27] dark:text-[#F4A261] flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <span className="text-xs font-bold">Hard</span>
                  <span className="text-[10px] opacity-80 mt-0.5">1 day</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRate('medium')}
                  className="min-h-[58px] p-3 rounded-2xl border border-[#F3DFB6] dark:border-[#5C461B] bg-[#FEF8EB] dark:bg-[#292111] text-[#92400E] dark:text-[#FCD34D] flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <span className="text-xs font-bold">Medium</span>
                  <span className="text-[10px] opacity-80 mt-0.5">3 days</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRate('easy')}
                  className="min-h-[58px] p-3 rounded-2xl border border-[#BFDBFE] dark:border-[#2E4D3B] bg-[#EFF6FF] dark:bg-[#192D22] text-[#0F172A] dark:text-[#93C5FD] flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <span className="text-xs font-bold">Easy</span>
                  <span className="text-[10px] opacity-80 mt-0.5">Mastered</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={handlePrev}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] disabled:opacity-40 hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  type="button"
                  disabled={currentIndex === flashcards.length - 1}
                  onClick={handleNext}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] disabled:opacity-40 hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {flashcards.map((c, i) => (
            <div
              key={c.id}
              className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-[#E2E8F0] dark:border-[#334155] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#1D4ED8] dark:text-[#60A5FA]">{c.subjectName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#475569] dark:text-[#9AA89D] font-semibold">
                      {c.mastered ? 'Mastered' : c.rating === 'hard' ? 'Review' : 'Learning'}
                    </span>
                    <button
                      type="button"
                      onClick={e => handleDeleteCard(c.id, e)}
                      className={`min-h-[34px] px-2 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 ${
                        confirmDeleteId === c.id
                          ? 'bg-[#8C4A27] text-white'
                          : 'text-[#475569] hover:text-[#8C4A27]'
                      }`}
                      title="Delete card"
                    >
                      {confirmDeleteId === c.id ? <span>Confirm?</span> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-snug">
                  {c.front}
                </h4>

                <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed bg-[#F8FAFC] dark:bg-[#1E293B] p-3 rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
                  {c.back}
                </p>

                {c.highYieldFact && (
                  <div className="text-[11px] text-[#92400E] dark:text-[#FDE68A] bg-[#FEF8EB] dark:bg-[#262118] p-2.5 rounded-lg border border-[#F3DFB6] dark:border-[#4A3B22]">
                    <strong>Pearl:</strong> {c.highYieldFact}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#E2E8F0]/60 dark:border-[#334155] flex items-center justify-between text-[11px] text-[#475569] dark:text-[#9AA89D]">
                <span className="truncate">{c.topicTitle}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIndex(i);
                    setViewMode('study');
                  }}
                  className="text-[#1D4ED8] dark:text-[#60A5FA] font-bold hover:underline cursor-pointer"
                >
                  Study →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AiFlashcardGeneratorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onCardsGenerated={async () => {
          await fetchCards('all');
          setFilter('all');
          setCurrentIndex(0);
          setViewMode('study');
        }}
      />

      {isManualAddOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl max-w-md w-full border border-[#E2E8F0] dark:border-[#334155] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0F172A] dark:text-[#F1F5F9]">Create Flashcard</h3>
              <button
                type="button"
                onClick={() => setIsManualAddOpen(false)}
                className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleCreateManualCard} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Subject</label>
                <select
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="Anatomy">Anatomy</option>
                  <option value="Physiology">Physiology</option>
                  <option value="Medical Biochemistry">Medical Biochemistry</option>
                  <option value="Pharmacology">Pharmacology</option>
                  <option value="Pathology">Pathology</option>
                  <option value="Histology">Histology</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Front</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Question or clinical prompt..."
                  value={newFront}
                  onChange={e => setNewFront(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">Back</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Answer and explanation..."
                  value={newBack}
                  onChange={e => setNewBack(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
                  Clinical Pearl (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Mnemonic or key takeaway..."
                  value={newPearl}
                  onChange={e => setNewPearl(e.target.value)}
                  className="w-full min-h-[44px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsManualAddOpen(false)}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#475569] rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
                >
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
