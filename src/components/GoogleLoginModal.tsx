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
import { X, Shield, AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react';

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

export const GoogleLoginModal: React.FC = () => {
  const { showGoogleLoginModal, setShowGoogleLoginModal, loginWithGoogle } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showOpenNewTabHint, setShowOpenNewTabHint] = useState(false);
  const [gisAvailable, setGisAvailable] = useState(false);
  const gsiButtonRef = useRef<HTMLDivElement | null>(null);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    if (!showGoogleLoginModal) return;
    setErrorMessage(null);
    setShowOpenNewTabHint(false);
  }, [showGoogleLoginModal]);

  useEffect(() => {
    if (!showGoogleLoginModal || !GOOGLE_OAUTH_CLIENT_ID || typeof window === 'undefined') return;
    const gsi = (window as any).google?.accounts?.id;
    if (!gsi || !gsiButtonRef.current) return;

    try {
      gsi.initialize({
        client_id: GOOGLE_OAUTH_CLIENT_ID,
        callback: async (response: { credential?: string }) => {
          if (!response?.credential) {
            setErrorMessage('[auth/missing-credential] Google sign-in did not return a credential.');
            return;
          }
          setIsSubmitting(true);
          setErrorMessage(null);
          try {
            const googleUser = await signInWithGoogleCredential(response.credential);
            const result = await loginWithGoogle({
              idToken: googleUser.idToken,
              firebaseUser: googleUser.firebaseUser
            });
            if (!result.ok) {
              setErrorMessage(result.error || '[auth/login-failed] Unable to verify your Google account.');
            } else if (!auth.currentUser && !result.user) {
              setErrorMessage('[auth/no-user] Sign-in completed, but no signed-in Firebase user is set.');
            }
          } catch (err: any) {
            setErrorMessage(formatFirebaseAuthError(err));
          } finally {
            setIsSubmitting(false);
          }
        },
        error_callback: (err: any) => {
          const code = err?.type ? `[${err.type}] ` : '[gis_error] ';
          setErrorMessage(`${code}${err?.message || 'Failed to open Google picker.'}`);
        }
      });

      gsiButtonRef.current.innerHTML = '';
      gsi.renderButton(gsiButtonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: Math.min(340, gsiButtonRef.current.clientWidth || 300)
      });
      setGisAvailable(true);
    } catch (err: any) {
      setGisAvailable(false);
      setErrorMessage(formatFirebaseAuthError(err));
    }
  }, [showGoogleLoginModal, loginWithGoogle]);

  if (!showGoogleLoginModal) return null;

  const handleGoogleRedirectLogin = async () => {
    if (isInIframe) {
      setShowOpenNewTabHint(true);
      setErrorMessage(
        '[auth/operation-not-supported-in-this-environment] Google sign-in cannot redirect inside an embedded preview frame. Open the app in a new tab to sign in.'
      );
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);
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

  const handleGooglePopupLogin = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setShowOpenNewTabHint(false);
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
        firebaseUser: googleUser.firebaseUser || auth.currentUser || undefined
      });
      if (!result.ok) {
        setErrorMessage(result.error || '[auth/login-failed] Unable to sign in with Google.');
      } else if (!auth.currentUser && !result.user) {
        setErrorMessage('[auth/no-user] Popup finished without an active Firebase session.');
      }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl max-w-md w-full shadow-2xl border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-[#0F172A] text-white relative border-b border-[#1E293B]">
          <button
            type="button"
            onClick={() => setShowGoogleLoginModal(false)}
            className="absolute right-4 top-4 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close sign in dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white font-black flex items-center justify-center text-sm shadow-sm">
              M+
            </span>
            <span className="font-extrabold tracking-tight text-white text-base">MEDICSTRONG</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">Sign in with Gmail</h3>
          <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
            Any student can sign in with their own Google / Gmail account.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-semibold space-y-2 leading-snug"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="break-words">{errorMessage}</span>
              </div>
              {showOpenNewTabHint && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open App in New Tab</span>
                </a>
              )}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGooglePopupLogin}
              className="w-full min-h-[56px] py-3.5 px-4 rounded-2xl border-2 border-[#CBD5E1] dark:border-[#334155] hover:border-[#1D4ED8] bg-[#F8FAFC] dark:bg-[#1E293B] transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm active:scale-[0.99] disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-[#1D4ED8] border-t-transparent rounded-full animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              <div className="text-left">
                <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] block">
                  {isSubmitting ? 'Connecting to Google...' : 'Continue with Google / Gmail'}
                </span>
                <span className="block text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium">
                  Choose any Gmail account on this device
                </span>
              </div>
            </button>

            <div
              ref={gsiButtonRef}
              className={gisAvailable ? 'flex justify-center min-h-[44px]' : 'hidden'}
            />

            {!isInIframe && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleRedirectLogin}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors cursor-pointer disabled:opacity-50"
              >
                Popup blocked on mobile? Sign in via Redirect
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#DBEAFE] dark:border-[#334155] p-3.5 space-y-1.5 text-xs text-[#1E3A8A] dark:text-[#CBD5E1]">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
              <span>Your own verified student account</span>
            </div>
            <p className="text-[11px] leading-relaxed opacity-90">
              Your name, Gmail address, and study progress are synced privately to your account.
            </p>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8]">
            <Shield className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Verified Google OAuth 2.0 sign-in</span>
          </div>
        </div>
      </div>
    </div>
  );
};
