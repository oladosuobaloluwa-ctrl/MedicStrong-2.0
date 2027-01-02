import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  auth,
  GOOGLE_OAUTH_CLIENT_ID,
  formatFirebaseAuthError,
  signInWithGoogleCredential,
  signInWithGooglePopup,
  signInWithGoogleRedirect
} from '../services/firebaseAuth.ts';
import {
  Shield,
  Building,
  GraduationCap,
  Award,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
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
  const {
    loginWithGoogle,
    theme,
    sessionResetNotice,
    authErrorNotice,
    clearAuthErrorNotice,
    saveError,
    clearSaveError
  } = useAuth();

  const [university, setUniversity] = useState('');
  const [levelOfStudy, setLevelOfStudy] = useState('Year 2 Preclinical');
  const [targetExam, setTargetExam] = useState('MBBS Part 1 & USMLE Step 1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showOpenNewTabHint, setShowOpenNewTabHint] = useState(false);
  const [gisAvailable, setGisAvailable] = useState(false);
  const gsiButtonRef = useRef<HTMLDivElement | null>(null);
  const latestFormRef = useRef({ university, levelOfStudy, targetExam });
  latestFormRef.current = { university, levelOfStudy, targetExam };

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const visibleError = errorMessage || saveError || authErrorNotice;

  const dismissAllErrors = () => {
    setErrorMessage(null);
    clearSaveError();
    clearAuthErrorNotice();
  };

  // Initialize official Google Sign-In button backed by signInWithCredential & matching OAuth Client ID
  useEffect(() => {
    if (!GOOGLE_OAUTH_CLIENT_ID || typeof window === 'undefined') return;
    let cancelled = false;

    const tryInitGis = () => {
      const gsi = (window as any).google?.accounts?.id;
      if (!gsi || !gsiButtonRef.current || cancelled) return false;

      try {
        gsi.initialize({
          client_id: GOOGLE_OAUTH_CLIENT_ID,
          callback: async (response: { credential?: string }) => {
            if (!response?.credential) {
              setErrorMessage(
                '[auth/missing-credential] Google sign-in did not return an ID credential.'
              );
              return;
            }
            setIsSubmitting(true);
            setErrorMessage(null);
            clearAuthErrorNotice();
            setShowOpenNewTabHint(false);
            try {
              const googleUser = await signInWithGoogleCredential(response.credential);
              const form = latestFormRef.current;
              const result = await loginWithGoogle({
                idToken: googleUser.idToken,
                firebaseUser: googleUser.firebaseUser,
                university: form.university.trim() || undefined,
                levelOfStudy: form.levelOfStudy,
                targetExam: form.targetExam
              });
              if (!result.ok) {
                setErrorMessage(result.error || '[auth/login-failed] Unable to complete sign-in.');
                return;
              }
              if (!auth.currentUser && !result.user) {
                setErrorMessage(
                  '[auth/no-user] Google credential completed, but no signed-in Firebase user is set.'
                );
                return;
              }
              import('canvas-confetti')
                .then(m => m.default({ particleCount: 55, spread: 65, origin: { y: 0.6 } }))
                .catch(() => {});
            } catch (err: any) {
              setErrorMessage(formatFirebaseAuthError(err));
            } finally {
              setIsSubmitting(false);
            }
          },
          error_callback: (err: any) => {
            const code = err?.type ? `[${err.type}] ` : '[gis_error] ';
            const detail = err?.message || 'Google credential sign-in could not start.';
            setErrorMessage(`${code}${detail}`);
          }
        });

        gsiButtonRef.current.innerHTML = '';
        gsi.renderButton(gsiButtonRef.current, {
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          type: 'standard',
          shape: 'pill',
          text: 'continue_with',
          width: Math.min(360, gsiButtonRef.current.clientWidth || 320)
        });
        setGisAvailable(true);
        return true;
      } catch (err: any) {
        setErrorMessage(formatFirebaseAuthError(err));
        return false;
      }
    };

    if (!tryInitGis()) {
      const interval = window.setInterval(() => {
        if (tryInitGis()) window.clearInterval(interval);
      }, 400);
      const timeout = window.setTimeout(() => window.clearInterval(interval), 8000);
      return () => {
        cancelled = true;
        window.clearInterval(interval);
        window.clearTimeout(timeout);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [loginWithGoogle, clearAuthErrorNotice, theme]);

  const savePendingOnboarding = () => {
    try {
      sessionStorage.setItem(
        'medicstrong_pending_onboarding',
        JSON.stringify({
          university: university.trim() || undefined,
          levelOfStudy,
          targetExam
        })
      );
    } catch {}
  };

  const handleGoogleRedirect = async () => {
    if (isInIframe) {
      setShowOpenNewTabHint(true);
      setErrorMessage(
        '[auth/operation-not-supported-in-this-environment] Google sign-in cannot redirect inside an embedded preview frame. Tap "Open App in New Tab" below.'
      );
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);
    clearAuthErrorNotice();
    savePendingOnboarding();
    try {
      try {
        sessionStorage.setItem('medicstrong_google_redirect_pending', '1');
      } catch {}
      await signInWithGoogleRedirect();
    } catch (err: any) {
      try {
        sessionStorage.removeItem('medicstrong_google_redirect_pending');
      } catch {}
      setIsSubmitting(false);
      setErrorMessage(formatFirebaseAuthError(err));
    }
  };

  const handleGooglePopup = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    clearAuthErrorNotice();
    setShowOpenNewTabHint(false);
    savePendingOnboarding();
    try {
      const googleUser = await signInWithGooglePopup();
      if (!googleUser?.firebaseUser && !auth.currentUser) {
        setErrorMessage(
          '[auth/no-user] Google sign-in popup closed, but no signed-in Firebase user was set.'
        );
        return;
      }
      const result = await loginWithGoogle({
        idToken: googleUser.idToken,
        firebaseUser: googleUser.firebaseUser || auth.currentUser || undefined,
        university: university.trim() || undefined,
        levelOfStudy,
        targetExam
      });

      if (!result.ok) {
        setErrorMessage(result.error || '[auth/login-failed] Unable to sign in with Google.');
        return;
      }

      if (!auth.currentUser && !result.user) {
        setErrorMessage(
          '[auth/no-user] Popup finished without an active Firebase session. Please try again.'
        );
        return;
      }

      import('canvas-confetti')
        .then(m => m.default({ particleCount: 55, spread: 65, origin: { y: 0.6 } }))
        .catch(() => {});
    } catch (err: any) {
      const code = err?.code || '';
      if (
        isInIframe &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/internal-error')
      ) {
        setShowOpenNewTabHint(true);
      }
      setErrorMessage(formatFirebaseAuthError(err));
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
          {visibleError && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl text-red-700 dark:text-red-300 text-xs font-semibold space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="flex-1 leading-snug break-words">{visibleError}</span>
                <button
                  type="button"
                  onClick={dismissAllErrors}
                  className="min-h-[32px] min-w-[32px] flex items-center justify-center font-bold cursor-pointer shrink-0"
                  aria-label="Dismiss error"
                >
                  ✕
                </button>
              </div>
              {showOpenNewTabHint && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open App in New Tab to Sign In</span>
                </a>
              )}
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

            <div
              ref={gsiButtonRef}
              className={gisAvailable ? 'flex justify-center min-h-[44px]' : 'hidden'}
            />

            {!isInIframe && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleRedirect}
                className="w-full min-h-[42px] py-2 px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:border-[#1D4ED8] transition-colors cursor-pointer disabled:opacity-50"
              >
                Popup blocked on mobile? Sign in via Redirect
              </button>
            )}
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
