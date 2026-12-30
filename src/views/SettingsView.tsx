import React from 'react';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  User as UserIcon,
  Shield,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Building2,
  GraduationCap,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { DownloadAppBanner } from '../components/DownloadAppBanner.tsx';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface Props {
  onNavigateTab: (tab: string) => void;
}

export const SettingsView: React.FC<Props> = ({ onNavigateTab }) => {
  const {
    user,
    theme,
    toggleTheme,
    setShowProfileEditModal,
    setShowGoogleLoginModal,
    logout
  } = useAuth();

  const safeAvatar = resolveSafeAvatar(user?.avatar, user?.name);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
            <SettingsIcon className="w-4 h-4" />
            <span>Workspace &amp; Account Preferences</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
            Manage your appearance theme, medical school track, offline install, and verified session.
          </p>
        </div>
      </div>

      {/* Academic Profile Card */}
      <section className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={safeAvatar}
              alt={user?.name || 'Student'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-[#CBD5E1] dark:border-[#334155] shrink-0"
            />
            <div className="min-w-0 space-y-0.5">
              <div className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                {user?.name}
              </div>
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                {user?.email}
              </div>
              <div className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Google Account · {user?.role === 'admin' ? 'Administrator' : 'Student'}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProfileEditModal(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
          >
            <UserIcon className="w-4 h-4" />
            <span>Edit Academic Profile</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#F1F5F9] dark:border-[#1E293B]">
          <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>University</span>
            </div>
            <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1 truncate">
              {user?.university || 'Not set'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Academic Level</span>
            </div>
            <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1 truncate">
              {user?.levelOfStudy || 'Preclinical MBBS'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Target Exam</span>
            </div>
            <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1 truncate">
              {user?.targetExam || 'MBBS / USMLE Step 1'}
            </div>
          </div>
        </div>
      </section>

      {/* Appearance & Theme */}
      <section className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            Appearance Mode
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Switch between Crisp Light (Royal Blue &amp; White) and Deep Navy Dark Mode.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#EFF6FF] dark:hover:bg-[#334155] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer transition-colors shrink-0"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-[#F59E0B]" />
              <span>Switch to Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#1D4ED8]" />
              <span>Switch to Dark</span>
            </>
          )}
        </button>
      </section>

      {/* Offline Install Banner */}
      <DownloadAppBanner variant="dashboard" />

      {/* Admin & Account Actions */}
      <section className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Session &amp; Security
        </h2>

        <div className="flex flex-wrap gap-3">
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigateTab('admin')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#1E293B] hover:bg-[#1E293B] dark:hover:bg-[#334155] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Shield className="w-4 h-4 text-[#60A5FA]" />
              <span>Open Admin Content Console</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowGoogleLoginModal(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Switch Google Account</span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-950/70 text-[#DC2626] dark:text-red-300 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </section>
    </div>
  );
};
