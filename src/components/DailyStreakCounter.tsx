import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Flame,
  CheckCircle,
  Calendar,
  Zap,
  Award,
  Sparkles,
  ArrowRight,
  Clock,
  Shield,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  variant?: 'dashboard' | 'profile';
  onQuickStudy?: () => void;
}

interface StreakMilestone {
  days: number;
  title: string;
  badge: string;
  xpReward: number;
  description: string;
}

const STREAK_MILESTONES: StreakMilestone[] = [
  {
    days: 3,
    title: '3-Day Novice Consistency',
    badge: '🌱',
    xpReward: 50,
    description: 'Establish initial preclinical recall rhythm.'
  },
  {
    days: 7,
    title: '7-Day Clinical Rhythm',
    badge: '⚡',
    xpReward: 150,
    description: 'One full week of uninterrupted daily medical study.'
  },
  {
    days: 14,
    title: '14-Day Board Stamina',
    badge: '🔥',
    xpReward: 300,
    description: 'Two continuous weeks of diagnostic habit building.'
  },
  {
    days: 30,
    title: '30-Day Master Diagnostician',
    badge: '🏆',
    xpReward: 1000,
    description: 'A month of elite preclinical discipline and mastery.'
  },
  {
    days: 60,
    title: '60-Day Chief Resident Stamina',
    badge: '👑',
    xpReward: 2500,
    description: 'Unshakable board exam readiness and long-term retention.'
  }
];

export const DailyStreakCounter: React.FC<Props> = ({
  variant = 'dashboard',
  onQuickStudy
}) => {
  const { user, checkInDailyStreak } = useAuth();
  const [isCheckedInToday, setIsCheckedInToday] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const userActivityDays = user?.activityDays || [];
  const currentStreak = user?.currentStreak ?? 0;
  const longestStreak = user?.longestStreak ?? 0;

  const hasStudiedToday =
    isCheckedInToday ||
    userActivityDays.includes(todayStr) ||
    user?.lastActiveDate === todayStr;

  // Find next milestone
  const nextMilestone =
    STREAK_MILESTONES.find(m => m.days > currentStreak) ||
    STREAK_MILESTONES[STREAK_MILESTONES.length - 1];

  const previousMilestoneDays =
    STREAK_MILESTONES.filter(m => m.days <= currentStreak).slice(-1)[0]?.days || 0;

  const milestoneProgress = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((currentStreak - previousMilestoneDays) /
          (nextMilestone.days - previousMilestoneDays)) *
          100
      )
    )
  );

  const daysToMilestone = Math.max(0, nextMilestone.days - currentStreak);

  // Generate current week days (Monday to Sunday) of the real calendar week
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday, etc.
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + distanceToMonday);

  const pastSevenDays = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const iso = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'narrow' }); // M, T, W...
    const dateNum = d.getDate();
    const isToday = iso === todayStr;
    const isCompleted =
      userActivityDays.includes(iso) || (isToday && hasStudiedToday);

    return {
      date: iso,
      dayLabel,
      dateNum,
      isToday,
      isCompleted
    };
  });

  const handleDailyCheckIn = async () => {
    if (isCheckingIn || hasStudiedToday) return;
    setIsCheckingIn(true);
    try {
      const res = await checkInDailyStreak();
      if (res.success) {
        setIsCheckedInToday(true);
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {}
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCheckingIn(false);
    }
  };

  // DASHBOARD VARIANT
  if (variant === 'dashboard') {
    return (
      <div className="bg-gradient-to-r from-[#0F172A] via-[#0F172A] to-[#14201A] rounded-2xl p-5 sm:p-6 text-white border border-[#1D4ED8]/50 shadow-lg">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
          {/* Left Column: Streak Flame, Count & Status */}
          <div className="flex items-start sm:items-center gap-4 flex-1">
            <div className="relative">
              <div
                className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-transform duration-300 ${
                  hasStudiedToday
                    ? 'bg-gradient-to-br from-[#D97706] to-[#8C4A27] text-white shadow-amber-500/20'
                    : 'bg-[#1F2C24] border-2 border-dashed border-amber-500/50 text-amber-400'
                }`}
              >
                <Flame
                  className={`w-9 h-9 sm:w-10 sm:h-10 ${
                    hasStudiedToday ? 'fill-white' : ''
                  }`}
                />
              </div>

              {/* Status pill badge on avatar */}
              <div
                className={`absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider shadow-sm flex items-center gap-0.5 ${
                  hasStudiedToday
                    ? 'bg-[#3B82F6] text-[#0F172A]'
                    : 'bg-amber-400 text-[#0F172A]'
                }`}
              >
                {hasStudiedToday ? 'Active' : 'Pending'}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {currentStreak} Day{currentStreak === 1 ? '' : 's'}
                </span>
                <span className="text-xs uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Study Streak
                </span>
                <button
                  type="button"
                  onClick={() => setShowInfoModal(true)}
                  className="text-slate-400 hover:text-white transition-colors"
                  title="How daily streaks work"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-snug">
                {hasStudiedToday ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Streak locked for today! You earned your daily consistency bonus.
                  </span>
                ) : (
                  <span className="text-amber-300 font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    Streak at risk today. Review a topic or take a quiz to keep it alive!
                  </span>
                )}
              </p>

              <div className="text-[11px] text-slate-400 pt-0.5 flex items-center gap-3">
                <span>Longest: <strong className="text-white">{longestStreak} days</strong></span>
                <span>·</span>
                <span>Total Active: <strong className="text-white">{userActivityDays.length || 1} days</strong></span>
              </div>
            </div>
          </div>

          {/* Center Column: 7-Day Day Bubbles */}
          <div className="space-y-1.5 lg:border-x lg:border-slate-800 lg:px-6">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
              <span>This Week's Consistency</span>
              <span className="text-teal-400">
                {pastSevenDays.filter(d => d.isCompleted).length} / 7 Days
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {pastSevenDays.map((d, i) => (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center w-8 sm:w-9 py-1.5 rounded-xl transition-all ${
                    d.isCompleted
                      ? 'bg-amber-500/20 border border-amber-400/60 text-amber-300'
                      : d.isToday
                      ? 'bg-slate-800 border-2 border-amber-400 text-amber-400 ring-2 ring-amber-400/30'
                      : 'bg-slate-800/60 border border-slate-700/60 text-slate-500'
                  }`}
                  title={`${d.date}: ${d.isCompleted ? 'Studied' : d.isToday ? 'Today (Pending)' : 'No study recorded'}`}
                >
                  <span className="text-[10px] font-extrabold uppercase">{d.dayLabel}</span>
                  <div className="my-0.5">
                    {d.isCompleted ? (
                      <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ) : d.isToday ? (
                      <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />
                    )}
                  </div>
                  <span className="text-[9px] font-semibold text-slate-400">{d.dateNum}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Next Milestone & Action Button */}
          <div className="flex flex-col justify-between gap-3 w-full md:w-auto md:min-w-[200px]">
            {/* Milestone Badge */}
            <div className="space-y-1 bg-slate-800/70 p-2.5 rounded-xl border border-slate-700/80">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-bold flex items-center gap-1">
                  <span>{nextMilestone.badge}</span>
                  <span>{nextMilestone.title}</span>
                </span>
                <span className="text-amber-400 font-extrabold">+{nextMilestone.xpReward} XP</span>
              </div>

              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-teal-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${milestoneProgress}%` }}
                />
              </div>

              <div className="text-[10px] text-slate-400 text-right">
                {daysToMilestone > 0
                  ? `${daysToMilestone} day${daysToMilestone === 1 ? '' : 's'} to next milestone`
                  : 'Milestone reached! 🎉'}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {!hasStudiedToday ? (
                <>
                  <button
                    type="button"
                    onClick={handleDailyCheckIn}
                    disabled={isCheckingIn}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Zap className="w-3.5 h-3.5 fill-slate-950" />
                    <span>{isCheckingIn ? 'Checking In...' : 'Quick Check-In (+25 XP)'}</span>
                  </button>

                  {onQuickStudy && (
                    <button
                      type="button"
                      onClick={onQuickStudy}
                      className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 active:scale-95 text-slate-950 font-black text-xs transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                      title="Launch a 3-minute quiz arena to protect your streak"
                    >
                      <span>Study Quiz</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </>
              ) : (
                <div className="w-full px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 text-center">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Streak Protected Today (+40 XP Earned)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info Modal */}
        {showInfoModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 text-slate-900">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <span>How Daily Study Streaks Work</span>
                </div>
                <button
                  onClick={() => setShowInfoModal(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
                <p>
                  <strong>1. The Daily Habit Rule:</strong> Complete at least 1 study activity every day—such as reviewing a preclinical topic, doing a quiz, or tapping <em>Quick Check-In</em>.
                </p>
                <p>
                  <strong>2. Authentic Progression:</strong> Streaks are real, not made-up. If you miss a day, the streak resets to encourage true daily medical memory retention (spaced repetition).
                </p>
                <p>
                  <strong>3. Consistency Bonuses:</strong> Every active day earns a <strong>+40 XP consistency reward</strong>. Hitting 7-day, 14-day, and 30-day milestones unlocks permanent medical badges!
                </p>
              </div>

              <button
                onClick={() => setShowInfoModal(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Got It! Keep Studying
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PROFILE VARIANT (Expanded Habit Engine & 14-Day Heatmap)
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <Flame className="w-5 h-5 fill-amber-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Daily Study Habit & Streak Engine
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Consistent preclinical practice drives clinical diagnostic intuition and board exam recall.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!hasStudiedToday ? (
            <button
              onClick={handleDailyCheckIn}
              disabled={isCheckingIn}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>{isCheckingIn ? 'Checking In...' : 'Check In for Today (+25 XP)'}</span>
            </button>
          ) : (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Active Today 🔥</span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-center space-y-1">
          <div className="text-2xl font-black text-amber-900 flex items-center justify-center gap-1">
            <Flame className="w-6 h-6 fill-amber-500 text-amber-500" />
            <span>{currentStreak} Day{currentStreak === 1 ? '' : 's'}</span>
          </div>
          <div className="text-xs font-bold text-amber-900">Current Study Streak</div>
          <div className="text-[10px] text-amber-700">
            {hasStudiedToday ? 'Protected for today' : 'Needs action today'}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-1">
          <div className="text-2xl font-black text-slate-900 flex items-center justify-center gap-1">
            <Shield className="w-5 h-5 text-teal-600" />
            <span>{longestStreak} Day{longestStreak === 1 ? '' : 's'}</span>
          </div>
          <div className="text-xs font-bold text-slate-900">Personal Best Record</div>
          <div className="text-[10px] text-slate-500">All-time longest study streak</div>
        </div>

        <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-center space-y-1">
          <div className="text-2xl font-black text-slate-900 flex items-center justify-center gap-1">
            <Calendar className="w-5 h-5 text-[#8C4A27]" />
            <span>{userActivityDays.length || 1} Days</span>
          </div>
          <div className="text-xs font-bold text-slate-900">Total Active Days</div>
          <div className="text-[10px] text-slate-500">Days with recorded study sessions</div>
        </div>
      </div>

      {/* 14-Day Calendar Heatmap */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>14-Day Activity Heatmap (Real Activity History)</span>
          </span>
          <span className="text-[11px] text-slate-500">
            Past 14 days of study
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 text-center">
          {Array.from({ length: 14 }).map((_, idx) => {
            const d = new Date();
            d.setDate(d.getDate() - (13 - idx));
            const iso = d.toISOString().split('T')[0];
            const isToday = iso === todayStr;
            const isCompleted =
              userActivityDays.includes(iso) || (isToday && hasStudiedToday);
            const dateLabel = d.getDate();

            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                  isCompleted
                    ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-xs'
                    : isToday
                    ? 'bg-amber-50/40 border-2 border-amber-400 text-amber-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
                title={`${iso}: ${isCompleted ? 'Studied' : 'Rest'}`}
              >
                <span className="text-[10px] font-bold text-slate-400">
                  {isToday ? 'Today' : `D${dateLabel}`}
                </span>
                <span className="text-sm font-black">
                  {isCompleted ? '🔥' : isToday ? '⚡' : '·'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Habit Milestones Gallery */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Award className="w-4 h-4 text-teal-600" />
          <span>Streak Milestones & Habit Boosters</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STREAK_MILESTONES.slice(0, 3).map((m, idx) => {
            const isUnlocked = currentStreak >= m.days || longestStreak >= m.days;
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-all ${
                  isUnlocked
                    ? 'bg-teal-50/50 border-teal-200 text-slate-900'
                    : 'bg-slate-50/80 border-slate-200 text-slate-500 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{m.badge}</span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      isUnlocked
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? 'Unlocked' : `${m.days} Days`}
                  </span>
                </div>
                <h5 className="text-xs font-bold text-slate-900">{m.title}</h5>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  {m.description}
                </p>
                <div className="text-[10px] font-bold text-teal-700 mt-2">
                  +{m.xpReward} XP Reward
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
