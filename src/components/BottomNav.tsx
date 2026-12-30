import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  HelpCircle,
  LayoutGrid,
  Layers,
  Trophy,
  Bot,
  Radio,
  Clock,
  User as UserIcon,
  GraduationCap,
  Shield,
  Users,
  Settings,
  FileText,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import { DownloadAppBanner } from './DownloadAppBanner.tsx';

interface Props {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenHostQuiz?: () => void;
  onOpenAi?: () => void;
}

export const BottomNav: React.FC<Props> = ({
  currentTab,
  onSelectTab,
  onOpenHostQuiz,
  onOpenAi
}) => {
  const { user } = useAuth();
  const { timeLeft, isRunning, toggleExpanded } = usePomodoro();
  const [showMoreSheet, setShowMoreSheet] = useState(false);

  const formattedTimer = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(
    timeLeft % 60
  ).padStart(2, '0')}`;

  const primaryTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'assessments', label: 'Quiz', icon: HelpCircle },
    { id: 'ai-tutor', label: 'AI Tutor', icon: Bot }
  ];

  const isMoreActive =
    showMoreSheet ||
    [
      'flashcards',
      'live-rooms',
      'community',
      'leaderboard',
      'profile',
      'settings',
      'atlas',
      'files',
      'past-questions',
      'admin'
    ].includes(currentTab);

  const navigateAndClose = (tab: string) => {
    setShowMoreSheet(false);
    onSelectTab(tab);
  };

  return (
    <>
      {showMoreSheet && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-xs flex items-end justify-center animate-fadeIn"
          onClick={() => setShowMoreSheet(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#1E293B] rounded-t-3xl p-5 pb-safe space-y-4 shadow-2xl max-h-[84dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
              <div>
                <h3 className="text-sm font-black text-[#0F172A] dark:text-[#F8FAFC]">
                  All MedicStrong Tools
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  3D Atlas, Live Rooms, Flashcards, Community &amp; Settings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoreSheet(false)}
                aria-label="Close features menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigateAndClose('atlas')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    3D Atlas
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Pinch &amp; Zoom
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('live-rooms')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Live Rooms
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Group Study
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('flashcards')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Flashcards
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Spaced Recall
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('community')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Community
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Peer Network
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('leaderboard')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] dark:bg-[#3B2A12] text-[#B45309] dark:text-[#FBBF24] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Leaderboard
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Rankings
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('past-questions')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Past Exams
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    MBBS Archive
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('files')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    My Files
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Slide Q&amp;A
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMoreSheet(false);
                  toggleExpanded();
                }}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Focus Timer
                  </div>
                  <div className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA] truncate">
                    {formattedTimer} {isRunning ? '· Running' : ''}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('profile')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Profile
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Lv {user?.level ?? 1} · {user?.xp ?? 0} XP
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateAndClose('settings')}
                className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    Settings
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Theme &amp; App
                  </div>
                </div>
              </button>

              {onOpenAi && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenAi();
                  }}
                  className="min-h-[60px] p-3.5 rounded-2xl bg-[#EFF6FF] dark:bg-[#172554]/60 border border-[#DBEAFE] dark:border-[#1E3A8A] text-left flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      Quick Socratic AI
                    </div>
                    <div className="text-[11px] text-[#1D4ED8] dark:text-[#93C5FD] truncate">
                      Popup Tutor
                    </div>
                  </div>
                </button>
              )}

              {onOpenHostQuiz && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenHostQuiz();
                  }}
                  className="min-h-[60px] p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-left flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      Host Live Quiz
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                      Create Code
                    </div>
                  </div>
                </button>
              )}

              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => navigateAndClose('admin')}
                  className="col-span-2 min-h-[56px] p-3.5 rounded-2xl bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#DBEAFE] dark:border-[#1E3A8A] text-left flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      Faculty Admin Console
                    </div>
                    <div className="text-[11px] text-[#1D4ED8] dark:text-[#93C5FD] truncate">
                      Curriculum &amp; Question Bank Manager
                    </div>
                  </div>
                </button>
              )}
            </div>

            <DownloadAppBanner variant="compact" />
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#1E293B] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {primaryTabs.map(tab => {
            const Icon = tab.icon;
            const isActive =
              !showMoreSheet &&
              (currentTab === tab.id ||
                (tab.id === 'learn' && currentTab === 'topic-detail') ||
                (tab.id === 'assessments' && currentTab === 'quiz'));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateAndClose(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-bold'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] font-medium'
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full transition-colors ${
                    isActive ? 'bg-[#EFF6FF] dark:bg-[#1E293B]' : 'bg-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                </div>
                <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowMoreSheet(prev => !prev)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
              isMoreActive
                ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-bold'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] font-medium'
            }`}
          >
            <div
              className={`px-3 py-1 rounded-full transition-colors ${
                isMoreActive ? 'bg-[#EFF6FF] dark:bg-[#1E293B]' : 'bg-transparent'
              }`}
            >
              <LayoutGrid className="w-5 h-5" strokeWidth={isMoreActive ? 2.4 : 1.9} />
            </div>
            <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
