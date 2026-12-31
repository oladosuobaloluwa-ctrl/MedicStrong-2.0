import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  signInWithGooglePopup,
  getFirebaseOAuthClientId
} from '../services/firebaseAuth.ts';
import {
  Shield,
  Building,
  GraduationCap,
  Award,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { NigerianUniversitySelect } from '../components/NigerianUniversitySelect.tsx';
import { DownloadAppBanner } from '../components/DownloadAppBanner.tsx';

const GoogleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const DirectLoginView: React.FC<{ onGuestContinue?: () => void }> = () => {
  const { loginWithGoogle, theme, sessionResetNotice } = useAuth();

  const [university, setUniversity] = useState('');
  const [levelOfStudy, setLevelOfStudy] = useState('Year 2 Preclinical');
  const [targetExam, setTargetExam] = useState('MBBS Part 1 & USMLE Step 1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const googleClientId = getFirebaseOAuthClientId();
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (googleClientId && (window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response: any) => {
            if (!response?.credential) return;
            setIsSubmitting(true);
            setErrorMessage(null);
            try {
              const result = await loginWithGoogle({
                googleCredential: response.credential,
                university: university.trim() || undefined,
                levelOfStudy,
                targetExam
              });
              if (!result.ok) {
                setErrorMessage(result.error || 'Could not verify your Google account.');
                return;
              }
              try {
                confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
              } catch {}
            } finally {
              setIsSubmitting(false);
            }
          }
        });

        if (googleBtnContainerRef.current) {
          (window as any).google.accounts.id.renderButton(googleBtnContainerRef.current, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: 'continue_with'
          });
        }
      } catch (e) {
        console.warn('Google Identity Services button unavailable:', e);
      }
    }
  }, [googleClientId, university, levelOfStudy, targetExam, loginWithGoogle]);

  const handleGooglePopup = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const googleUser = await signInWithGooglePopup();
      if (!googleUser) {
        setErrorMessage('Sign-in was cancelled. Tap Continue with Google whenever you are ready.');
        return;
      }
      if (!googleUser.idToken) {
        setErrorMessage('Google sign-in did not return a token. Please try again.');
        return;
      }

      const result = await loginWithGoogle({
        idToken: googleUser.idToken,
        university: university.trim() || undefined,
        levelOfStudy,
        targetExam
      });

      if (!result.ok) {
        setErrorMessage(result.error || 'Unable to verify your Gmail account.');
        return;
      }

      try {
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
      } catch {}
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMessage('Sign-in was cancelled. Tap Continue with Google whenever you are ready.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage('Your browser blocked the Google sign-in popup. Please allow popups for this site and tap again.');
      } else if (code === 'auth/network-request-failed') {
        setErrorMessage('Network error during sign-in. Please check your internet connection and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMessage(
          `This domain (${window.location.hostname}) must be added to Authorized Domains in Firebase Authentication before Google sign-in can complete.`
        );
      } else {
        setErrorMessage(err?.message || 'Google sign-in failed. Please check your connection and retry.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#1D4ED8] text-white font-bold text-2xl mb-3 shadow-sm">
          M+
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          MEDICSTRONG
        </h1>
        <p className="mt-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
          Study. Compete. Improve. Become Stronger.
        </p>
        <p className="mt-2 text-xs text-[#475569] dark:text-[#94A3B8] max-w-sm mx-auto leading-relaxed">
          Sign in with your verified Google / Gmail account to unlock the 3D Anatomical Atlas, Socratic AI Tutor, Live Study Rooms, and MBBS assessments.
        </p>
        {sessionResetNotice && (
          <div className="mt-4 max-w-md mx-auto px-4 py-2.5 rounded-xl bg-[#EFF6FF] dark:bg-[#172554]/60 border border-[#BFDBFE] dark:border-[#1E3A8A] text-xs font-semibold text-[#1E3A8A] dark:text-[#BFDBFE]">
            Our database has been refreshed. Please sign in again with Google to start fresh.
          </div>
        )}
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white dark:bg-[#0F172A] py-6 px-5 sm:py-8 sm:px-9 shadow-sm rounded-3xl border border-[#E2E8F0] dark:border-[#1E293B] space-y-5">
          {errorMessage && (
            <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1 leading-snug">{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="min-h-[32px] min-w-[32px] flex items-center justify-center font-bold cursor-pointer shrink-0"
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <span>Medical School / University (Optional)</span>
              </label>
              <NigerianUniversitySelect
                value={university}
                onChange={setUniversity}
                placeholder="Search Nigerian & international medical schools..."
                theme={theme === 'dark' ? 'dark' : 'light'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
                  <span>Stage / Year</span>
                </label>
                <select
                  value={levelOfStudy}
                  onChange={e => setLevelOfStudy(e.target.value)}
                  className="w-full min-h-[46px] text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="Year 1 Preclinical">Year 1 Preclinical</option>
                  <option value="Year 2 Preclinical">Year 2 Preclinical</option>
                  <option value="MBBS Part 1">MBBS Part 1</option>
                  <option value="Year 3 Clinical">Year 3 Clinical</option>
                  <option value="Final Year MBBS">Final Year MBBS</option>
                  <option value="Intern Doctor">Intern Doctor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
                  <span>Target Exam</span>
                </label>
                <select
                  value={targetExam}
                  onChange={e => setTargetExam(e.target.value)}
                  className="w-full min-h-[46px] text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="MBBS Part 1 & USMLE Step 1">MBBS Part 1 & USMLE Step 1</option>
                  <option value="USMLE Step 1">USMLE Step 1</option>
                  <option value="Preclinical MBBS Finals">Preclinical MBBS Finals</option>
                  <option value="USMLE Step 2 CK">USMLE Step 2 CK</option>
                  <option value="PLAB 1 / UKMLA">PLAB 1 / UKMLA</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGooglePopup}
              className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-sm disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="bg-white rounded-full p-1 flex items-center justify-center">
                  <GoogleIcon />
                </span>
              )}
              <span className="text-sm font-bold">
                {isSubmitting ? 'Connecting to Google...' : 'Continue with Google / Gmail'}
              </span>
            </button>

            <div ref={googleBtnContainerRef} className="w-full empty:hidden" />
          </div>

          <div className="p-3.5 bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#DBEAFE] dark:border-[#334155] rounded-2xl flex items-start gap-2.5 text-left">
            <Shield className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
            <p className="text-xs text-[#1E3A8A] dark:text-[#CBD5E1] leading-relaxed">
              Verified Google OAuth 2.0 sign-in. Your Gmail account is checked directly by Google so every student profile, XP score, and leaderboard entry belongs to a real student.
            </p>
          </div>

          <DownloadAppBanner variant="compact" />
        </div>
      </div>
    </div>
  );
};
