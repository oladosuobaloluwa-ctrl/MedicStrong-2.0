import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { User, AppNotification, Achievement } from '../types/index.ts';
import { createInitialsAvatarUri } from '../utils/avatar.ts';
import {
  auth,
  FIREBASE_PROJECT_ID,
  consumeGoogleRedirectResult,
  logoutFirebaseAuth,
  subscribeToAuthState,
  waitForFirebaseAuthReady,
  formatFirebaseAuthError
} from '../services/firebaseAuth.ts';
import {
  dbFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  sanitizeForFirestore
} from '../services/firebaseFirestore.ts';

interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
}

interface GoogleLoginPayload {
  idToken?: string;
  googleCredential?: string;
  firebaseUser?: FirebaseUser;
  university?: string;
  levelOfStudy?: string;
  targetExam?: string;
}

interface AuthContextType {
  user: User | null;
  levelInfo: LevelInfo | null;
  notifications: AppNotification[];
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithGoogle: (payload: GoogleLoginPayload) => Promise<{ ok: boolean; error?: string; user?: User }>;
  loginWithCredentials: (data: GoogleLoginPayload) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profileData: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  checkInDailyStreak: () => Promise<{ success: boolean; bonusXP?: number; currentStreak?: number }>;
  markNotificationRead: (id: string) => void;
  showGoogleLoginModal: boolean;
  setShowGoogleLoginModal: (show: boolean) => void;
  showProfileEditModal: boolean;
  setShowProfileEditModal: (show: boolean) => void;
  celebratingBadge: Achievement | null;
  celebrateBadges: (badges: Achievement[]) => void;
  dismissBadgeCelebration: () => void;
  checkAchievements: () => Promise<Achievement[]>;
  recordActivity: (activityType: string, meta?: any) => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  sessionResetNotice: boolean;
  clearSessionResetNotice: () => void;
  authErrorNotice: string | null;
  clearAuthErrorNotice: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'medicstrong_user_id';
const AUTH_EPOCH_KEY = 'medicstrong_auth_epoch';
const CLIENT_AUTH_EPOCH = 'db-reset-2026-12-30-v2';
const OWNER_ADMIN_EMAIL = 'oladosuobaloluwa@gmail.com';

function calculateClientLevelInfo(xp = 0): LevelInfo {
  const levels = [
    { level: 1, title: 'Medical Novice', minXp: 0, maxXp: 500 },
    { level: 2, title: 'Anatomy Apprentice', minXp: 500, maxXp: 1500 },
    { level: 3, title: 'Clinical Clerk', minXp: 1500, maxXp: 3500 },
    { level: 4, title: 'House Officer', minXp: 3500, maxXp: 7000 },
    { level: 5, title: 'Chief Resident', minXp: 7000, maxXp: 15000 }
  ];
  const matched =
    [...levels].reverse().find(l => xp >= l.minXp) || levels[0];
  return {
    level: matched.level,
    title: matched.title,
    currentLevelXp: matched.minXp,
    nextLevelXp: matched.maxXp
  };
}

function readPendingOnboarding(): {
  university?: string;
  levelOfStudy?: string;
  targetExam?: string;
} {
  try {
    const raw = sessionStorage.getItem('medicstrong_pending_onboarding');
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function clearPendingOnboarding() {
  try {
    sessionStorage.removeItem('medicstrong_pending_onboarding');
  } catch {}
}

function clearLegacyLocalAuthData() {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (
        k &&
        (k === STORAGE_KEY ||
          k.startsWith('medicstrong_cached_user_') ||
          k.startsWith('medicstrong_cached_level_'))
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {}
  try {
    (window as any).google?.accounts?.id?.disableAutoSelect?.();
  } catch {}
}

function persistLocalUser(u: User, lvl?: LevelInfo | null) {
  try {
    localStorage.setItem(AUTH_EPOCH_KEY, CLIENT_AUTH_EPOCH);
    localStorage.setItem(STORAGE_KEY, u.id);
    localStorage.setItem(`medicstrong_cached_user_${u.id}`, JSON.stringify(u));
    localStorage.setItem(`medicstrong_cached_user_email_${u.email.toLowerCase()}`, JSON.stringify(u));
    if (lvl) {
      localStorage.setItem(`medicstrong_cached_level_${u.id}`, JSON.stringify(lvl));
    }
  } catch {}
}

function buildFallbackUserFromFirebase(
  fbUser: FirebaseUser,
  prefs?: { university?: string; levelOfStudy?: string; targetExam?: string }
): { user: User; levelInfo: LevelInfo } {
  const email = (fbUser.email || '').trim().toLowerCase();
  const displayName = (fbUser.displayName || email.split('@')[0] || 'Medical Student').trim();
  const id = `google-${fbUser.uid}`;
  const today = new Date().toISOString().split('T')[0];

  let cached: Partial<User> | null = null;
  try {
    const byId = localStorage.getItem(`medicstrong_cached_user_${id}`);
    const byEmail = email ? localStorage.getItem(`medicstrong_cached_user_email_${email}`) : null;
    if (byId) cached = JSON.parse(byId);
    else if (byEmail) cached = JSON.parse(byEmail);
  } catch {}

  const xp = typeof cached?.xp === 'number' ? cached.xp : 0;
  const lvl = calculateClientLevelInfo(xp);

  const built: User = {
    id,
    name: displayName || cached?.name || 'Medical Student',
    email: email || cached?.email || '',
    avatar: fbUser.photoURL || cached?.avatar || createInitialsAvatarUri(displayName),
    university:
      (prefs?.university && prefs.university.trim()) ||
      cached?.university ||
      'Medical Student',
    levelOfStudy:
      prefs?.levelOfStudy || cached?.levelOfStudy || 'Preclinical MBBS',
    targetExam:
      prefs?.targetExam || cached?.targetExam || 'MBBS / USMLE Step 1',
    xp,
    level: lvl.level,
    levelTitle: lvl.title,
    currentStreak: typeof cached?.currentStreak === 'number' ? cached.currentStreak : 1,
    longestStreak: typeof cached?.longestStreak === 'number' ? cached.longestStreak : 1,
    lastActiveDate: today,
    activityDays: Array.isArray(cached?.activityDays)
      ? Array.from(new Set([...cached.activityDays, today]))
      : [today],
    quizzesTaken: typeof cached?.quizzesTaken === 'number' ? cached.quizzesTaken : 0,
    quizzesWon: typeof cached?.quizzesWon === 'number' ? cached.quizzesWon : 0,
    totalQuestionsAnswered:
      typeof cached?.totalQuestionsAnswered === 'number' ? cached.totalQuestionsAnswered : 0,
    correctAnswers: typeof cached?.correctAnswers === 'number' ? cached.correctAnswers : 0,
    rank: typeof cached?.rank === 'number' ? cached.rank : 1,
    achievements: Array.isArray(cached?.achievements) ? cached.achievements : [],
    role:
      email === OWNER_ADMIN_EMAIL
        ? 'admin'
        : cached?.role || 'student',
    completedTopicIds: Array.isArray(cached?.completedTopicIds) ? cached.completedTopicIds : [],
    inProgressTopicIds: Array.isArray(cached?.inProgressTopicIds) ? cached.inProgressTopicIds : [],
    friendsCount: typeof cached?.friendsCount === 'number' ? cached.friendsCount : 0,
    bio: cached?.bio || ''
  };

  return { user: built, levelInfo: lvl };
}

async function syncUserToFirestore(fbUser: FirebaseUser, profile: User) {
  if (!fbUser.uid || !fbUser.emailVerified) return;
  try {
    const publicRef = doc(dbFirestore, 'users', fbUser.uid);
    const snap = await getDoc(publicRef);
    if (!snap.exists()) {
      await setDoc(
        publicRef,
        sanitizeForFirestore({
          uid: fbUser.uid,
          displayName: profile.name.slice(0, 120),
          avatarUrl: (profile.avatar || '').slice(0, 2048),
          university: (profile.university || 'Medical Student').slice(0, 180),
          academicLevel: (profile.levelOfStudy || 'Preclinical MBBS').slice(0, 80),
          xp: 0,
          currentStreak: 1,
          role: 'student',
          onboardingCompleted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        })
      );
    }
    if (profile.email) {
      const privateRef = doc(dbFirestore, 'users', fbUser.uid, 'private', 'profile');
      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        await setDoc(
          privateRef,
          sanitizeForFirestore({
            uid: fbUser.uid,
            email: profile.email.slice(0, 254),
            preferredCourses: (profile.targetExam || '').slice(0, 500),
            updatedAt: serverTimestamp()
          })
        );
      }
    }
  } catch {
    // Non-blocking: Firestore rules/offline mode must never log the user out
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [badgeCelebrationQueue, setBadgeCelebrationQueue] = useState<Achievement[]>([]);
  const [sessionResetNotice, setSessionResetNotice] = useState(false);
  const clearSessionResetNotice = () => setSessionResetNotice(false);
  const [authErrorNotice, setAuthErrorNotice] = useState<string | null>(null);
  const clearAuthErrorNotice = useCallback(() => setAuthErrorNotice(null), []);

  const explicitLoginInFlightRef = useRef(false);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  // Shared Light/Dark Theme State
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('medicstrong_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem('medicstrong_theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (t: 'light' | 'dark') => {
    setThemeState(t);
  };

  const celebratingBadge = badgeCelebrationQueue.length > 0 ? badgeCelebrationQueue[0] : null;

  const celebrateBadges = (badges: Achievement[]) => {
    if (!badges || badges.length === 0) return;
    setBadgeCelebrationQueue(prev => [...prev, ...badges]);
  };

  const dismissBadgeCelebration = () => {
    setBadgeCelebrationQueue(prev => prev.slice(1));
  };

  const loginWithGoogle = useCallback(
    async (
      payload: GoogleLoginPayload
    ): Promise<{ ok: boolean; error?: string; user?: User }> => {
      const fbUser = payload.firebaseUser || auth.currentUser || undefined;
      if (!payload.idToken && !payload.googleCredential && !fbUser) {
        return { ok: false, error: 'Google verification token is required to sign in.' };
      }

      explicitLoginInFlightRef.current = true;
      try {
        const res = await fetch('/api/user/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken: payload.idToken,
            googleCredential: payload.googleCredential,
            university: payload.university,
            levelOfStudy: payload.levelOfStudy,
            targetExam: payload.targetExam
          })
        });

        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');
        const resData = isJson ? await res.json().catch(() => ({})) : {};

        if (res.ok && resData.user) {
          setUser(resData.user);
          setLevelInfo(resData.levelInfo || calculateClientLevelInfo(resData.user.xp));
          setSessionResetNotice(false);
          setAuthErrorNotice(null);
          persistLocalUser(resData.user, resData.levelInfo);
          clearPendingOnboarding();
          if (fbUser) void syncUserToFirestore(fbUser, resData.user);
          setShowGoogleLoginModal(false);
          return { ok: true, user: resData.user };
        }

        // Only reject on an explicit HTTP 401 from a live verification API
        if (res.status === 401 && isJson) {
          const msg =
            resData.error ||
            `Google account verification failed for Firebase project "${FIREBASE_PROJECT_ID}". Please sign in again.`;
          setAuthErrorNotice(msg);
          return { ok: false, error: msg };
        }

        // Static hosts (e.g. GitHub Pages 404/405) or temporary backend unavailability:
        // Keep the verified Firebase Auth user signed in using their Google profile + Firestore.
        if (fbUser) {
          const { user: fallbackUser, levelInfo: fallbackLevel } = buildFallbackUserFromFirebase(
            fbUser,
            {
              university: payload.university,
              levelOfStudy: payload.levelOfStudy,
              targetExam: payload.targetExam
            }
          );
          setUser(fallbackUser);
          setLevelInfo(fallbackLevel);
          setSessionResetNotice(false);
          setAuthErrorNotice(null);
          persistLocalUser(fallbackUser, fallbackLevel);
          clearPendingOnboarding();
          void syncUserToFirestore(fbUser, fallbackUser);
          setShowGoogleLoginModal(false);
          return { ok: true, user: fallbackUser };
        }

        return {
          ok: false,
          error: resData.error || 'Could not verify your Google account. Please try again.'
        };
      } catch (err: any) {
        // Offline or network drop while Firebase Auth is already verified
        if (fbUser) {
          const { user: fallbackUser, levelInfo: fallbackLevel } = buildFallbackUserFromFirebase(
            fbUser,
            {
              university: payload.university,
              levelOfStudy: payload.levelOfStudy,
              targetExam: payload.targetExam
            }
          );
          setUser(fallbackUser);
          setLevelInfo(fallbackLevel);
          setSessionResetNotice(false);
          setAuthErrorNotice(null);
          persistLocalUser(fallbackUser, fallbackLevel);
          clearPendingOnboarding();
          void syncUserToFirestore(fbUser, fallbackUser);
          setShowGoogleLoginModal(false);
          return { ok: true, user: fallbackUser };
        }

        console.error('Error verifying Google login:', err);
        return {
          ok: false,
          error: formatFirebaseAuthError(err) || 'Network error during Google sign-in.'
        };
      } finally {
        explicitLoginInFlightRef.current = false;
      }
    },
    []
  );

  const fetchUserData = useCallback(
    async (userIdToFetch?: string): Promise<boolean> => {
      try {
        const targetId = userIdToFetch || localStorage.getItem(STORAGE_KEY);
        if (!targetId) {
          return false;
        }

        let cachedUserProfile: Partial<User> | null = null;
        const cachedUserStr = localStorage.getItem(`medicstrong_cached_user_${targetId}`);
        const cachedLevelStr = localStorage.getItem(`medicstrong_cached_level_${targetId}`);
        if (cachedUserStr) {
          try {
            cachedUserProfile = JSON.parse(cachedUserStr);
            setUser(cachedUserProfile as User);
            if (cachedLevelStr) setLevelInfo(JSON.parse(cachedLevelStr));
          } catch {}
        }

        let restored = false;
        try {
          const res = await fetch(`/api/user/current?userId=${encodeURIComponent(targetId)}`, {
            cache: 'no-store'
          });
          const isJson = (res.headers.get('content-type') || '').includes('application/json');
          if (res.ok && isJson) {
            const data = await res.json();
            if (data.user) {
              setUser(data.user);
              setLevelInfo(data.levelInfo || calculateClientLevelInfo(data.user.xp));
              persistLocalUser(data.user, data.levelInfo);
              restored = true;
            } else {
              const fbUser = auth.currentUser || (await waitForFirebaseAuthReady());
              if (fbUser) {
                const freshIdToken = await fbUser.getIdToken(true);
                const loginRes = await loginWithGoogle({
                  idToken: freshIdToken,
                  firebaseUser: fbUser,
                  university: cachedUserProfile?.university,
                  levelOfStudy: cachedUserProfile?.levelOfStudy,
                  targetExam: cachedUserProfile?.targetExam
                });
                restored = loginRes.ok;
              }
            }
          } else {
            // Static hosting or backend unavailable: preserve active Firebase user
            const fbUser = auth.currentUser;
            if (fbUser) {
              const { user: fbProfile, levelInfo: fbLevel } = buildFallbackUserFromFirebase(fbUser);
              setUser(fbProfile);
              setLevelInfo(fbLevel);
              persistLocalUser(fbProfile, fbLevel);
              restored = true;
            } else {
              restored = Boolean(cachedUserProfile);
            }
          }
        } catch {
          restored = Boolean(cachedUserProfile || auth.currentUser);
        }

        if (targetId && navigator.onLine) {
          try {
            const notifRes = await fetch(`/api/notifications?userId=${encodeURIComponent(targetId)}`);
            if (notifRes.ok && (notifRes.headers.get('content-type') || '').includes('application/json')) {
              const notifData = await notifRes.json();
              setNotifications(notifData.notifications || []);
            }
          } catch {}
        }
        return restored;
      } catch (err) {
        console.error('Error fetching user data:', err);
        return false;
      }
    },
    [loginWithGoogle]
  );

  // Continuous onAuthStateChanged listener + redirect completion to keep user logged in reliably
  useEffect(() => {
    let cancelled = false;
    let redirectHandled = false;

    const handleEpochCleanupIfNeeded = () => {
      try {
        const localEpoch = localStorage.getItem(AUTH_EPOCH_KEY);
        if (localEpoch && localEpoch !== CLIENT_AUTH_EPOCH) {
          clearLegacyLocalAuthData();
          localStorage.setItem(AUTH_EPOCH_KEY, CLIENT_AUTH_EPOCH);
        } else if (!localEpoch) {
          localStorage.setItem(AUTH_EPOCH_KEY, CLIENT_AUTH_EPOCH);
        }
      } catch {}
    };

    handleEpochCleanupIfNeeded();

    const syncSignedInFirebaseUser = async (fbUser: FirebaseUser) => {
      const pending = readPendingOnboarding();
      // Immediately render/preserve logged-in state so user is never bounced back to login
      const { user: immediateUser, levelInfo: immediateLevel } = buildFallbackUserFromFirebase(
        fbUser,
        pending
      );
      if (!cancelled) {
        setUser(prev => prev || immediateUser);
        setLevelInfo(prev => prev || immediateLevel);
        persistLocalUser(immediateUser, immediateLevel);
      }

      if (explicitLoginInFlightRef.current) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const idToken = await fbUser.getIdToken();
        const res = await loginWithGoogle({
          idToken,
          firebaseUser: fbUser,
          university: pending.university,
          levelOfStudy: pending.levelOfStudy,
          targetExam: pending.targetExam
        });
        if (!res.ok && !cancelled) {
          // If backend returned 401 token rejection, logout cleanly and show exact reason
          setAuthErrorNotice(res.error || 'Could not verify your Google account.');
          clearLegacyLocalAuthData();
          setUser(null);
          setLevelInfo(null);
          await logoutFirebaseAuth();
        }
      } catch (err: any) {
        if (!cancelled) {
          // Token error while signed in: surface error if fatal
          console.warn('[Auth] Token sync warning:', err);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    // Check redirect result first so any redirect error or onboarding data is surfaced cleanly
    void (async () => {
      try {
        const redirectUser = await consumeGoogleRedirectResult();
        if (redirectUser?.firebaseUser && !cancelled) {
          redirectHandled = true;
          await syncSignedInFirebaseUser(redirectUser.firebaseUser);
        }
      } catch (redirectErr: any) {
        if (!cancelled) {
          setAuthErrorNotice(formatFirebaseAuthError(redirectErr));
        }
      } finally {
        redirectHandled = true;
        await waitForFirebaseAuthReady();
        if (!cancelled && !auth.currentUser && !userRef.current) {
          setIsLoading(false);
        }
      }
    })();

    const unsubscribe = subscribeToAuthState(
      async (fbUser: FirebaseUser | null) => {
        if (cancelled) return;
        if (fbUser) {
          await syncSignedInFirebaseUser(fbUser);
          return;
        }

        // Wait for authStateReady / redirect check before deciding user is logged out
        if (!redirectHandled) {
          await waitForFirebaseAuthReady();
        }
        if (!cancelled && !auth.currentUser) {
          clearLegacyLocalAuthData();
          setUser(null);
          setLevelInfo(null);
          setNotifications([]);
          setIsLoading(false);
        }
      },
      err => {
        if (!cancelled) {
          setAuthErrorNotice(formatFirebaseAuthError(err));
          setIsLoading(false);
        }
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [loginWithGoogle]);

  const loginWithCredentials = async (data: GoogleLoginPayload): Promise<boolean> => {
    const res = await loginWithGoogle(data);
    return res.ok;
  };

  const logout = () => {
    clearLegacyLocalAuthData();
    setUser(null);
    setLevelInfo(null);
    setNotifications([]);
    setAuthErrorNotice(null);
    void logoutFirebaseAuth();
  };

  const updateProfile = async (profileData: Partial<User>) => {
    if (!user) return;
    const optimisticUser = { ...user, ...profileData };
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...profileData
        })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        setUser(data.user);
        persistLocalUser(data.user, levelInfo);
        setShowProfileEditModal(false);
        return;
      }
    } catch (err) {
      console.error('Error updating profile:', err);
    }

    // Fallback for static hosting / offline mode
    setUser(optimisticUser);
    persistLocalUser(optimisticUser, levelInfo);
    setShowProfileEditModal(false);
  };

  const refreshUser = async () => {
    if (user?.id) {
      await fetchUserData(user.id);
    }
  };

  const checkInDailyStreak = async (): Promise<{
    success: boolean;
    bonusXP?: number;
    currentStreak?: number;
  }> => {
    if (!user?.id) return { success: false };
    try {
      const res = await fetch('/api/user/streak/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          if (data.levelInfo) {
            setLevelInfo(data.levelInfo);
          }
          persistLocalUser(data.user, data.levelInfo || levelInfo);
          if (data.newlyUnlockedBadges && data.newlyUnlockedBadges.length > 0) {
            celebrateBadges(data.newlyUnlockedBadges);
          }
        }
        return {
          success: true,
          bonusXP: data.bonusXP,
          currentStreak: data.currentStreak
        };
      }
    } catch (err) {
      console.error('Streak check-in error:', err);
    }
    return { success: false };
  };

  const checkAchievements = async (): Promise<Achievement[]> => {
    if (!user?.id) return [];
    try {
      const res = await fetch('/api/user/achievements/check-unlocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          if (data.levelInfo) setLevelInfo(data.levelInfo);
          persistLocalUser(data.user, data.levelInfo || levelInfo);
        }
        if (data.newlyUnlocked && data.newlyUnlocked.length > 0) {
          celebrateBadges(data.newlyUnlocked);
          return data.newlyUnlocked;
        }
      }
    } catch (err) {
      console.error('Error checking achievements:', err);
    }
    return [];
  };

  const recordActivity = async (_type: string, _meta?: any) => {
    await refreshUser();
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        levelInfo,
        notifications,
        isLoading,
        isAuthenticated: !!user,
        loginWithGoogle,
        loginWithCredentials,
        logout,
        updateProfile,
        refreshUser,
        checkInDailyStreak,
        markNotificationRead,
        showGoogleLoginModal,
        setShowGoogleLoginModal,
        showProfileEditModal,
        setShowProfileEditModal,
        celebratingBadge,
        celebrateBadges,
        dismissBadgeCelebration,
        checkAchievements,
        recordActivity,
        theme,
        toggleTheme,
        setTheme,
        sessionResetNotice,
        clearSessionResetNotice,
        authErrorNotice,
        clearAuthErrorNotice
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
