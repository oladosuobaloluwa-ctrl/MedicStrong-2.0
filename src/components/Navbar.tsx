import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Search,
  Bell,
  Bot,
  Radio,
  User as UserIcon,
  Shield,
  ChevronDown,
  LogOut,
  FileText,
  Clock,
  Sun,
  Moon,
  Award,
  Layers,
  Trophy,
  BookOpen,
  Settings,
  Users
} from 'lucide-react';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface Props {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenSearch: () => void;
  onOpenAi: () => void;
  onOpenHostQuiz: () => void;
}

export const Navbar: React.FC<Props> = ({
  currentTab,
  onSelectTab,
  onOpenSearch,
  onOpenAi,
  onOpenHostQuiz
}) => {
  const {
    user,
    notifications,
    markNotificationRead,
    logout,
    setShowGoogleLoginModal,
    setShowProfileEditModal,
    theme,
    toggleTheme
  } = useAuth();

  const { timeLeft, isRunning, mode } = usePomodoro();
  const pomodoroMinutes = Math.floor(timeLeft / 60);
  const pomodoroSeconds = timeLeft % 60;
  const pomodoroFormatted = `${String(pomodoroMinutes).padStart(2, '0')}:${String(pomodoroSeconds).padStart(2, '0')}`;

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);
  const safeAvatar = resolveSafeAvatar(user?.avatar, user?.name);

  return (
    <header className="relative md:sticky md:top-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1E293B]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-16 gap-3 md:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center font-bold text-sm tracking-tight group-hover:bg-[#1E40AF] transition-colors">
              M+
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-[#0F172A] dark:text-[#F8FAFC] block leading-none">
                MEDICSTRONG
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wide mt-0.5">
                Study · Compete · Improve
              </span>
            </div>
          </button>

          {/* Zone 2: Quick Workspace Breadcrumb Pills (Desktop) */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Quick Navigation">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'learn', label: 'Learn' },
              { id: 'atlas', label: '3D Atlas' },
              { id: 'assessments', label: 'Assessments' },
              { id: 'ai-tutor', label: 'AI Tutor' },
              { id: 'live-rooms', label: 'Live Rooms' },
              { id: 'community', label: 'Community' }
            ].map(link => {
              const isActive =
                currentTab === link.id ||
                (link.id === 'assessments' && currentTab === 'quiz') ||
                (link.id === 'learn' && currentTab === 'topic-detail');
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectTab(link.id)}
                  className={`px-3 min-h-[36px] text-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#1D4ED8] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E293B] font-bold'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Utility & Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search curriculum and quizzes"
              className="min-h-[44px] min-w-[44px] md:min-w-0 md:px-3 flex items-center justify-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8] bg-transparent md:bg-[#F8FAFC] md:dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] md:border md:border-[#E2E8F0] md:dark:border-[#334155] rounded-xl transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline whitespace-nowrap">Search...</span>
              <kbd className="hidden lg:inline text-[10px] font-mono text-[#64748B] dark:text-[#94A3B8] bg-white dark:bg-[#0F172A] px-1.5 py-0.5 rounded border border-[#E2E8F0] dark:border-[#334155]">
                ⌘K
              </kbd>
            </button>

            {/* Focus Mode (25m) */}
            <button
              type="button"
              onClick={() => onSelectTab('focus-mode')}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 min-h-[40px] rounded-xl text-xs font-semibold transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                currentTab === 'focus-mode' || isRunning
                  ? mode === 'focus'
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-[#0F172A] text-white border-[#334155]'
                  : 'bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] border-[#E2E8F0] dark:border-[#334155]'
              }`}
              title="Open 25-Minute Focus Mode"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">{pomodoroFormatted}</span>
            </button>

            {/* Socratic AI Quick Trigger */}
            <button
              type="button"
              onClick={onOpenAi}
              aria-label="Open Socratic AI Professor"
              className="min-h-[44px] min-w-[44px] md:min-w-0 md:px-3 flex items-center justify-center gap-1.5 rounded-xl bg-transparent md:bg-[#EFF6FF] md:dark:bg-[#1E293B] hover:bg-[#DBEAFE] dark:hover:bg-[#334155] md:border md:border-[#DBEAFE] md:dark:border-[#334155] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Ask Socratic AI Professor"
            >
              <Bot className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" />
              <span className="hidden md:inline">Socratic AI</span>
            </button>

            {/* Primary Action: Host Live Room */}
            <button
              type="button"
              onClick={onOpenHostQuiz}
              className="hidden md:flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Host Room</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#F59E0B]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setShowNotifMenu(!showNotifMenu);
                  setShowProfileMenu(false);
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] rounded-xl relative transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#1D4ED8]" />
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl border border-[#E2E8F0] dark:border-[#1E293B] p-3 z-50 animate-fadeIn">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0] dark:border-[#1E293B] mb-2">
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Notifications
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {unreadNotifs.length} unread
                    </span>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="text-center py-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        No new notifications
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-2.5 rounded-xl text-xs transition-colors cursor-pointer ${
                            n.read
                              ? 'bg-[#F8FAFC] dark:bg-[#1E293B]/60 text-[#475569] dark:text-[#94A3B8]'
                              : 'bg-[#EFF6FF] dark:bg-[#172554] border border-[#DBEAFE] dark:border-[#1E3A8A] text-[#0F172A] dark:text-[#F8FAFC] font-medium'
                          }`}
                        >
                          <div className="font-semibold text-xs flex items-center justify-between gap-2">
                            <span className="truncate">{n.title}</span>
                            <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifMenu(false);
                }}
                className="min-h-[44px] flex items-center gap-2 px-1.5 sm:px-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#334155] transition-colors cursor-pointer"
              >
                <img
                  src={safeAvatar}
                  alt={user?.name || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-[#CBD5E1] dark:border-[#475569] shrink-0"
                />
                <span className="hidden md:inline text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] max-w-[110px] truncate">
                  {user?.name || 'Scholar'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] hidden sm:inline" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl border border-[#E2E8F0] dark:border-[#1E293B] py-2 z-50 animate-fadeIn">
                  <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#1E293B]/60">
                    <div className="font-bold text-xs text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {user?.name}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                      {user?.email}
                    </div>
                    <div className="text-[11px] text-[#1D4ED8] dark:text-[#60A5FA] font-semibold mt-1 tabular-nums">
                      Level {user?.level} · {user?.xp} XP · {user?.currentStreak ?? 0}d streak
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileEditModal(true);
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#1D4ED8] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/60 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/70 flex items-center gap-2.5 font-bold cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 shrink-0" />
                      <span>Edit Name &amp; School Info</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('atlas');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-semibold cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>3D Anatomical Atlas</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('files');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                      <span>Read Uploaded Files</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('past-questions');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                      <span>Medical School Past Questions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('community');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                      <span>Strong Community</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('leaderboard');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-[#F59E0B]" />
                      <span>Cohort Leaderboard</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('profile');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                      <span>Profile &amp; Achievements</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('settings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                      <span>Settings</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab('focus-mode');
                        setShowProfileMenu(false);
                      }}
                      className="sm:hidden w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-medium cursor-pointer"
                    >
                      <Clock className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>25m Focus Mode ({pomodoroFormatted})</span>
                    </button>

                    {user?.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab('admin');
                          setShowProfileMenu(false);
                        }}
                        className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-[#1D4ED8] dark:text-[#93C5FD] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] flex items-center gap-2.5 font-bold cursor-pointer"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Faculty Admin Console</span>
                      </button>
                    )}

                    <div className="px-4 py-2">
                      <PWAInstallButton compact />
                    </div>
                  </div>

                  <div className="pt-1 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                    <div className="px-4 py-1 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      Account
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGoogleLoginModal(true);
                        setShowProfileMenu(false);
                      }}
                      className="w-full min-h-[42px] px-4 py-2 text-left text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center gap-2 font-semibold cursor-pointer"
                    >
                      <span>{user ? 'Switch Gmail Account' : 'Sign in with Gmail'}</span>
                    </button>
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setShowProfileMenu(false);
                        }}
                        className="w-full min-h-[40px] px-4 py-2 text-left text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 font-semibold cursor-pointer border-t border-[#E2E8F0] dark:border-[#1E293B] mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
