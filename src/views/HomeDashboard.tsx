import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Flame,
  Zap,
  Trophy,
  BookOpen,
  ArrowRight,
  Radio,
  Users,
  Sparkles,
  GraduationCap,
  HelpCircle,
  FileText,
  Upload,
  User as UserIcon,
  Layers,
  Clock
} from 'lucide-react';
import {
  DASHBOARD_FEATURED_PAPERS,
  DASHBOARD_FEATURED_SUBJECTS
} from '../data/dashboardSummary.ts';
import { DailyStreakCounter } from '../components/DailyStreakCounter.tsx';
import { DownloadAppBanner } from '../components/DownloadAppBanner.tsx';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface Props {
  onSelectTopic: (topicId: string) => void;
  onSelectSubject: (subjectId: string) => void;
  onOpenQuizArena: (params?: { subjectId?: string; topicId?: string }) => void;
  onOpenHostQuiz: () => void;
  onOpenLiveRoom: (code: string) => void;
  onOpenAiTutor: () => void;
  onNavigateTab: (tab: string) => void;
}

export const HomeDashboard: React.FC<Props> = ({
  onSelectTopic,
  onSelectSubject,
  onOpenQuizArena,
  onOpenHostQuiz,
  onOpenLiveRoom,
  onOpenAiTutor,
  onNavigateTab
}) => {
  const { user, levelInfo, setShowProfileEditModal } = useAuth();
  const [joinCodeInput, setJoinCodeInput] = useState('');

  const currentLevelXp = levelInfo?.currentLevelXp ?? 0;
  const nextLevelXp = levelInfo?.nextLevelXp ?? 500;
  const userXp = user?.xp ?? 0;
  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round(((userXp - currentLevelXp) / Math.max(1, nextLevelXp - currentLevelXp)) * 100)
    )
  );
  const xpNeeded = Math.max(0, nextLevelXp - userXp);

  const safeAvatar = resolveSafeAvatar(user?.avatar, user?.name);

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCodeInput.trim()) {
      onOpenLiveRoom(joinCodeInput.trim().toUpperCase());
      setJoinCodeInput('');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Hero Progress & Student Summary */}
      <section className="bg-[#0F172A] text-white rounded-3xl p-5 sm:p-8 border border-[#1E293B] space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            <img
              src={safeAvatar}
              alt={user?.name || 'Student avatar'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-[#3B82F6]/60 shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#93C5FD]">
                <span className="font-semibold truncate max-w-[240px] sm:max-w-none">
                  {user?.university || 'College of Medicine'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{user?.levelOfStudy || 'Preclinical MBBS'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Welcome back, {user?.name.split(' ')[0] || 'Scholar'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowProfileEditModal(true)}
                  className="min-h-[36px] text-xs font-semibold px-3 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-[#DBEAFE] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Edit Info</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('focus-mode')}
                  className="min-h-[36px] text-xs font-bold px-3 py-1 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>25m Focus Mode</span>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-xl leading-relaxed">
                Study. Compete. Improve. Become Stronger. Master anatomy in 3D, drill with Socratic AI, and collaborate in live rooms.
              </p>
            </div>
          </div>

          {/* 2x2 Mobile / 4-col Desktop Stat Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
            <div className="p-3 bg-[#1E293B] border border-[#334155] rounded-2xl text-center">
              <div className="flex items-center justify-center gap-1 text-[#F59E0B] text-base font-bold tabular-nums">
                <Flame className="w-4 h-4 fill-current" />
                <span>{user?.currentStreak ?? 0}</span>
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-0.5">Day Streak</div>
            </div>

            <div className="p-3 bg-[#1E293B] border border-[#334155] rounded-2xl text-center">
              <div className="flex items-center justify-center gap-1 text-[#60A5FA] text-base font-bold tabular-nums">
                <Zap className="w-4 h-4 fill-current" />
                <span>{userXp.toLocaleString()}</span>
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-0.5">Total XP</div>
            </div>

            <div className="p-3 bg-[#1E293B] border border-[#334155] rounded-2xl text-center">
              <div className="flex items-center justify-center gap-1 text-[#93C5FD] text-base font-bold tabular-nums">
                <Trophy className="w-4 h-4" />
                <span>#{user?.rank ?? 1}</span>
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-0.5">Cohort Rank</div>
            </div>

            <div className="p-3 bg-[#1E293B] border border-[#334155] rounded-2xl text-center">
              <div className="flex items-center justify-center gap-1 text-[#E2E8F0] text-base font-bold tabular-nums">
                <BookOpen className="w-4 h-4" />
                <span>{user?.completedTopicIds?.length ?? 0}</span>
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-0.5">Completed</div>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white tabular-nums">
              Level {user?.level ?? 1} · {user?.levelTitle ?? 'Medical Novice'} ({userXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP)
            </span>
            <span className="text-[#93C5FD] font-semibold tabular-nums">
              {xpNeeded.toLocaleString()} XP to Level {(user?.level ?? 1) + 1}
            </span>
          </div>
          <div className="w-full bg-[#1E293B] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#3B82F6] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Primary Action Strip: 3D Atlas / File Reader + Core Modes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#1D4ED8] text-white rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#DBEAFE]">
              <Layers className="w-4 h-4" />
              <span>3D Anatomical Atlas &amp; Slide Reader</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold leading-snug">
              Explore Muscles, Skeleton &amp; Nerves in 3D or Quiz Your Slides
            </h3>
            <p className="text-xs sm:text-sm text-[#EFF6FF] leading-relaxed">
              Pinch-to-zoom and tap any structure on our 3D body atlas, or upload PDFs and PowerPoint slides for instant Socratic quizzing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('atlas')}
              className="flex-1 min-h-[46px] px-4 py-2.5 bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-bold rounded-2xl text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[#1D4ED8]" />
              <span>Open 3D Atlas</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('files')}
              className="flex-1 min-h-[46px] px-4 py-2.5 bg-[#0F172A]/35 hover:bg-[#0F172A]/50 text-white border border-white/25 font-bold rounded-2xl text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Slides</span>
            </button>
          </div>
        </div>

        {/* 2x2 Quick Study Modes */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('learn')}
            className="bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] transition-colors cursor-pointer text-left flex flex-col justify-between min-h-[120px]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                Curriculum
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                Anatomy, physiology, biochemistry &amp; clinical plates.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <span>Browse</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenQuizArena()}
            className="bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] transition-colors cursor-pointer text-left flex flex-col justify-between min-h-[120px]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                Assessments
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                Timed clinical vignettes and recall questions.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <span>Start Drill</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('past-questions')}
            className="bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] transition-colors cursor-pointer text-left flex flex-col justify-between min-h-[120px]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                Past Exams
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                LASU, UI, UNILORIN, UNICAL, UNIZIK, OAU, UNILAG &amp; MDCN.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <span>Open Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('live-rooms')}
            className="bg-white dark:bg-[#0F172A] p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] transition-colors cursor-pointer text-left flex flex-col justify-between min-h-[120px]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                Live Rooms
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                Collaborative study rooms &amp; live quiz competitions.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              <span>Enter Rooms</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </section>

      {/* Socratic AI Tutor & Continue Learning Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Socratic AI Medical Professor</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Guided deduction for Anatomy, Physiology &amp; Biochemistry
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Ask Socratic follow-ups on mechanisms, clinical traps, and board differentials anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenAiTutor}
              className="min-h-[44px] px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl text-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Quick Socratic Chat</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('ai-tutor')}
              className="min-h-[44px] px-4 py-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] font-bold rounded-xl text-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Full AI Workspace →</span>
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Continue Learning</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Upper Limb · Brachial Plexus
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Interactive 3D nerve tracts, Erb vs. Klumpke palsy correlations, and fracture landmarks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTopic('topic-brachial-plexus')}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-[#0F172A] dark:bg-[#3B82F6] hover:bg-[#1E293B] dark:hover:bg-[#2563EB] text-white font-bold rounded-xl text-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Resume Topic</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Download App Sign & Guided Install */}
      <DownloadAppBanner variant="dashboard" />

      {/* Daily Streak Consistency */}
      <DailyStreakCounter variant="dashboard" onQuickStudy={() => onOpenQuizArena()} />

      {/* Main Content + Live Room Join */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Medical Schools Past Questions */}
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                  University Archives · LASU, UI, UNILORIN, UNICAL, UNIZIK, OAU, UNILAG, UNN, ABU
                </p>
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                  Professional MBBS Past Questions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('past-questions')}
                className="min-h-[44px] px-4 py-2 bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] font-bold text-xs rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 border border-[#E2E8F0] dark:border-[#334155]"
              >
                <span>5,000+ Questions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DASHBOARD_FEATURED_PAPERS.map(paper => (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onNavigateTab('past-questions')}
                  className="p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors cursor-pointer text-left flex flex-col justify-between space-y-2.5"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1">
                      {paper.schoolShortName} · {paper.session}
                    </div>
                    <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] line-clamp-2">
                      {paper.paperName}
                    </h4>
                  </div>
                  <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                    <span>{paper.questionsCount} Qs · {paper.durationMinutes}m</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Core Subjects */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Core Preclinical Subjects
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('learn')}
                className="min-h-[36px] text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                All subjects →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DASHBOARD_FEATURED_SUBJECTS.map(subj => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className="p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] hover:border-[#1D4ED8] transition-colors cursor-pointer text-left flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5 gap-2">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {subj.name}
                      </span>
                      <span className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8] shrink-0">
                        {subj.code}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                      {subj.description}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs text-[#1D4ED8] dark:text-[#60A5FA] font-semibold tabular-nums">
                    <span>{subj.topicsCount} topics</span>
                    <span>Open →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Live Quiz Room Join & Quick Topic */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <h4 className="font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                Live Study Competition
              </h4>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Enter a 7-character room code to join classmates, or host a live competition.
            </p>

            <form onSubmit={handleJoinByCode} className="flex gap-2">
              <input
                type="text"
                placeholder="Code (e.g. MS48291)"
                value={joinCodeInput}
                onChange={e => setJoinCodeInput(e.target.value)}
                className="flex-1 min-h-[44px] px-3 py-2 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#334155] rounded-xl text-xs text-[#0F172A] dark:text-[#F8FAFC] uppercase font-mono focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={!joinCodeInput.trim()}
                className="min-h-[44px] px-4 bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Join
              </button>
            </form>

            <button
              type="button"
              onClick={onOpenHostQuiz}
              className="w-full min-h-[44px] py-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Host New Live Room</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTopic('topic-heart-anatomy')}
            className="w-full text-left p-5 rounded-3xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] hover:border-[#1D4ED8] transition-colors cursor-pointer space-y-2"
          >
            <div className="text-[11px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              Anatomy · 20 min
            </div>
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Cardiac Anatomy &amp; Coronary Vasculature
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Coronary dominance, LAD territories, and ECG correlation (+20 XP).
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
