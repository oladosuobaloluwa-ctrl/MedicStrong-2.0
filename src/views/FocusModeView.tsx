import React, { useState, useEffect } from 'react';
import { usePomodoro, AmbientSoundType } from '../context/PomodoroContext.tsx';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  Headphones,
  Maximize2,
  Minimize2,
  Target,
  Flame,
  Clock,
  Award,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Layers,
  Sparkles,
  Coffee,
  Brain,
  NotebookPen,
  X
} from 'lucide-react';

interface Props {
  onNavigateTab: (tab: string) => void;
}

const FOCUS_NOTES_KEY = 'medicstrong_focus_notes_v1';

const STUDY_PRESETS = [
  { id: 'Gross Anatomy (2,000 Qs)', label: 'Gross Anatomy', targetTab: 'past-questions' },
  { id: 'Physiology (1,500 Qs)', label: 'Physiology', targetTab: 'past-questions' },
  { id: 'Biochemistry (1,500 Qs)', label: 'Biochemistry', targetTab: 'past-questions' },
  { id: '3D Anatomical Atlas', label: '3D Atlas', targetTab: 'atlas' },
  { id: 'Flashcards Recall', label: 'Flashcards', targetTab: 'flashcards' },
  { id: 'Preclinical Curriculum', label: 'Curriculum', targetTab: 'learn' }
];

export const FocusModeView: React.FC<Props> = ({ onNavigateTab }) => {
  const {
    mode,
    timeLeft,
    totalDuration,
    isRunning,
    currentCycle,
    completedPomodorosToday,
    totalFocusMinutesToday,
    durations,
    soundEnabled,
    ambientSound,
    activeTopicTag,
    sessionGoal,
    lastRewardBanner,
    startTimer,
    startFocus25Session,
    pauseTimer,
    resetTimer,
    skipInterval,
    setMode,
    setDurations,
    setSoundEnabled,
    setAmbientSound,
    setActiveTopicTag,
    setSessionGoal,
    clearRewardBanner
  } = usePomodoro();

  const [isZenOpen, setIsZenOpen] = useState(false);
  const [scratchNotes, setScratchNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(FOCUS_NOTES_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FOCUS_NOTES_KEY, scratchNotes);
    } catch {}
  }, [scratchNotes]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressPercent = totalDuration > 0 ? (timeLeft / totalDuration) * 100 : 0;
  const circumference = 2 * Math.PI * 52; // r = 52 -> ~326.73
  const strokeDashoffset = circumference - (circumference * (100 - progressPercent)) / 100;

  const isFocus = mode === 'focus';
  const modeMeta = {
    focus: {
      title: `${durations.focus}-Minute Deep Focus Session`,
      subtitle: 'Zero distractions · Single medical subject block · +15 XP on completion',
      ring: 'stroke-[#3B82F6]',
      badge: 'bg-[#1D4ED8] text-white',
      btn: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
      shortLabel: 'Deep Focus'
    },
    shortBreak: {
      title: `${durations.shortBreak}-Minute Short Break`,
      subtitle: 'Hydrate, stretch, and rest your eyes before the next 25-minute block',
      ring: 'stroke-[#F59E0B]',
      badge: 'bg-[#B45309] text-white',
      btn: 'bg-[#B45309] hover:bg-[#92400E] text-white',
      shortLabel: 'Short Break'
    },
    longBreak: {
      title: `${durations.longBreak}-Minute Long Recovery`,
      subtitle: '4 focus blocks completed — consolidate recall before restarting',
      ring: 'stroke-[#10B981]',
      badge: 'bg-[#047857] text-white',
      btn: 'bg-[#047857] hover:bg-[#065F46] text-white',
      shortLabel: 'Long Break'
    }
  }[mode];

  const handleEnsure25AndStart = () => {
    if (durations.focus !== 25) {
      setDurations({ focus: 25, shortBreak: 5, longBreak: 15 });
    }
    if (!isFocus) {
      startFocus25Session(activeTopicTag || undefined);
    } else if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const ambientOptions: { id: AmbientSoundType; label: string }[] = [
    { id: 'off', label: 'Silent' },
    { id: 'brown', label: 'Brown Noise' },
    { id: 'rain', label: 'Soft Rain' }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fadeIn">
      {/* Completion Reward Banner */}
      {lastRewardBanner && (
        <div className="bg-emerald-950/90 text-emerald-100 border border-emerald-500/40 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3 text-xs sm:text-sm font-bold">
            <Award className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{lastRewardBanner}</span>
          </div>
          <button
            type="button"
            onClick={clearRewardBanner}
            aria-label="Dismiss reward banner"
            className="p-1.5 rounded-lg hover:bg-white/10 text-emerald-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Two-Column Focus Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Core 25-Minute Focus Timer Card */}
        <section className="lg:col-span-7 bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 border border-[#1E293B] shadow-lg space-y-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 rounded-xl text-[11px] font-black uppercase tracking-wider ${modeMeta.badge}`}>
                  25m Focus Mode
                </span>
                <span className="text-xs font-mono text-[#93C5FD]">
                  Cycle {currentCycle} of 4
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white">
                {modeMeta.title}
              </h1>
              <p className="text-xs text-[#CBD5E1]">{modeMeta.subtitle}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
                className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-white/10 border-white/15 text-[#93C5FD] hover:bg-white/15'
                    : 'bg-black/25 border-white/10 text-[#64748B] hover:text-white'
                }`}
                title={soundEnabled ? 'Completion chime ON' : 'Completion chime OFF'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsZenOpen(true)}
                className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Open distraction-free fullscreen overlay"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Zen Screen</span>
              </button>
            </div>
          </div>

          {/* Session Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0B1120] rounded-2xl border border-[#1E293B]">
            <button
              type="button"
              onClick={() => {
                if (durations.focus !== 25) setDurations({ focus: 25 });
                setMode('focus');
              }}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'focus' ? 'bg-[#1D4ED8] text-white' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Focus (25m)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('shortBreak')}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'shortBreak' ? 'bg-[#B45309] text-white' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Short ({durations.shortBreak}m)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('longBreak')}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'longBreak' ? 'bg-[#047857] text-white' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Long ({durations.longBreak}m)</span>
            </button>
          </div>

          {/* Circular Countdown Clock */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className="stroke-[#1E293B]"
                  strokeWidth="7"
                  fill="transparent"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className={`${modeMeta.ring} transition-all duration-1000`}
                  strokeWidth="7"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span className="font-mono tabular-nums text-5xl sm:text-6xl font-black tracking-tight text-white">
                  {formattedTime}
                </span>
                <span className="text-xs font-bold text-[#93C5FD] mt-1.5 uppercase tracking-wider">
                  {isRunning ? 'Session Active' : modeMeta.shortLabel}
                </span>
                {activeTopicTag && (
                  <span className="mt-2 px-2.5 py-0.5 rounded-lg bg-[#1E293B] border border-[#334155] text-[11px] font-semibold text-[#E2E8F0] max-w-[165px] truncate">
                    {activeTopicTag}
                  </span>
                )}
              </div>
            </div>

            {/* 4-Cycle Progress Indicator */}
            <div className="flex items-center gap-2.5 mt-4">
              <span className="text-xs font-semibold text-[#94A3B8]">4-Block Protocol:</span>
              {Array.from({ length: 4 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    idx + 1 === currentCycle
                      ? 'bg-[#3B82F6] ring-2 ring-[#60A5FA]/40'
                      : idx + 1 < currentCycle
                      ? 'bg-[#1D4ED8]'
                      : 'bg-[#1E293B] border border-[#334155]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetTimer}
              className="min-h-[48px] px-4 rounded-2xl bg-[#1E293B] hover:bg-[#334155] text-[#CBD5E1] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Reset current interval"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleEnsure25AndStart}
              className={`min-h-[50px] px-8 rounded-2xl font-black text-sm inline-flex items-center gap-2 transition-colors cursor-pointer active:scale-95 ${modeMeta.btn}`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isFocus ? 'Start 25m Focus' : 'Start Focus'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={skipInterval}
              className="min-h-[48px] px-4 rounded-2xl bg-[#1E293B] hover:bg-[#334155] text-[#CBD5E1] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Complete / Skip interval"
            >
              <SkipForward className="w-4 h-4" />
              <span>Next</span>
            </button>
          </div>

          {/* Ambient Audio Bar */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#CBD5E1]">
              <Headphones className="w-4 h-4 text-[#60A5FA]" />
              <span>Ambient Study Audio:</span>
            </div>
            <div className="flex items-center gap-1.5">
              {ambientOptions.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAmbientSound(opt.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    ambientSound === opt.id
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#1E293B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Study Target, Stats & Scratchpad */}
        <section className="lg:col-span-5 space-y-5">
          {/* Today's Focus Telemetry */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-[#E2E8F0] dark:border-[#1E293B] text-center">
              <div className="flex items-center justify-center gap-1 text-[#1D4ED8] dark:text-[#60A5FA] font-black text-xl tabular-nums">
                <CheckCircle2 className="w-4 h-4" />
                <span>{completedPomodorosToday}</span>
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                25m Blocks Today
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-[#E2E8F0] dark:border-[#1E293B] text-center">
              <div className="flex items-center justify-center gap-1 text-[#F59E0B] font-black text-xl tabular-nums">
                <Clock className="w-4 h-4" />
                <span>{totalFocusMinutesToday}m</span>
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                Deep Study Time
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-4 border border-[#E2E8F0] dark:border-[#1E293B] text-center">
              <div className="flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400 font-black text-xl tabular-nums">
                <Flame className="w-4 h-4" />
                <span>+15</span>
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                XP Per Session
              </div>
            </div>
          </div>

          {/* Session Subject & Goal Setup */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <h2 className="text-sm font-black text-[#0F172A] dark:text-[#F8FAFC]">
                25-Minute Session Target
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STUDY_PRESETS.map(preset => {
                const selected = activeTopicTag === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActiveTopicTag(selected ? null : preset.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="focus-session-goal"
                className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] block"
              >
                What will you finish in this 25 minutes?
              </label>
              <input
                id="focus-session-goal"
                type="text"
                value={sessionGoal}
                onChange={e => setSessionGoal(e.target.value)}
                placeholder="e.g. Answer 30 UI & UNILORIN Anatomy viva questions..."
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            {/* Jump directly into study tools while timer keeps counting */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (!isRunning) startFocus25Session(activeTopicTag || 'MBBS Past Questions');
                  onNavigateTab('past-questions');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Solve Past Questions</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isRunning) startFocus25Session(activeTopicTag || 'Preclinical Curriculum');
                  onNavigateTab('learn');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open Curriculum</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isRunning) startFocus25Session('3D Anatomical Atlas');
                  onNavigateTab('atlas');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <span>3D Atlas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isRunning) startFocus25Session('Flashcards Recall');
                  onNavigateTab('flashcards');
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                <span>Flashcards</span>
              </button>
            </div>
          </div>

          {/* Active Recall Scratchpad */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 border border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NotebookPen className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <h2 className="text-sm font-black text-[#0F172A] dark:text-[#F8FAFC]">
                  Quick Recall Scratchpad
                </h2>
              </div>
              {scratchNotes.trim() && (
                <button
                  type="button"
                  onClick={() => setScratchNotes('')}
                  className="text-[11px] font-bold text-[#64748B] hover:text-red-500 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={scratchNotes}
              onChange={e => setScratchNotes(e.target.value)}
              placeholder="Write high-yield mnemonics, nerve roots, or weak exam points you want to revisit during your 5-minute break..."
              className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs text-[#0F172A] dark:text-[#F8FAFC] p-3 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
        </section>
      </div>

      {/* Distraction-Free Fullscreen Zen Overlay */}
      {isZenOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B1120] text-white flex flex-col items-center justify-between p-6 sm:p-10 animate-fadeIn">
          <div className="w-full max-w-4xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-xl bg-[#1D4ED8] text-xs font-black uppercase tracking-wider">
                {modeMeta.shortLabel}
              </span>
              {activeTopicTag && (
                <span className="text-xs font-semibold text-[#93C5FD] truncate max-w-[240px]">
                  {activeTopicTag}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsZenOpen(false)}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Exit Zen View</span>
            </button>
          </div>

          <div className="flex flex-col items-center text-center space-y-6 my-auto">
            {sessionGoal && (
              <p className="text-sm sm:text-base font-semibold text-[#CBD5E1] max-w-lg">
                Target: <span className="text-white">{sessionGoal}</span>
              </p>
            )}

            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className="stroke-[#1E293B]"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className={`${modeMeta.ring} transition-all duration-1000`}
                  strokeWidth="6"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="absolute font-mono tabular-nums text-6xl sm:text-7xl font-black tracking-tight text-white">
                {formattedTime}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetTimer}
                className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#1E293B] hover:bg-[#334155] flex items-center justify-center cursor-pointer"
                title="Reset 25:00"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleEnsure25AndStart}
                className={`min-h-[52px] px-10 rounded-2xl font-black text-base inline-flex items-center gap-2 cursor-pointer ${modeMeta.btn}`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-5 h-5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>Start 25m Session</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={skipInterval}
                className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#1E293B] hover:bg-[#334155] flex items-center justify-center cursor-pointer"
                title="Skip to next phase"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Headphones className="w-4 h-4 text-[#60A5FA]" />
            {ambientOptions.map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAmbientSound(opt.id)}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                  ambientSound === opt.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#1E293B] text-[#94A3B8] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
