import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { User, AppNotification, Achievement } from '../types/index.ts';
import { createInitialsAvatarUri } from '../utils/avatar.ts';
import {
  auth,
  consumeGoogleRedirectResult,
  logoutFirebaseAuth,
  subscribeToAuthState,
  waitForFirebaseAuthReady,
  formatFirebaseAuthError
} from '../services/firebaseAuth.ts';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';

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
  awardQuizProgressLocally: (params: {
    totalQuestions: number;
    correctCount: number;
    xpEarned: number;
    passed?: boolean;
    countAsQuiz?: boolean;
  }) => { user: User; levelInfo: LevelInfo } | null;
  updateTopicProgressLocally: (
    topicId: string,
    status: 'not_started' | 'in_progress' | 'completed'
  ) => { user: User; levelInfo: LevelInfo; xpAwarded: number } | null;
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
  const matched = [...levels].reverse().find(l => xp >= l.minXp) || levels[0];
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
    if (u.email) {
      localStorage.setItem(`medicstrong_cached_user_email_${u.email.toLowerCase()}`, JSON.stringify(u));
    }
    if (lvl) {
      localStorage.setItem(`medicstrong_cached_level_${u.id}`, JSON.stringify(lvl));
    }
  } catch {}
}

function readCachedLocalUser(): { user: User; levelInfo: LevelInfo } | null {
  try {
    const localEpoch = localStorage.getItem(AUTH_EPOCH_KEY);
    if (localEpoch && localEpoch !== CLIENT_AUTH_EPOCH) {
      return null;
    }
    const uid = localStorage.getItem(STORAGE_KEY);
    if (!uid) return null;
    const rawUser = localStorage.getItem(`medicstrong_cached_user_${uid}`);
    if (!rawUser) return null;
    const parsedUser = JSON.parse(rawUser) as User;
    if (!parsedUser || !parsedUser.id) return null;
    const rawLvl = localStorage.getItem(`medicstrong_cached_level_${uid}`);
    const parsedLvl = rawLvl ? (JSON.parse(rawLvl) as LevelInfo) : calculateClientLevelInfo(parsedUser.xp);
    return { user: parsedUser, levelInfo: parsedLvl };
  } catch {
    return null;
  }
}

function buildUserFromFirebase(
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
    levelOfStudy: prefs?.levelOfStudy || cached?.levelOfStudy || 'Preclinical MBBS',
    targetExam: prefs?.targetExam || cached?.targetExam || 'MBBS / USMLE Step 1',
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
    role: email === OWNER_ADMIN_EMAIL ? 'admin' : cached?.role || 'student',
    completedTopicIds: Array.isArray(cached?.completedTopicIds) ? cached.completedTopicIds : [],
    inProgressTopicIds: Array.isArray(cached?.inProgressTopicIds) ? cached.inProgressTopicIds : [],
    friendsCount: typeof cached?.friendsCount === 'number' ? cached.friendsCount : 0,
    bio: cached?.bio || ''
  };

  return { user: built, levelInfo: lvl };
}

// Strictly non-blocking Firestore profile save; lazy-loads Firestore SDK so initial startup stays fast
function saveFirestoreProfileNonBlocking(fbUser: FirebaseUser, profile: User): void {
  if (!fbUser.uid) return;
  void (async () => {
    try {
      const { dbFirestore, doc, getDoc, setDoc, serverTimestamp, sanitizeForFirestore } = await import(
        '../services/firebaseFirestore.ts'
      );
      const publicRef = doc(dbFirestore, 'users', fbUser.uid);
      const snap = await getDoc(publicRef);
      if (!snap.exists()) {
        await setDoc(
          publicRef,
          sanitizeForFirestore({
            uid: fbUser.uid,
            displayName: (profile.name || 'Medical Student').slice(0, 120),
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
    } catch (err) {
      console.warn('[Firestore] Background profile save skipped:', err);
    }
  })();
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialCachedRef = useRef<{ user: User; levelInfo: LevelInfo } | null | undefined>(undefined);
  if (initialCachedRef.current === undefined) {
    initialCachedRef.current = readCachedLocalUser();
  }
  const hasPendingRedirect =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return sessionStorage.getItem('medicstrong_google_redirect_pending') === '1';
      } catch {
        return false;
      }
    })();

  const [user, setUser] = useState<User | null>(initialCachedRef.current?.user ?? null);
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(initialCachedRef.current?.levelInfo ?? null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(
    !initialCachedRef.current && hasPendingRedirect
  );
  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [badgeCelebrationQueue, setBadgeCelebrationQueue] = useState<Achievement[]>([]);
  const [sessionResetNotice, setSessionResetNotice] = useState(false);
  const clearSessionResetNotice = () => setSessionResetNotice(false);
  const [authErrorNotice, setAuthErrorNotice] = useState<string | null>(null);
  const clearAuthErrorNotice = useCallback(() => setAuthErrorNotice(null), []);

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

  // Optional, strictly non-blocking backend sync when running on full-stack Node/Express (skipped on GitHub Pages)
  const syncBackendInBackground = useCallback(
    (
      fbUser: FirebaseUser,
      prefs?: { university?: string; levelOfStudy?: string; targetExam?: string },
      knownIdToken?: string
    ) => {
      if (isStaticOnlyHost()) return;
      void (async () => {
        try {
          const idToken = knownIdToken || (await fbUser.getIdToken());
          if (!idToken) return;
          const res = await fetch(apiUrl('/api/user/login'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken,
              university: prefs?.university,
              levelOfStudy: prefs?.levelOfStudy,
              targetExam: prefs?.targetExam
            })
          });
          const isJson = (res.headers.get('content-type') || '').includes('application/json');
          if (res.ok && isJson) {
            const data = await res.json().catch(() => null);
            if (data?.user && auth.currentUser?.uid === fbUser.uid) {
              setUser(data.user);
              setLevelInfo(data.levelInfo || calculateClientLevelInfo(data.user.xp));
              persistLocalUser(data.user, data.levelInfo);
            }
          }
        } catch {
          // Never fail or revert login if backend is absent (static hosting / offline)
        }
      })();
    },
    []
  );

  // Immediately open app from Firebase Auth user without waiting for any backend/Firestore call
  const openAppForFirebaseUser = useCallback(
    (
      fbUser: FirebaseUser,
      prefs?: { university?: string; levelOfStudy?: string; targetExam?: string },
      knownIdToken?: string
    ): User => {
      const pending = prefs?.university || prefs?.levelOfStudy || prefs?.targetExam ? prefs : readPendingOnboarding();
      const { user: nextUser, levelInfo: nextLevel } = buildUserFromFirebase(fbUser, pending);

      setUser(nextUser);
      setLevelInfo(nextLevel);
      setSessionResetNotice(false);
      setAuthErrorNotice(null);
      setShowGoogleLoginModal(false);
      setIsLoading(false);

      persistLocalUser(nextUser, nextLevel);
      clearPendingOnboarding();

      // Both Firestore profile saving and optional Express sync run non-blocking in the background
      saveFirestoreProfileNonBlocking(fbUser, nextUser);
      syncBackendInBackground(fbUser, pending, knownIdToken);

      return nextUser;
    },
    [syncBackendInBackground]
  );

  const loginWithGoogle = useCallback(
    async (
      payload: GoogleLoginPayload
    ): Promise<{ ok: boolean; error?: string; user?: User }> => {
      const fbUser = payload.firebaseUser || auth.currentUser;
      if (!fbUser) {
        const msg =
          '[auth/no-user] Google sign-in completed, but Firebase did not return a signed-in user (auth.currentUser is empty).';
        setAuthErrorNotice(msg);
        return { ok: false, error: msg };
      }

      const activeUser = openAppForFirebaseUser(
        fbUser,
        {
          university: payload.university,
          levelOfStudy: payload.levelOfStudy,
          targetExam: payload.targetExam
        },
        payload.idToken
      );

      return { ok: true, user: activeUser };
    },
    [openAppForFirebaseUser]
  );

  const fetchUserData = useCallback(
    async (userIdToFetch?: string): Promise<boolean> => {
      const fbUser = auth.currentUser;
      if (isStaticOnlyHost()) {
        if (fbUser) {
          openAppForFirebaseUser(fbUser);
          return true;
        }
        return false;
      }

      try {
        const targetId = userIdToFetch || localStorage.getItem(STORAGE_KEY);
        if (!targetId) return false;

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
            return true;
          }
        }
        if (fbUser) {
          openAppForFirebaseUser(fbUser);
          return true;
        }
        return false;
      } catch {
        if (fbUser) {
          openAppForFirebaseUser(fbUser);
          return true;
        }
        return false;
      }
    },
    [openAppForFirebaseUser]
  );

  // Subscribe permanently to Firebase onAuthStateChanged — opens app immediately when fbUser exists
  useEffect(() => {
    let cancelled = false;
    let redirectChecked = false;

    try {
      const localEpoch = localStorage.getItem(AUTH_EPOCH_KEY);
      if (localEpoch && localEpoch !== CLIENT_AUTH_EPOCH) {
        clearLegacyLocalAuthData();
      }
      localStorage.setItem(AUTH_EPOCH_KEY, CLIENT_AUTH_EPOCH);
    } catch {}

    const unsubscribe = subscribeToAuthState(
      (fbUser: FirebaseUser | null) => {
        if (cancelled) return;
        if (fbUser) {
          openAppForFirebaseUser(fbUser);
          return;
        }

        if (redirectChecked && !auth.currentUser) {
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

    void (async () => {
      let pendingRedirect = false;
      try {
        pendingRedirect = sessionStorage.getItem('medicstrong_google_redirect_pending') === '1';
      } catch {}

      try {
        if (pendingRedirect) {
          const redirectUser = await consumeGoogleRedirectResult();
          if (redirectUser?.firebaseUser && !cancelled) {
            openAppForFirebaseUser(redirectUser.firebaseUser, undefined, redirectUser.idToken);
          }
        }
      } catch (redirectErr: any) {
        if (!cancelled) {
          setAuthErrorNotice(formatFirebaseAuthError(redirectErr));
        }
      } finally {
        try {
          sessionStorage.removeItem('medicstrong_google_redirect_pending');
        } catch {}
        redirectChecked = true;
        const readyUser = await waitForFirebaseAuthReady();
        if (!cancelled) {
          if (readyUser) {
            openAppForFirebaseUser(readyUser);
          } else {
            clearLegacyLocalAuthData();
            if (userRef.current) {
              setUser(null);
              setLevelInfo(null);
            }
            setIsLoading(false);
          }
        }
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [openAppForFirebaseUser]);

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
    setUser(optimisticUser);
    persistLocalUser(optimisticUser, levelInfo);
    if (auth.currentUser) {
      saveFirestoreProfileNonBlocking(auth.currentUser, optimisticUser);
    }
    setShowProfileEditModal(false);

    if (isStaticOnlyHost()) return;
    try {
      const res = await fetch(apiUrl('/api/user/profile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...profileData
        })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (data?.user) {
          setUser(data.user);
          persistLocalUser(data.user, levelInfo);
        }
      }
    } catch {
      // Non-blocking fallback already updated UI & local cache
    }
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
    if (isStaticOnlyHost()) {
      const today = new Date().toISOString().split('T')[0];
      if (user.lastActiveDate === today) {
        return { success: true, bonusXP: 0, currentStreak: user.currentStreak };
      }
      const nextXp = (user.xp || 0) + 25;
      const nextLvl = calculateClientLevelInfo(nextXp);
      const nextStreak = (user.currentStreak || 0) + 1;
      const updatedUser: User = {
        ...user,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: nextStreak,
        longestStreak: Math.max(user.longestStreak || 0, nextStreak),
        lastActiveDate: today,
        activityDays: Array.from(new Set([...(user.activityDays || []), today]))
      };
      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);
      return { success: true, bonusXP: 25, currentStreak: nextStreak };
    }

    try {
      const res = await fetch(apiUrl('/api/user/streak/check-in'), {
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
    if (!user?.id || isStaticOnlyHost()) return [];
    try {
      const res = await fetch(apiUrl('/api/user/achievements/check-unlocks'), {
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
    if (!isStaticOnlyHost()) {
      await refreshUser();
    }
  };

  const awardQuizProgressLocally = useCallback(
    (params: {
      totalQuestions: number;
      correctCount: number;
      xpEarned: number;
      passed?: boolean;
      countAsQuiz?: boolean;
    }): { user: User; levelInfo: LevelInfo } | null => {
      const current = userRef.current;
      if (!current) return null;

      const today = new Date().toISOString().split('T')[0];
      const nextXp = Math.max(0, (current.xp || 0) + Math.max(0, Math.round(params.xpEarned)));
      const nextLvl = calculateClientLevelInfo(nextXp);
      const isNewDay = current.lastActiveDate !== today;
      const nextStreak = isNewDay ? (current.currentStreak || 0) + 1 : current.currentStreak || 1;
      const incrementQuiz = params.countAsQuiz !== false;

      const updatedUser: User = {
        ...current,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: nextStreak,
        longestStreak: Math.max(current.longestStreak || 0, nextStreak),
        lastActiveDate: today,
        activityDays: Array.from(new Set([...(current.activityDays || []), today])),
        quizzesTaken: (current.quizzesTaken || 0) + (incrementQuiz ? 1 : 0),
        quizzesWon: (current.quizzesWon || 0) + (incrementQuiz && params.passed ? 1 : 0),
        totalQuestionsAnswered:
          (current.totalQuestionsAnswered || 0) + Math.max(0, params.totalQuestions),
        correctAnswers: (current.correctAnswers || 0) + Math.max(0, params.correctCount)
      };

      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);

      if (auth.currentUser) {
        void (async () => {
          try {
            const { dbFirestore, doc, setDoc, serverTimestamp, sanitizeForFirestore } = await import(
              '../services/firebaseFirestore.ts'
            );
            const publicRef = doc(dbFirestore, 'users', auth.currentUser!.uid);
            await setDoc(
              publicRef,
              sanitizeForFirestore({
                xp: updatedUser.xp,
                currentStreak: updatedUser.currentStreak,
                updatedAt: serverTimestamp()
              }),
              { merge: true }
            );
          } catch {
            // Non-blocking Firestore XP sync
          }
        })();
      }

      return { user: updatedUser, levelInfo: nextLvl };
    },
    []
  );

  const updateTopicProgressLocally = useCallback(
    (
      topicId: string,
      status: 'not_started' | 'in_progress' | 'completed'
    ): { user: User; levelInfo: LevelInfo; xpAwarded: number } | null => {
      const current = userRef.current;
      if (!current || !topicId) return null;

      const today = new Date().toISOString().split('T')[0];
      const existingCompleted = Array.isArray(current.completedTopicIds)
        ? current.completedTopicIds
        : [];
      const existingInProgress = Array.isArray(current.inProgressTopicIds)
        ? current.inProgressTopicIds
        : [];

      let nextCompleted = [...existingCompleted];
      let nextInProgress = [...existingInProgress];
      let xpAwarded = 0;

      if (status === 'completed') {
        if (!nextCompleted.includes(topicId)) {
          nextCompleted.push(topicId);
          xpAwarded = 20;
        }
        nextInProgress = nextInProgress.filter(id => id !== topicId);
      } else if (status === 'in_progress') {
        if (!nextCompleted.includes(topicId) && !nextInProgress.includes(topicId)) {
          nextInProgress.push(topicId);
        }
      } else {
        nextCompleted = nextCompleted.filter(id => id !== topicId);
        nextInProgress = nextInProgress.filter(id => id !== topicId);
      }

      const nextXp = Math.max(0, (current.xp || 0) + xpAwarded);
      const nextLvl = calculateClientLevelInfo(nextXp);
      const isNewDay = current.lastActiveDate !== today;
      const nextStreak = isNewDay ? (current.currentStreak || 0) + 1 : current.currentStreak || 1;

      const updatedUser: User = {
        ...current,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: nextStreak,
        longestStreak: Math.max(current.longestStreak || 0, nextStreak),
        lastActiveDate: today,
        activityDays: Array.from(new Set([...(current.activityDays || []), today])),
        completedTopicIds: nextCompleted,
        inProgressTopicIds: nextInProgress
      };

      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);

      if (auth.currentUser) {
        void (async () => {
          try {
            const { dbFirestore, doc, setDoc, serverTimestamp, sanitizeForFirestore } = await import(
              '../services/firebaseFirestore.ts'
            );
            const publicRef = doc(dbFirestore, 'users', auth.currentUser!.uid);
            await setDoc(
              publicRef,
              sanitizeForFirestore({
                xp: updatedUser.xp,
                currentStreak: updatedUser.currentStreak,
                completedTopicIds: nextCompleted.slice(0, 200),
                updatedAt: serverTimestamp()
              }),
              { merge: true }
            );
          } catch {
            // Non-blocking Firestore sync
          }
        })();
      }

      return { user: updatedUser, levelInfo: nextLvl, xpAwarded };
    },
    []
  );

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
        awardQuizProgressLocally,
        updateTopicProgressLocally,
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
