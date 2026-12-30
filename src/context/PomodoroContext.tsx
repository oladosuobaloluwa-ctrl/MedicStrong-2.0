import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext.tsx';
import confetti from 'canvas-confetti';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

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
  activeTopicTag: string | null;
  isExpanded: boolean;
  isFloatingVisible: boolean;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipInterval: () => void;
  setMode: (mode: PomodoroMode) => void;
  setDurations: (newDurations: Partial<PomodoroDurations>) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setActiveTopicTag: (tag: string | null) => void;
  setIsExpanded: (expanded: boolean) => void;
  setIsFloatingVisible: (visible: boolean) => void;
  toggleExpanded: () => void;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

const STATS_STORAGE_KEY = 'medicstrong_pomodoro_stats_v1';
const SETTINGS_STORAGE_KEY = 'medicstrong_pomodoro_settings_v1';

const DEFAULT_DURATIONS: PomodoroDurations = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15
};

// Pure Web Audio API chime synthesis for distraction-free audio notifications
function playChime(isBreakStart = false) {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // Melodic sequence: Focus end = C5 -> E5 -> G5 -> C6; Break end = G5 -> C6
    const freqs = isBreakStart ? [523.25, 659.25, 783.99, 1046.5] : [783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.8);
    });
  } catch (err) {
    console.warn('Audio chime note played:', err);
  }
}

export const PomodoroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, refreshUser } = useAuth();

  const [durations, setDurationsState] = useState<PomodoroDurations>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return { ...DEFAULT_DURATIONS, ...JSON.parse(saved) };
    } catch (e) {}
    return DEFAULT_DURATIONS;
  });

  const [mode, setModeState] = useState<PomodoroMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(durations.focus * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [activeTopicTag, setActiveTopicTag] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isFloatingVisible, setIsFloatingVisible] = useState<boolean>(true);

  // Today's stats
  const todayStr = new Date().toISOString().split('T')[0];
  const [todayStats, setTodayStats] = useState<PomodoroStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed: PomodoroStats = JSON.parse(saved);
        if (parsed.date === todayStr) return parsed;
      }
    } catch (e) {}
    return { date: todayStr, totalFocusSeconds: 0, completedPomodoros: 0 };
  });

  const timerRef = useRef<number | null>(null);

  // Sync total duration in seconds for current mode
  const totalDuration =
    mode === 'focus'
      ? durations.focus * 60
      : mode === 'shortBreak'
      ? durations.shortBreak * 60
      : durations.longBreak * 60;

  // Persist stats
  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(todayStats));
    } catch (e) {}
  }, [todayStats]);

  // Save settings
  const setDurations = (newDurations: Partial<PomodoroDurations>) => {
    const updated = { ...durations, ...newDurations };
    setDurationsState(updated);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}

    // If timer is not running, adjust timeLeft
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

  // Main countdown interval loop
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleIntervalComplete();
            return 0;
          }

          // Accumulate focus time if in focus mode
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

  // Handle session completion
  const handleIntervalComplete = async () => {
    setIsRunning(false);

    if (soundEnabled) {
      playChime(mode === 'focus');
    }

    if (mode === 'focus') {
      // Completed focus block!
      const newPomodoros = todayStats.completedPomodoros + 1;
      setTodayStats(prev => ({
        ...prev,
        completedPomodoros: newPomodoros
      }));

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      // Award +10 XP for focused study block if logged in
      if (user?.id) {
        try {
          await fetch('/api/user/streak/check-in', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id })
          });
          refreshUser();
        } catch (e) {}
      }

      // Next break mode
      if (currentCycle % 4 === 0) {
        setModeState('longBreak');
        setTimeLeft(durations.longBreak * 60);
      } else {
        setModeState('shortBreak');
        setTimeLeft(durations.shortBreak * 60);
      }
      setCurrentCycle(prev => (prev >= 4 ? 1 : prev + 1));
    } else {
      // Break completed, switch back to focus
      setModeState('focus');
      setTimeLeft(durations.focus * 60);
    }
  };

  const startTimer = () => {
    if (timeLeft <= 0) {
      setTimeLeft(totalDuration);
    }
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
    handleIntervalComplete();
  };

  const toggleExpanded = () => {
    setIsExpanded(prev => !prev);
  };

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
        activeTopicTag,
        isExpanded,
        isFloatingVisible,
        startTimer,
        pauseTimer,
        resetTimer,
        skipInterval,
        setMode: switchMode,
        setDurations,
        setSoundEnabled,
        setActiveTopicTag,
        setIsExpanded,
        setIsFloatingVisible,
        toggleExpanded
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
