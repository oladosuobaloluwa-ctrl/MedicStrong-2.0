import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Achievement } from '../types/index.ts';
import {
  Award,
  Sparkles,
  Trophy,
  CheckCircle,
  Lock,
  Zap,
  Flame,
  ShieldCheck,
  Crown,
  BookOpen,
  HeartPulse,
  Activity,
  FlaskConical,
  Pill,
  Layers,
  Eye,
  Radio,
  Clock,
  ChevronRight,
  Filter,
  RefreshCw,
  ExternalLink,
  Info
} from 'lucide-react';

interface SubjectModuleSummary {
  subjectId: string;
  subjectName: string;
  totalTopics: number;
  completedCount: number;
  completedTopicIds: string[];
  isCompleted: boolean;
  progressPercentage: number;
  badge: {
    id: string;
    title: string;
    icon: string;
    tier: string;
    badgeColor: string;
    xpReward: number;
    description?: string;
    lore?: string;
    unlocked: boolean;
  } | null;
}

interface Props {
  variant?: 'full' | 'compact';
  onNavigateToSubject?: (subjectId: string) => void;
  onNavigateToQuiz?: (subjectId?: string) => void;
}

export const AchievementBadgesModule: React.FC<Props> = ({
  variant = 'full',
  onNavigateToSubject,
  onNavigateToQuiz
}) => {
  const { user, refreshUser, celebrateBadges } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [subjectModules, setSubjectModules] = useState<SubjectModuleSummary[]>([]);
  const [nextXpMilestone, setNextXpMilestone] = useState<Achievement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [checking, setChecking] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [inspectingBadge, setInspectingBadge] = useState<Achievement | null>(null);

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/user/achievements?userId=${encodeURIComponent(user?.id || '')}`);
      if (res.ok) {
        const data = await res.json();
        setAchievements(data.achievements || []);
        setSubjectModules(data.subjectModules || []);
        setNextXpMilestone(data.nextXpMilestone || null);
      }
    } catch (err) {
      console.error('Error fetching achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, [user?.xp, user?.completedTopicIds?.length, user?.currentStreak, user?.quizzesTaken]);

  const handleManualCheck = async () => {
    if (!user?.id) return;
    setChecking(true);
    try {
      const res = await fetch('/api/user/achievements/check-unlocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        const data = await res.json();
        await refreshUser();
        await fetchAchievements();
        if (data.newlyUnlocked && data.newlyUnlocked.length > 0) {
          celebrateBadges(data.newlyUnlocked);
        }
      }
    } catch (err) {
      console.error('Error checking unlocks:', err);
    } finally {
      setChecking(false);
    }
  };

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length || 18;
  const totalBadgeXpEarned = achievements
    .filter(a => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);

  // Categories filter
  const filteredAchievements = achievements.filter(a => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'xp') return a.category === 'xp';
    if (activeCategory === 'module') return a.category === 'module';
    if (activeCategory === 'streak') return a.category === 'streak';
    if (activeCategory === 'quiz') return a.category === 'quiz' || a.category === 'competition';
    return true;
  });

  const renderBadgeIcon = (iconName: string, className = 'w-6 h-6') => {
    switch (iconName) {
      case 'Sparkles': return <Sparkles className={className} />;
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      case 'Stethoscope': return <Activity className={className} />;
      case 'Crown': return <Crown className={className} />;
      case 'Award': return <Award className={className} />;
      case 'Flame': return <Flame className={className} />;
      case 'Activity': return <Activity className={className} />;
      case 'HeartPulse': return <HeartPulse className={className} />;
      case 'FlaskConical': return <FlaskConical className={className} />;
      case 'Pill': return <Pill className={className} />;
      case 'Layers': return <Layers className={className} />;
      case 'Eye': return <Eye className={className} />;
      case 'Trophy': return <Trophy className={className} />;
      case 'Zap': return <Zap className={className} />;
      case 'Clock': return <Clock className={className} />;
      case 'Radio': return <Radio className={className} />;
      case 'CheckCircle': return <CheckCircle className={className} />;
      default: return <Award className={className} />;
    }
  };

  const getTierBadgeStyle = (tier?: string, unlocked = false) => {
    if (!unlocked) {
      return {
        cardBg: 'bg-slate-50/70 border-slate-200/80 opacity-75',
        badgeBg: 'bg-slate-200 text-slate-400 border border-slate-300/80',
        pillBg: 'bg-slate-200 text-slate-600',
        glow: ''
      };
    }
    switch (tier) {
      case 'diamond':
        return {
          cardBg: 'bg-gradient-to-br from-white via-[#F1F7F3] to-[#FAF3E3] border-[#1D4ED8]/50 shadow-sm',
          badgeBg: 'bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#3B82F6] text-white border border-[#93C5FD] shadow-md',
          pillBg: 'bg-[#EFF6FF] text-[#1E3A8A] border border-[#1D4ED8]/30',
          glow: 'ring-2 ring-[#1D4ED8]/20'
        };
      case 'gold':
        return {
          cardBg: 'bg-gradient-to-br from-white to-amber-50/40 border-amber-300 shadow-sm',
          badgeBg: 'bg-gradient-to-br from-amber-400 to-yellow-500 text-amber-950 border border-amber-300 shadow-md',
          pillBg: 'bg-amber-100 text-amber-900 border border-amber-300',
          glow: 'ring-2 ring-amber-400/20'
        };
      case 'silver':
        return {
          cardBg: 'bg-gradient-to-br from-white to-slate-50 border-slate-300 shadow-sm',
          badgeBg: 'bg-gradient-to-br from-slate-600 via-slate-500 to-teal-600 text-white border border-slate-300 shadow-md',
          pillBg: 'bg-slate-100 text-slate-800 border border-slate-300',
          glow: 'ring-2 ring-slate-400/20'
        };
      case 'bronze':
      default:
        return {
          cardBg: 'bg-gradient-to-br from-white to-orange-50/30 border-orange-200 shadow-sm',
          badgeBg: 'bg-gradient-to-br from-amber-600 to-orange-500 text-amber-100 border border-orange-300 shadow-md',
          pillBg: 'bg-orange-100 text-orange-900 border border-orange-300',
          glow: 'ring-2 ring-orange-400/20'
        };
    }
  };

  const xpProgressVal = user?.xp || 0;
  const nextTargetXp = nextXpMilestone?.maxProgress || 500;
  const xpNeeded = Math.max(0, nextTargetXp - xpProgressVal);
  const xpProgressPercent = Math.min(100, Math.round((xpProgressVal / Math.max(1, nextTargetXp)) * 100));

  return (
    <div className="space-y-6">
      {/* Header & Overview Stats Banner */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#0B1120] text-white rounded-3xl p-6 sm:p-7 shadow-lg border border-[#1D4ED8]/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-teal-400 bg-teal-500/15 px-2.5 py-0.5 rounded-full border border-teal-400/20 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-teal-400" />
                <span>Medical Board Achievement Engine</span>
              </span>
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">
              Preclinical Badges & Subject Module Honors
            </h3>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Earn permanent verified badges as you cross core XP milestones, master subject modules, and maintain continuous active recall habits.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
            <div className="flex-1 sm:flex-none p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-center min-w-[110px]">
              <div className="text-xl font-black text-amber-400 flex items-center justify-center gap-1">
                <Award className="w-5 h-5 text-amber-400" />
                <span>{unlockedCount} / {totalCount}</span>
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-bold mt-0.5">Badges Earned</div>
            </div>

            <div className="flex-1 sm:flex-none p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-2xl text-center min-w-[110px]">
              <div className="text-xl font-black text-teal-400 flex items-center justify-center gap-1">
                <Zap className="w-5 h-5 text-teal-400 fill-teal-400" />
                <span>+{totalBadgeXpEarned.toLocaleString()}</span>
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-bold mt-0.5">Bonus XP Unlocked</div>
            </div>

            <button
              onClick={handleManualCheck}
              disabled={checking}
              className="min-h-[44px] px-4 py-2.5 bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/40 text-teal-300 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              title="Re-evaluate all criteria for newly earned badges"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              <span>Sync Unlocks</span>
            </button>
          </div>
        </div>

        {/* Next XP Milestone Progress Rail */}
        {nextXpMilestone && (
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span>Next XP Milestone:</span>
                  <strong className="text-white">{nextXpMilestone.title}</strong>
                  <span className="text-amber-400 font-mono font-bold">({nextXpMilestone.maxProgress?.toLocaleString()} XP)</span>
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {xpNeeded.toLocaleString()} XP remaining · Awards <strong className="text-teal-400">+{nextXpMilestone.xpReward} Bonus XP</strong>
                </div>
              </div>
            </div>

            <div className="w-full md:w-64 space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-slate-400 font-bold">
                <span>{xpProgressVal.toLocaleString()} XP</span>
                <span className="text-teal-400">{xpProgressPercent}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-teal-500 to-amber-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${xpProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preclinical Subject Modules Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Subject Module Completion Badges</span>
            </h4>
            <p className="text-xs text-slate-500">
              Master 100% of the topics in any discipline to unlock its prestigious textbook board badge.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {subjectModules.map(sm => {
            const isUnlocked = sm.isCompleted || (sm.badge?.unlocked ?? false);
            return (
              <div
                key={sm.subjectId}
                className={`p-4 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-white border-teal-300 shadow-sm ring-1 ring-teal-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                        isUnlocked
                          ? 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {sm.badge?.icon ? renderBadgeIcon(sm.badge.icon, 'w-5 h-5') : <Layers className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h5 className="text-xs font-black text-slate-900">{sm.badge?.title || sm.subjectName}</h5>
                        {isUnlocked && <CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {sm.subjectName} Module
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                      isUnlocked
                        ? 'bg-teal-100 text-teal-800 border border-teal-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? 'Mastered' : `${sm.progressPercentage}%`}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Topic Progress</span>
                    <span className="font-mono font-bold text-slate-800">
                      {sm.completedCount} / {sm.totalTopics}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/60">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isUnlocked
                          ? 'bg-gradient-to-r from-teal-500 to-emerald-500'
                          : 'bg-teal-500'
                      }`}
                      style={{ width: `${sm.progressPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Card footer CTA */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-teal-700">
                    +{sm.badge?.xpReward || 300} XP Reward
                  </span>
                  {onNavigateToSubject ? (
                    <button
                      onClick={() => onNavigateToSubject(sm.subjectId)}
                      className="font-bold text-slate-700 hover:text-teal-700 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>{isUnlocked ? 'Review Topics' : 'Study Module'}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Category Tabs */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400" />
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Browse Preclinical Badges Gallery ({filteredAchievements.length})
            </h4>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Badges' },
              { id: 'xp', label: 'XP Milestones' },
              { id: 'module', label: 'Subject Modules' },
              { id: 'streak', label: 'Consistency & Streaks' },
              { id: 'quiz', label: 'Quiz Mastery' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredAchievements.map(ach => {
            const isUnlocked = Boolean(ach.unlocked);
            const tierStyle = getTierBadgeStyle(ach.tier, isUnlocked);

            return (
              <div
                key={ach.id}
                onClick={() => setInspectingBadge(ach)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between hover:shadow-md ${tierStyle.cardBg} ${tierStyle.glow}`}
              >
                <div className="flex items-start gap-3">
                  {/* Badge Medallion */}
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${tierStyle.badgeBg}`}
                  >
                    {renderBadgeIcon(ach.icon, 'w-6 h-6')}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h5 className="text-xs font-black text-slate-900 truncate">{ach.title}</h5>
                      <span className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded ${tierStyle.pillBg}`}>
                        {ach.tier || 'bronze'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-snug">
                      {ach.description}
                    </p>
                  </div>
                </div>

                {/* Progress or Unlock Status */}
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1">
                    {isUnlocked ? (
                      <span className="font-bold text-teal-700 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-teal-600" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="font-medium text-slate-500 flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ach.progressPercentage || 0}% Complete</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                    +{ach.xpReward} XP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badge Inspect Modal */}
      {inspectingBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl animate-scaleUp">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md ${
                    getTierBadgeStyle(inspectingBadge.tier, inspectingBadge.unlocked).badgeBg
                  }`}
                >
                  {renderBadgeIcon(inspectingBadge.icon, 'w-7 h-7')}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {inspectingBadge.tier?.toUpperCase()} TIER
                    </span>
                    {inspectingBadge.unlocked && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                        EARNED
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-slate-900 mt-1">{inspectingBadge.title}</h3>
                </div>
              </div>

              <button
                onClick={() => setInspectingBadge(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                {inspectingBadge.description}
              </p>

              {inspectingBadge.lore && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1 mb-1">
                    <BookOpen className="w-3 h-3" />
                    <span>Clinical Lore & Relevance</span>
                  </div>
                  <p className="text-[11px] text-slate-600 italic leading-snug">
                    "{inspectingBadge.lore}"
                  </p>
                </div>
              )}

              {/* Progress Bar in Modal */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Requirement Progress</span>
                  <span className="text-slate-900 font-mono font-bold">
                    {inspectingBadge.unlocked ? '100% (Completed)' : `${inspectingBadge.progress || 0} / ${inspectingBadge.maxProgress || 100}`}
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-teal-500 h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${inspectingBadge.unlocked ? 100 : (inspectingBadge.progressPercentage || 0)}%`
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-teal-50 border border-teal-200 text-xs">
                <span className="font-medium text-teal-900">Completion Reward:</span>
                <span className="font-black text-teal-700">+{inspectingBadge.xpReward} XP</span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                onClick={() => setInspectingBadge(null)}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close
              </button>
              {onNavigateToQuiz && (
                <button
                  onClick={() => {
                    setInspectingBadge(null);
                    onNavigateToQuiz(inspectingBadge.subjectId);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Practice In Quiz</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
