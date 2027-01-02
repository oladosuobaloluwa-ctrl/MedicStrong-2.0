/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Navbar } from './components/Navbar.tsx';
import { BottomNav } from './components/BottomNav.tsx';
import { PomodoroProvider } from './context/PomodoroContext.tsx';
import { PomodoroTimerWidget } from './components/PomodoroTimerWidget.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';

import {
  Home,
  BookOpen,
  HelpCircle,
  Bot,
  Layers,
  Radio,
  Users,
  Trophy,
  User as UserIcon,
  Settings,
  FileText,
  GraduationCap,
  Shield,
  Compass,
  Clock
} from 'lucide-react';

const DirectLoginView = lazy(() =>
  import('./views/DirectLoginView.tsx').then(m => ({ default: m.DirectLoginView }))
);
const HomeDashboard = lazy(() =>
  import('./views/HomeDashboard.tsx').then(m => ({ default: m.HomeDashboard }))
);
const SubjectsView = lazy(() =>
  import('./views/SubjectsView.tsx').then(m => ({ default: m.SubjectsView }))
);
const TopicDetailView = lazy(() =>
  import('./views/TopicDetailView.tsx').then(m => ({ default: m.TopicDetailView }))
);
const QuizArenaView = lazy(() =>
  import('./views/QuizArenaView.tsx').then(m => ({ default: m.QuizArenaView }))
);
const AiTutorView = lazy(() =>
  import('./views/AiTutorView.tsx').then(m => ({ default: m.AiTutorView }))
);
const FlashcardsView = lazy(() =>
  import('./views/FlashcardsView.tsx').then(m => ({ default: m.FlashcardsView }))
);
const LiveRoomsView = lazy(() =>
  import('./views/LiveRoomsView.tsx').then(m => ({ default: m.LiveRoomsView }))
);
const CommunityView = lazy(() =>
  import('./views/CommunityView.tsx').then(m => ({ default: m.CommunityView }))
);
const LeaderboardView = lazy(() =>
  import('./views/LeaderboardView.tsx').then(m => ({ default: m.LeaderboardView }))
);
const ProfileView = lazy(() =>
  import('./views/ProfileView.tsx').then(m => ({ default: m.ProfileView }))
);
const SettingsView = lazy(() =>
  import('./views/SettingsView.tsx').then(m => ({ default: m.SettingsView }))
);
const AdminView = lazy(() =>
  import('./views/AdminView.tsx').then(m => ({ default: m.AdminView }))
);
const FilesReaderView = lazy(() =>
  import('./views/FilesReaderView.tsx').then(m => ({ default: m.FilesReaderView }))
);
const MedicalSchoolsPastQuestionsView = lazy(() =>
  import('./views/MedicalSchoolsPastQuestionsView.tsx').then(m => ({
    default: m.MedicalSchoolsPastQuestionsView
  }))
);
const FocusModeView = lazy(() =>
  import('./views/FocusModeView.tsx').then(m => ({ default: m.FocusModeView }))
);

const GoogleLoginModal = lazy(() =>
  import('./components/GoogleLoginModal.tsx').then(m => ({ default: m.GoogleLoginModal }))
);
const ProfileEditModal = lazy(() =>
  import('./components/ProfileEditModal.tsx').then(m => ({ default: m.ProfileEditModal }))
);
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal.tsx').then(m => ({ default: m.GlobalSearchModal }))
);
const AiAssistantModal = lazy(() =>
  import('./components/AiAssistantModal.tsx').then(m => ({ default: m.AiAssistantModal }))
);
const HostQuizModal = lazy(() =>
  import('./components/HostQuizModal.tsx').then(m => ({ default: m.HostQuizModal }))
);
const LiveQuizRoomModal = lazy(() =>
  import('./components/LiveQuizRoomModal.tsx').then(m => ({ default: m.LiveQuizRoomModal }))
);
const BadgeUnlockedModal = lazy(() =>
  import('./components/BadgeUnlockedModal.tsx').then(m => ({ default: m.BadgeUnlockedModal }))
);

const ViewLoadingFallback: React.FC<{ label?: string }> = ({ label = 'Loading view...' }) => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center py-12 text-[#0F172A] dark:text-[#F8FAFC]">
    <div className="w-8 h-8 border-3 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent rounded-full animate-spin mb-3" />
    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">{label}</p>
  </div>
);

function MainApp() {
  const {
    user,
    isLoading,
    celebratingBadge,
    dismissBadgeCelebration,
    showGoogleLoginModal,
    showProfileEditModal
  } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // Modals state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiContextTopic, setAiContextTopic] = useState<string | undefined>(undefined);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | null>(null);
  const [isHostQuizOpen, setIsHostQuizOpen] = useState(false);
  const [activeLiveRoomCode, setActiveLiveRoomCode] = useState<string | null>(null);

  const openAiAssistant = (prompt?: string, topicTitle?: string) => {
    setAiContextTopic(topicTitle);
    setAiInitialPrompt(prompt || null);
    setIsAiOpen(true);
  };

  // Quiz Arena parameters when launching from a topic or subject
  const [quizArenaParams, setQuizArenaParams] = useState<{ subjectId?: string; topicId?: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    const handleHashNavigation = () => {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#topic-')) {
        const topicIdFromHash = hash.replace('#topic-', '');
        if (topicIdFromHash) {
          setSelectedTopicId(topicIdFromHash);
          setCurrentTab('topic-detail');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    handleHashNavigation();
    window.addEventListener('hashchange', handleHashNavigation);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleHashNavigation);
    };
  }, []);

  const navigateTab = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    navigateTab('topic-detail');
  };

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    navigateTab('learn');
  };

  const handleOpenQuizArena = (params?: { subjectId?: string; topicId?: string }) => {
    if (params) {
      setQuizArenaParams(params);
    }
    navigateTab('assessments');
  };

  const handleOpenLiveRoom = (code: string) => {
    setActiveLiveRoomCode(code);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex flex-col items-center justify-center text-[#0F172A] dark:text-[#F8FAFC]">
        <div className="w-10 h-10 border-3 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wide">
          Loading MedicStrong...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={<ViewLoadingFallback label="Opening MedicStrong..." />}>
        <DirectLoginView />
      </Suspense>
    );
  }

  const sidebarSections = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'assessments', label: 'Assessments', icon: HelpCircle },
    { id: 'ai-tutor', label: 'AI Tutor', icon: Bot },
    { id: 'flashcards', label: 'Flashcards', icon: Layers },
    { id: 'live-rooms', label: 'Live Rooms', icon: Radio },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const isAssessmentTab = currentTab === 'assessments' || currentTab === 'quiz';

  return (
    <div className="min-h-screen w-full max-w-full bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col font-sans overflow-x-clip">
      {/* Top Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={navigateTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAi={() => openAiAssistant(undefined, aiContextTopic)}
        onOpenHostQuiz={() => setIsHostQuizOpen(true)}
      />

      {/* Workspace Shell: Persistent Desktop Sidebar + Main Content */}
      <div className="flex-1 min-w-0 max-w-[1440px] w-full mx-auto flex gap-6 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12">
        {/* Desktop 10-Section Navigation Sidebar */}
        <aside className="hidden md:flex md:flex-col w-56 lg:w-60 shrink-0 space-y-5">
          <nav
            aria-label="Workspace Sections"
            className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-2.5 space-y-1 sticky top-20"
          >
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              MedicStrong 2.0
            </div>
            {sidebarSections.map(item => {
              const Icon = item.icon;
              const active =
                currentTab === item.id ||
                (item.id === 'learn' && currentTab === 'topic-detail') ||
                (item.id === 'assessments' && isAssessmentTab);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white font-bold shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-1">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Study Tools
              </div>
              <button
                type="button"
                onClick={() => navigateTab('atlas')}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  currentTab === 'atlas'
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>3D Anatomy Atlas</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('files')}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  currentTab === 'files'
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Slide &amp; File Reader</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('past-questions')}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  currentTab === 'past-questions'
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>MBBS Past Exams</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('focus-mode')}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  currentTab === 'focus-mode'
                    ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] font-semibold'
                }`}
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span>Focus Mode (25m)</span>
              </button>

              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => navigateTab('admin')}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                    currentTab === 'admin'
                      ? 'bg-[#0F172A] dark:bg-[#3B82F6] text-white font-bold'
                      : 'text-[#1D4ED8] dark:text-[#93C5FD] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B] font-bold'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Faculty Admin</span>
                </button>
              )}
            </div>
          </nav>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0">
          <Suspense fallback={<ViewLoadingFallback />}>
            {currentTab === 'dashboard' && (
              <HomeDashboard
                onSelectTopic={handleSelectTopic}
                onSelectSubject={handleSelectSubject}
                onOpenQuizArena={handleOpenQuizArena}
                onOpenHostQuiz={() => setIsHostQuizOpen(true)}
                onOpenLiveRoom={handleOpenLiveRoom}
                onOpenAiTutor={() => openAiAssistant(undefined, undefined)}
                onNavigateTab={navigateTab}
              />
            )}

            {(currentTab === 'learn' || currentTab === 'atlas') && (
              <SubjectsView
                onSelectTopic={handleSelectTopic}
                onOpenQuizArena={handleOpenQuizArena}
                selectedSubjectId={selectedSubjectId}
                onNavigateTab={navigateTab}
                onOpenAi={(prompt, topicTitle) => openAiAssistant(prompt, topicTitle)}
                initialSubView={currentTab === 'atlas' ? 'atlas' : 'curriculum'}
              />
            )}

            {currentTab === 'files' && (
              <FilesReaderView
                onLaunchQuizFromTopic={(sId, tId) => {
                  handleOpenQuizArena({ subjectId: sId, topicId: tId });
                }}
              />
            )}

            {currentTab === 'past-questions' && (
              <MedicalSchoolsPastQuestionsView
                onBackToDashboard={() => navigateTab('dashboard')}
                onOpenTopic={topicId => handleSelectTopic(topicId)}
                onOpenFocusMode={() => navigateTab('focus-mode')}
              />
            )}

            {currentTab === 'focus-mode' && <FocusModeView onNavigateTab={navigateTab} />}

            {currentTab === 'topic-detail' && selectedTopicId && (
              <TopicDetailView
                topicId={selectedTopicId}
                onBack={() => navigateTab('learn')}
                onSelectTopic={handleSelectTopic}
                onTakeQuiz={(sId, tId) => {
                  handleOpenQuizArena({ subjectId: sId, topicId: tId });
                }}
                onOpenAi={(prompt, topicTitle) => openAiAssistant(prompt, topicTitle)}
                onOpenPastQuestions={() => navigateTab('past-questions')}
                onOpenFocusMode={() => navigateTab('focus-mode')}
              />
            )}

            {isAssessmentTab && (
              <QuizArenaView
                key={`${quizArenaParams?.subjectId || ''}_${quizArenaParams?.topicId || ''}`}
                initialSubjectId={quizArenaParams?.subjectId}
                initialTopicId={quizArenaParams?.topicId}
                onOpenHostQuiz={() => setIsHostQuizOpen(true)}
                onOpenLiveRoom={handleOpenLiveRoom}
              />
            )}

            {currentTab === 'ai-tutor' && (
              <AiTutorView
                onNavigateTab={navigateTab}
                initialTopic={aiContextTopic}
                initialPrompt={aiInitialPrompt}
                onPromptConsumed={() => setAiInitialPrompt(null)}
              />
            )}

            {currentTab === 'flashcards' && <FlashcardsView />}

            {currentTab === 'live-rooms' && (
              <LiveRoomsView
                onOpenHostQuiz={() => setIsHostQuizOpen(true)}
                onOpenLiveRoom={handleOpenLiveRoom}
              />
            )}

            {currentTab === 'community' && <CommunityView />}

            {currentTab === 'leaderboard' && (
              <LeaderboardView
                onChallengeUser={() => {
                  navigateTab('assessments');
                }}
              />
            )}

            {currentTab === 'profile' && <ProfileView />}

            {currentTab === 'settings' && <SettingsView onNavigateTab={navigateTab} />}

            {currentTab === 'admin' && <AdminView />}
          </Suspense>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={navigateTab}
        onOpenHostQuiz={() => setIsHostQuizOpen(true)}
        onOpenAi={() => openAiAssistant(undefined, undefined)}
      />

      {/* Lazy-Loaded Global Modals */}
      <Suspense fallback={null}>
        {showGoogleLoginModal && <GoogleLoginModal />}
        {showProfileEditModal && <ProfileEditModal />}
        {isSearchOpen && (
          <GlobalSearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectTopic={handleSelectTopic}
            onSelectSubject={handleSelectSubject}
          />
        )}
        {isAiOpen && (
          <AiAssistantModal
            isOpen={isAiOpen}
            onClose={() => setIsAiOpen(false)}
            initialTopic={aiContextTopic}
            initialPrompt={aiInitialPrompt}
            onPromptConsumed={() => setAiInitialPrompt(null)}
            onOpenFullWorkspace={() => navigateTab('ai-tutor')}
          />
        )}
        {isHostQuizOpen && (
          <HostQuizModal
            isOpen={isHostQuizOpen}
            onClose={() => setIsHostQuizOpen(false)}
            onRoomCreated={code => {
              setActiveLiveRoomCode(code);
            }}
          />
        )}
        {activeLiveRoomCode && (
          <LiveQuizRoomModal
            roomCode={activeLiveRoomCode}
            isOpen={!!activeLiveRoomCode}
            onClose={() => setActiveLiveRoomCode(null)}
          />
        )}
        {celebratingBadge && (
          <BadgeUnlockedModal
            badge={celebratingBadge}
            onClose={dismissBadgeCelebration}
            onViewAllBadges={() => navigateTab('profile')}
          />
        )}
      </Suspense>

      {/* Offline Connectivity Status Notification */}
      <OfflineIndicator />

      {/* Persistent Pomodoro Focus Timer Widget */}
      <PomodoroTimerWidget variant="floating" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PomodoroProvider>
          <MainApp />
        </PomodoroProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
