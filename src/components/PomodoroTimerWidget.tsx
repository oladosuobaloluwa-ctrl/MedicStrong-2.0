import React, { useState } from 'react';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  Settings,
  Minimize2,
  Sparkles,
  Coffee,
  Brain
} from 'lucide-react';

interface Props {
  variant?: 'floating' | 'inline' | 'compact';
  onNavigateStudy?: () => void;
}

export const PomodoroTimerWidget: React.FC<Props> = ({ variant = 'floating' }) => {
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
    activeTopicTag,
    isExpanded,
    isFloatingVisible,
    startTimer,
    pauseTimer,
    resetTimer,
    skipInterval,
    setMode,
    setDurations,
    setSoundEnabled,
    setIsExpanded,
    toggleExpanded
  } = usePomodoro();

  const [showSettings, setShowSettings] = useState(false);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressPercent = totalDuration > 0 ? (timeLeft / totalDuration) * 100 : 0;
  const strokeDashoffset = 283 - (283 * (100 - progressPercent)) / 100;

  const modeColors = {
    focus: {
      accent: 'text-[#60A5FA]',
      badge: 'bg-[#1D4ED8]/30 text-[#DBEAFE] border border-[#3B82F6]/40',
      ring: 'stroke-[#3B82F6]',
      btn: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
      label: 'Deep Focus'
    },
    shortBreak: {
      accent: 'text-[#FBBF24]',
      badge: 'bg-[#B45309]/30 text-[#FEF3C7] border border-[#F59E0B]/40',
      ring: 'stroke-[#F59E0B]',
      btn: 'bg-[#B45309] hover:bg-[#92400E] text-white',
      label: 'Short Break'
    },
    longBreak: {
      accent: 'text-[#E07A5F]',
      badge: 'bg-[#8C4A27]/35 text-[#FAF5F0] border border-[#E07A5F]/40',
      ring: 'stroke-[#E07A5F]',
      btn: 'bg-[#8C4A27] hover:bg-[#723B1E] text-white',
      label: 'Long Rest'
    }
  };

  const currentColor = modeColors[mode];

  const handleApplyPreset = (focus: number, shortB: number, longB: number) => {
    setDurations({ focus, shortBreak: shortB, longBreak: longB });
    setShowSettings(false);
  };

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F172A] text-[#F1F5F9] border border-[#334155]">
        <button
          type="button"
          onClick={toggleExpanded}
          className="flex items-center gap-2 hover:text-[#60A5FA] transition-colors cursor-pointer min-h-[36px]"
          title="Open Focus Timer"
        >
          <span
            className={`inline-flex rounded-full h-2 w-2 ${
              isRunning ? 'bg-[#3B82F6]' : 'bg-[#6B705C]'
            }`}
          />
          <span className="font-mono tabular-nums font-bold text-xs">{formattedTime}</span>
          <span className="text-[11px] font-medium text-[#94A3B8]">
            {mode === 'focus' ? 'Focus' : 'Break'}
          </span>
        </button>

        <button
          type="button"
          onClick={isRunning ? pauseTimer : startTimer}
          className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#60A5FA] transition-colors cursor-pointer"
          title={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="bg-[#0F172A] rounded-2xl p-5 text-[#F1F5F9] border border-[#334155] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1D4ED8]/30 text-[#60A5FA] flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#60A5FA]">Medical Focus Session</h4>
              <p className="text-[11px] text-[#94A3B8]">
                {activeTopicTag ? `Studying: ${activeTopicTag}` : 'Preclinical Spaced Study Block'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode('focus')}
              className={`px-3 min-h-[36px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'focus'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#1E293B] text-[#94A3B8] hover:text-white'
              }`}
            >
              Focus ({durations.focus}m)
            </button>
            <button
              type="button"
              onClick={() => setMode('shortBreak')}
              className={`px-3 min-h-[36px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'shortBreak'
                  ? 'bg-[#B45309] text-white'
                  : 'bg-[#1E293B] text-[#94A3B8] hover:text-white'
              }`}
            >
              Break ({durations.shortBreak}m)
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0B1120] p-4 rounded-xl border border-[#334155]">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="stroke-[#1E293B]"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className={`${currentColor.ring} transition-all duration-1000`}
                  strokeWidth="8"
                  strokeDasharray="283"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="absolute font-mono tabular-nums font-bold text-xs text-white">
                {formattedTime}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tabular-nums text-white">{formattedTime}</span>
                <span className="text-xs font-medium text-[#94A3B8]">· {currentColor.label}</span>
              </div>
              <p className="text-xs text-[#9AA89E] mt-0.5 tabular-nums">
                Cycle {currentCycle} of 4 · {completedPomodorosToday} done today
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={isRunning ? pauseTimer : startTimer}
              className={`flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${currentColor.btn}`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={skipInterval}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
              title="Skip Interval"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isFloatingVisible) return null;

  return (
    <>
      {!isExpanded && (
        <div
          onClick={toggleExpanded}
          className="hidden sm:flex fixed bottom-6 right-6 z-40 bg-[#0F172A]/95 hover:bg-[#0F172A] backdrop-blur-md text-[#F1F5F9] px-3.5 py-2.5 rounded-2xl shadow-xl border border-[#334155] items-center gap-3 cursor-pointer transition-transform hover:scale-[1.02]"
          title="Click to open Study Focus Timer"
        >
          <div className="relative w-7 h-7 flex items-center justify-center">
            <svg className="w-7 h-7 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-[#334155]"
                strokeWidth="12"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                className={`${currentColor.ring} transition-all duration-1000`}
                strokeWidth="12"
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono tabular-nums font-bold text-sm text-[#F1F5F9]">
                {formattedTime}
              </span>
              <span className="text-[11px] text-[#60A5FA] font-semibold">
                {mode === 'focus' ? 'Focus' : 'Break'}
              </span>
            </div>
            <div className="text-[10px] text-[#9AA89E] tabular-nums">
              {isRunning ? 'Running' : 'Paused'} · {completedPomodorosToday} done
            </div>
          </div>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              if (isRunning) pauseTimer();
              else startTimer();
            }}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#60A5FA] transition-colors cursor-pointer"
            title={isRunning ? 'Pause' : 'Start'}
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>
        </div>
      )}

      {isExpanded && (
        <div className="fixed inset-0 z-50 bg-[#0B1120]/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-[#0F172A] text-[#F1F5F9] rounded-t-3xl sm:rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#334155] space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#334155] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F1F5F9]">Focus Study Timer</h3>
                <p className="text-xs text-[#9AA89E]">Spaced preclinical focus intervals</p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    soundEnabled ? 'text-[#60A5FA] hover:bg-[#1E293B]' : 'text-[#6B705C] hover:bg-[#1E293B]'
                  }`}
                  title={soundEnabled ? 'Chime enabled' : 'Chime muted'}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                  title="Configure intervals"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                  title="Minimize timer"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showSettings && (
              <div className="p-3 bg-[#0B1120] rounded-2xl border border-[#334155] space-y-3 text-xs">
                <div className="flex items-center justify-between font-bold text-[#CBD5CE]">
                  <span>Interval Presets</span>
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="min-h-[32px] min-w-[32px] text-[#9AA89E] hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(25, 5, 15)}
                    className="p-2.5 min-h-[48px] rounded-xl bg-[#1E293B] hover:bg-[#334155] text-center font-bold text-xs cursor-pointer"
                  >
                    25 / 5m
                    <span className="block text-[10px] text-[#9AA89E] font-normal">Classic</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(45, 10, 20)}
                    className="p-2.5 min-h-[48px] rounded-xl bg-[#1E293B] hover:bg-[#334155] text-center font-bold text-xs cursor-pointer"
                  >
                    45 / 10m
                    <span className="block text-[10px] text-[#9AA89E] font-normal">Exam Prep</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(50, 10, 25)}
                    className="p-2.5 min-h-[48px] rounded-xl bg-[#1E293B] hover:bg-[#334155] text-center font-bold text-xs cursor-pointer"
                  >
                    50 / 10m
                    <span className="block text-[10px] text-[#9AA89E] font-normal">Deep Block</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center p-1 bg-[#0B1120] rounded-xl border border-[#334155]">
              <button
                type="button"
                onClick={() => setMode('focus')}
                className={`flex-1 min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  mode === 'focus' ? 'bg-[#1D4ED8] text-white' : 'text-[#9AA89E] hover:text-white'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Focus</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('shortBreak')}
                className={`flex-1 min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  mode === 'shortBreak' ? 'bg-[#B45309] text-white' : 'text-[#9AA89E] hover:text-white'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>Short</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('longBreak')}
                className={`flex-1 min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  mode === 'longBreak' ? 'bg-[#8C4A27] text-white' : 'text-[#9AA89E] hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Long</span>
              </button>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-44 h-44 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className="stroke-[#1E293B]"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className={`${currentColor.ring} transition-all duration-1000`}
                    strokeWidth="6"
                    strokeDasharray="283"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                <div className="absolute text-center space-y-1">
                  <span className="font-mono tabular-nums text-4xl font-bold text-[#F1F5F9]">
                    {formattedTime}
                  </span>
                  <div className="text-xs font-medium text-[#94A3B8]">{currentColor.label}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-[#9AA89E]">Cycle:</span>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full ${
                      idx + 1 === currentCycle
                        ? 'bg-[#3B82F6]'
                        : idx + 1 < currentCycle
                        ? 'bg-[#1D4ED8]'
                        : 'bg-[#334155]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetTimer}
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                title="Reset interval"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={isRunning ? pauseTimer : startTimer}
                className={`min-h-[48px] px-8 rounded-2xl font-bold text-sm transition-colors flex items-center gap-2 cursor-pointer ${currentColor.btn}`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Start Session</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={skipInterval}
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-2xl bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
                title="Skip interval"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#334155] text-center">
              <div className="p-2.5 bg-[#0B1120] rounded-xl border border-[#334155]">
                <span className="text-base font-bold tabular-nums text-[#60A5FA]">
                  {totalFocusMinutesToday}m
                </span>
                <span className="block text-[11px] text-[#9AA89E]">Focused Today</span>
              </div>
              <div className="p-2.5 bg-[#0B1120] rounded-xl border border-[#334155]">
                <span className="text-base font-bold tabular-nums text-[#F59E0B]">
                  {completedPomodorosToday}
                </span>
                <span className="block text-[11px] text-[#9AA89E]">Blocks Done</span>
              </div>
            </div>

            {activeTopicTag && (
              <div className="p-2.5 bg-[#1E293B] border border-[#334155] rounded-xl text-center text-xs text-[#DBEAFE]">
                Active Topic: <strong>{activeTopicTag}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
