import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext.tsx';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';
export type AmbientSoundType = 'off' | 'brown' | 'rain';

interface PomodoroDurations {
  focus: number; // in minutes
  shortBreak: number;
  longBreak: number;
}

interface PomodoroStats {
  date: string; // YYYY-MM-DD
  totalFocusSeconds: number;
  completedPomodoros: number;
}

interface PomodoroContextType {
  mode: PomodoroMode;
  timeLeft: number;
  totalDuration: number;
  isRunning: boolean;
  currentCycle: number; // 1 to 4
  completedPomodorosToday: number;
  totalFocusMinutesToday: number;
  durations: PomodoroDurations;
  soundEnabled: boolean;
  ambientSound: AmbientSoundType;
  activeTopicTag: string | null;
  sessionGoal: string;
  isExpanded: boolean;
  isFloatingVisible: boolean;
  lastRewardBanner: string | null;
  startTimer: () => void;
  startFocus25Session: (topicTag?: string, goal?: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipInterval: () => void;
  setMode: (mode: PomodoroMode) => void;
  setDurations: (newDurations: Partial<PomodoroDurations>) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setAmbientSound: (sound: AmbientSoundType) => void;
  setActiveTopicTag: (tag: string | null) => void;
  setSessionGoal: (goal: string) => void;
  setIsExpanded: (expanded: boolean) => void;
  setIsFloatingVisible: (visible: boolean) => void;
  toggleExpanded: () => void;
  clearRewardBanner: () => void;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

const STATS_STORAGE_KEY = 'medicstrong_pomodoro_stats_v1';
const SETTINGS_STORAGE_KEY = 'medicstrong_pomodoro_settings_v1';
const GOAL_STORAGE_KEY = 'medicstrong_pomodoro_goal_v1';

const DEFAULT_DURATIONS: PomodoroDurations = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15
};

// Pure Web Audio API chime synthesis for distraction-free audio notifications
function playChime(isBreakStart = false) {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const freqs = isBreakStart ? [523.25, 659.25, 783.99, 1046.5] : [783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + idx * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.8);
    });
  } catch {
    // Non-fatal audio notification fallback
  }
}

export const PomodoroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, refreshUser, awardQuizProgressLocally } = useAuth();

  const [durations, setDurationsState] = useState<PomodoroDurations>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return { ...DEFAULT_DURATIONS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_DURATIONS;
  });

  const [mode, setModeState] = useState<PomodoroMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(durations.focus * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>('off');
  const [activeTopicTag, setActiveTopicTag] = useState<string | null>(null);
  const [sessionGoal, setSessionGoalState] = useState<string>(() => {
    try {
      return localStorage.getItem(GOAL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isFloatingVisible, setIsFloatingVisible] = useState<boolean>(true);
  const [lastRewardBanner, setLastRewardBanner] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const [todayStats, setTodayStats] = useState<PomodoroStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed: PomodoroStats = JSON.parse(saved);
        if (parsed.date === todayStr) return parsed;
      }
    } catch {}
    return { date: todayStr, totalFocusSeconds: 0, completedPomodoros: 0 };
  });

  const timerRef = useRef<number | null>(null);
  const ambientNodesRef = useRef<{
    ctx: AudioContext;
    source: AudioBufferSourceNode;
    gain: GainNode;
  } | null>(null);

  const totalDuration =
    mode === 'focus'
      ? durations.focus * 60
      : mode === 'shortBreak'
      ? durations.shortBreak * 60
      : durations.longBreak * 60;

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(todayStats));
    } catch {}
  }, [todayStats]);

  const setSessionGoal = (goal: string) => {
    setSessionGoalState(goal);
    try {
      localStorage.setItem(GOAL_STORAGE_KEY, goal);
    } catch {}
  };

  // Ambient Focus Soundscape Synthesizer (Brown Noise / Soft Rain)
  useEffect(() => {
    const cleanupAudio = () => {
      if (ambientNodesRef.current) {
        try {
          ambientNodesRef.current.source.stop();
          ambientNodesRef.current.source.disconnect();
          ambientNodesRef.current.gain.disconnect();
          void ambientNodesRef.current.ctx.close();
        } catch {}
        ambientNodesRef.current = null;
      }
    };

    const shouldPlay = ambientSound !== 'off' && isRunning && mode === 'focus';
    if (!shouldPlay) {
      cleanupAudio();
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (ambientSound === 'brown') {
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.2;
        } else {
          // Soft rainfall filtered pink-like texture
          output[i] = (lastOut + 0.08 * white) / 1.08;
          lastOut = output[i];
          output[i] *= 1.1;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = ambientSound === 'brown' ? 320 : 950;

      const gain = ctx.createGain();
      gain.gain.value = ambientSound === 'brown' ? 0.16 : 0.11;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      ambientNodesRef.current = { ctx, source, gain };
    } catch {
      // Ignore if browser blocks AudioContext before gesture
    }

    return cleanupAudio;
  }, [ambientSound, isRunning, mode]);

  const setDurations = (newDurations: Partial<PomodoroDurations>) => {
    const updated = { ...durations, ...newDurations };
    setDurationsState(updated);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}

    if (!isRunning) {
      if (mode === 'focus' && newDurations.focus) setTimeLeft(newDurations.focus * 60);
      else if (mode === 'shortBreak' && newDurations.shortBreak) setTimeLeft(newDurations.shortBreak * 60);
      else if (mode === 'longBreak' && newDurations.longBreak) setTimeLeft(newDurations.longBreak * 60);
    }
  };

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
  };

  const switchMode = (newMode: PomodoroMode) => {
    setIsRunning(false);
    setModeState(newMode);
    if (newMode === 'focus') setTimeLeft(durations.focus * 60);
    else if (newMode === 'shortBreak') setTimeLeft(durations.shortBreak * 60);
    else setTimeLeft(durations.longBreak * 60);
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            void handleIntervalComplete();
            return 0;
          }

          if (mode === 'focus') {
            setTodayStats(current => ({
              ...current,
              totalFocusSeconds: current.totalFocusSeconds + 1
            }));
          }

          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, currentCycle, durations]);

  const handleIntervalComplete = async () => {
    setIsRunning(false);

    if (soundEnabled) {
      playChime(mode === 'focus');
    }

    if (mode === 'focus') {
      const newPomodoros = todayStats.completedPomodoros + 1;
      setTodayStats(prev => ({
        ...prev,
        completedPomodoros: newPomodoros
      }));

      try {
        const confettiModule = await import('canvas-confetti');
        confettiModule.default({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.6 }
        });
      } catch {}

      // Credit +15 XP locally + Firestore immediately for completed 25-minute focus session
      if (user?.id) {
        awardQuizProgressLocally({
          totalQuestions: 0,
          correctCount: 0,
          xpEarned: 15,
          countAsQuiz: false
        });
        setLastRewardBanner(
          `${durations.focus}-minute Focus Session Complete · +15 Focus XP Awarded!`
        );

        if (!isStaticOnlyHost()) {
          try {
            await fetch(apiUrl('/api/user/streak/check-in'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ userId: user.id })
            });
            await refreshUser();
          } catch {}
        }
      }

      if (currentCycle % 4 === 0) {
        setModeState('longBreak');
        setTimeLeft(durations.longBreak * 60);
      } else {
        setModeState('shortBreak');
        setTimeLeft(durations.shortBreak * 60);
      }
      setCurrentCycle(prev => (prev >= 4 ? 1 : prev + 1));
    } else {
      setModeState('focus');
      setTimeLeft(durations.focus * 60);
    }
  };

  const startTimer = () => {
    setLastRewardBanner(null);
    if (timeLeft <= 0) {
      setTimeLeft(totalDuration);
    }
    setIsRunning(true);
  };

  const startFocus25Session = (topicTag?: string, goal?: string) => {
    setLastRewardBanner(null);
    if (topicTag) setActiveTopicTag(topicTag);
    if (goal !== undefined) setSessionGoal(goal);
    const updatedDurations = { ...durations, focus: 25 };
    setDurationsState(updatedDurations);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedDurations));
    } catch {}
    setModeState('focus');
    setTimeLeft(25 * 60);
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(totalDuration);
  };

  const skipInterval = () => {
    void handleIntervalComplete();
  };

  const toggleExpanded = () => {
    setIsExpanded(prev => !prev);
  };

  const clearRewardBanner = () => setLastRewardBanner(null);

  const totalFocusMinutesToday = Math.round(todayStats.totalFocusSeconds / 60);

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        timeLeft,
        totalDuration,
        isRunning,
        currentCycle,
        completedPomodorosToday: todayStats.completedPomodoros,
        totalFocusMinutesToday,
        durations,
        soundEnabled,
        ambientSound,
        activeTopicTag,
        sessionGoal,
        isExpanded,
        isFloatingVisible,
        lastRewardBanner,
        startTimer,
        startFocus25Session,
        pauseTimer,
        resetTimer,
        skipInterval,
        setMode: switchMode,
        setDurations,
        setSoundEnabled,
        setAmbientSound,
        setActiveTopicTag,
        setSessionGoal,
        setIsExpanded,
        setIsFloatingVisible,
        toggleExpanded,
        clearRewardBanner
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
};

export const usePomodoro = () => {
  const ctx = useContext(PomodoroContext);
  if (!ctx) throw new Error('usePomodoro must be used within a PomodoroProvider');
  return ctx;
};
