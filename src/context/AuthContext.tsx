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
import {
  dbFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  increment,
  sanitizeForFirestore,
  formatFirestoreError,
  logFirestoreError,
  OperationType
} from '../services/firebaseFirestore.ts';
import { apiUrl } from '../utils/api.ts';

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

interface AwardXpOptions {
  totalQuestions?: number;
  correctCount?: number;
  passed?: boolean;
  countAsQuiz?: boolean;
  unlockAchievementIds?: string[];
  actionLabel?: string;
}

interface AuthContextType {
  user: User | null;
  levelInfo: LevelInfo | null;
  notifications: AppNotification[];
  isLoading: boolean;
  isAuthenticated: boolean;
  isFirestoreReady: boolean;
  saveError: string | null;
  clearSaveError: () => void;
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
  awardXp: (
    xpDelta: number,
    options?: AwardXpOptions
  ) => Promise<{ user: User; levelInfo: LevelInfo } | null>;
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

function getTodayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayIso(todayIso: string): string {
  const d = new Date(`${todayIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().split('T')[0];
}

function computeNextStreakState(
  current: Pick<User, 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'activityDays'>,
  todayIso: string
): {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  activityDays: string[];
  isNewDay: boolean;
} {
  const prevLast = current.lastActiveDate || '';
  const prevStreak = Math.max(0, Number(current.currentStreak) || 0);
  const prevLongest = Math.max(0, Number(current.longestStreak) || 0);
  const yesterdayIso = getYesterdayIso(todayIso);

  let nextStreak: number;
  let isNewDay = false;

  if (prevLast === todayIso) {
    nextStreak = Math.max(1, prevStreak);
  } else if (prevLast === yesterdayIso) {
    nextStreak = prevStreak + 1;
    isNewDay = true;
  } else {
    nextStreak = 1;
    isNewDay = prevLast !== '';
  }

  const nextLongest = Math.max(prevLongest, nextStreak);
  const nextActivityDays = Array.from(
    new Set([...(Array.isArray(current.activityDays) ? current.activityDays : []), todayIso])
  )
    .filter((d): d is string => typeof d === 'string' && d.length > 0)
    .slice(-365);

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: todayIso,
    activityDays: nextActivityDays,
    isNewDay
  };
}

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
      localStorage.setItem(
        `medicstrong_cached_user_email_${u.email.toLowerCase()}`,
        JSON.stringify(u)
      );
    }
    if (lvl) {
      localStorage.setItem(`medicstrong_cached_level_${u.id}`, JSON.stringify(lvl));
    }
  } catch {}
}

function buildUserFromFirebaseAndDoc(
  fbUser: FirebaseUser,
  fsData?: Record<string, any> | null,
  prefs?: { university?: string; levelOfStudy?: string; targetExam?: string },
  cachedFallback?: Partial<User> | null
): { user: User; levelInfo: LevelInfo } {
  const email = (fbUser.email || cachedFallback?.email || '').trim().toLowerCase();
  const displayName = (
    fsData?.displayName ||
    fbUser.displayName ||
    cachedFallback?.name ||
    email.split('@')[0] ||
    'Medical Student'
  ).trim();
  const id = `google-${fbUser.uid}`;
  const today = getTodayIso();

  const xp =
    typeof fsData?.xp === 'number'
      ? fsData.xp
      : typeof cachedFallback?.xp === 'number'
      ? cachedFallback.xp
      : 0;
  const lvl = calculateClientLevelInfo(xp);

  const currentStreak =
    typeof fsData?.currentStreak === 'number'
      ? fsData.currentStreak
      : typeof cachedFallback?.currentStreak === 'number'
      ? cachedFallback.currentStreak
      : 1;

  const longestStreak =
    typeof fsData?.longestStreak === 'number'
      ? Math.max(fsData.longestStreak, currentStreak)
      : typeof cachedFallback?.longestStreak === 'number'
      ? Math.max(cachedFallback.longestStreak, currentStreak)
      : currentStreak;

  const lastActiveDate =
    typeof fsData?.lastActiveDate === 'string' && fsData.lastActiveDate
      ? fsData.lastActiveDate
      : typeof cachedFallback?.lastActiveDate === 'string' && cachedFallback.lastActiveDate
      ? cachedFallback.lastActiveDate
      : today;

  const rawActivityDays = Array.isArray(fsData?.activityDays)
    ? fsData.activityDays
    : Array.isArray(cachedFallback?.activityDays)
    ? cachedFallback.activityDays
    : [lastActiveDate];

  const activityDays = rawActivityDays.filter(
    (d: unknown): d is string => typeof d === 'string' && d.length > 0
  );

  const completedTopicIds = Array.isArray(fsData?.completedTopicIds)
    ? fsData.completedTopicIds.filter((s: unknown): s is string => typeof s === 'string')
    : Array.isArray(cachedFallback?.completedTopicIds)
    ? cachedFallback.completedTopicIds
    : [];

  const inProgressTopicIds = Array.isArray(fsData?.inProgressTopicIds)
    ? fsData.inProgressTopicIds.filter((s: unknown): s is string => typeof s === 'string')
    : Array.isArray(cachedFallback?.inProgressTopicIds)
    ? cachedFallback.inProgressTopicIds
    : [];

  const achievements = Array.isArray(fsData?.achievements)
    ? fsData.achievements.filter((s: unknown): s is string => typeof s === 'string')
    : Array.isArray(cachedFallback?.achievements)
    ? cachedFallback.achievements
    : [];

  const hasExistingDoc = Boolean(fsData);
  const resolvedUniversity = (
    (hasExistingDoc ? fsData?.university : undefined) ||
    (prefs?.university && prefs.university.trim()) ||
    fsData?.university ||
    cachedFallback?.university ||
    'Medical Student'
  )
    .toString()
    .trim() || 'Medical Student';
  const resolvedLevelOfStudy = (
    (hasExistingDoc ? fsData?.academicLevel : undefined) ||
    (prefs?.levelOfStudy && prefs.levelOfStudy.trim()) ||
    fsData?.academicLevel ||
    cachedFallback?.levelOfStudy ||
    'Preclinical MBBS'
  )
    .toString()
    .trim() || 'Preclinical MBBS';
  const resolvedTargetExam = (
    (hasExistingDoc ? fsData?.targetExam : undefined) ||
    (prefs?.targetExam && prefs.targetExam.trim()) ||
    fsData?.targetExam ||
    cachedFallback?.targetExam ||
    'MBBS / USMLE Step 1'
  )
    .toString()
    .trim() || 'MBBS / USMLE Step 1';

  const built: User = {
    id,
    name: displayName || 'Medical Student',
    email,
    avatar:
      fsData?.avatarUrl ||
      fbUser.photoURL ||
      cachedFallback?.avatar ||
      createInitialsAvatarUri(displayName),
    university: resolvedUniversity,
    levelOfStudy: resolvedLevelOfStudy,
    targetExam: resolvedTargetExam,
    xp,
    level: lvl.level,
    levelTitle: lvl.title,
    currentStreak,
    longestStreak,
    lastActiveDate,
    activityDays: activityDays.length > 0 ? activityDays : [today],
    quizzesTaken:
      typeof fsData?.quizzesTaken === 'number'
        ? fsData.quizzesTaken
        : typeof cachedFallback?.quizzesTaken === 'number'
        ? cachedFallback.quizzesTaken
        : 0,
    quizzesWon:
      typeof fsData?.quizzesWon === 'number'
        ? fsData.quizzesWon
        : typeof cachedFallback?.quizzesWon === 'number'
        ? cachedFallback.quizzesWon
        : 0,
    totalQuestionsAnswered:
      typeof fsData?.totalQuestionsAnswered === 'number'
        ? fsData.totalQuestionsAnswered
        : typeof cachedFallback?.totalQuestionsAnswered === 'number'
        ? cachedFallback.totalQuestionsAnswered
        : 0,
    correctAnswers:
      typeof fsData?.correctAnswers === 'number'
        ? fsData.correctAnswers
        : typeof cachedFallback?.correctAnswers === 'number'
        ? cachedFallback.correctAnswers
        : 0,
    rank: typeof cachedFallback?.rank === 'number' ? cachedFallback.rank : 1,
    achievements,
    role: email === OWNER_ADMIN_EMAIL ? 'admin' : fsData?.role === 'admin' ? 'admin' : 'student',
    completedTopicIds,
    inProgressTopicIds,
    friendsCount: typeof cachedFallback?.friendsCount === 'number' ? cachedFallback.friendsCount : 0,
    bio: typeof fsData?.bio === 'string' ? fsData.bio : cachedFallback?.bio || ''
  };

  return { user: built, levelInfo: lvl };
}

function mergePreservingFirestoreProgress(current: User, serverUser: Partial<User>): User {
  const mergedXp = Math.max(current.xp || 0, Number(serverUser.xp) || 0);
  const lvl = calculateClientLevelInfo(mergedXp);
  const mergedActivity = Array.from(
    new Set([...(current.activityDays || []), ...(serverUser.activityDays || [])])
  ).slice(-365);
  const mergedCompleted = Array.from(
    new Set([...(current.completedTopicIds || []), ...(serverUser.completedTopicIds || [])])
  );
  const mergedInProgress = Array.from(
    new Set([...(current.inProgressTopicIds || []), ...(serverUser.inProgressTopicIds || [])])
  ).filter(id => !mergedCompleted.includes(id));
  const mergedAchievements = Array.from(
    new Set([...(current.achievements || []), ...(serverUser.achievements || [])])
  );

  return {
    ...current,
    rank: typeof serverUser.rank === 'number' && serverUser.rank > 0 ? serverUser.rank : current.rank,
    friendsCount:
      typeof serverUser.friendsCount === 'number' ? serverUser.friendsCount : current.friendsCount,
    xp: mergedXp,
    level: lvl.level,
    levelTitle: lvl.title,
    currentStreak: Math.max(current.currentStreak || 1, Number(serverUser.currentStreak) || 1),
    longestStreak: Math.max(current.longestStreak || 1, Number(serverUser.longestStreak) || 1),
    lastActiveDate: current.lastActiveDate || serverUser.lastActiveDate || getTodayIso(),
    activityDays: mergedActivity,
    completedTopicIds: mergedCompleted,
    inProgressTopicIds: mergedInProgress,
    quizzesTaken: Math.max(current.quizzesTaken || 0, Number(serverUser.quizzesTaken) || 0),
    quizzesWon: Math.max(current.quizzesWon || 0, Number(serverUser.quizzesWon) || 0),
    totalQuestionsAnswered: Math.max(
      current.totalQuestionsAnswered || 0,
      Number(serverUser.totalQuestionsAnswered) || 0
    ),
    correctAnswers: Math.max(current.correctAnswers || 0, Number(serverUser.correctAnswers) || 0),
    achievements: mergedAchievements
  };
}

function readCachedUserFallback(fbUser: FirebaseUser): Partial<User> | null {
  try {
    const id = `google-${fbUser.uid}`;
    const email = (fbUser.email || '').trim().toLowerCase();
    const byId = localStorage.getItem(`medicstrong_cached_user_${id}`);
    const byEmail = email ? localStorage.getItem(`medicstrong_cached_user_email_${email}`) : null;
    if (byId) return JSON.parse(byId);
    if (byEmail) return JSON.parse(byEmail);
  } catch {}
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFirestoreReady, setIsFirestoreReady] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const clearSaveError = useCallback(() => setSaveError(null), []);

  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [badgeCelebrationQueue, setBadgeCelebrationQueue] = useState<Achievement[]>([]);
  const [sessionResetNotice, setSessionResetNotice] = useState(false);
  const clearSessionResetNotice = () => setSessionResetNotice(false);
  const [authErrorNotice, setAuthErrorNotice] = useState<string | null>(null);
  const clearAuthErrorNotice = useCallback(() => setAuthErrorNotice(null), []);

  const userRef = useRef<User | null>(null);
  userRef.current = user;

  // Per-UID Firestore hydration gate so writes NEVER run before auth & saved doc finish loading
  const hydrationStateRef = useRef<{
    uid: string | null;
    promise: Promise<{ user: User; docExists: boolean }> | null;
    docExists: boolean;
    loaded: boolean;
  }>({
    uid: null,
    promise: null,
    docExists: false,
    loaded: false
  });

  // Serializes Firestore write mutations to preserve ordering
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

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

  // Optional background sync with Express (strictly non-destructive: never lowers saved Firestore XP/streaks)
  const syncBackendInBackground = useCallback(
    (
      fbUser: FirebaseUser,
      prefs?: { university?: string; levelOfStudy?: string; targetExam?: string },
      knownIdToken?: string
    ) => {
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
            if (data?.user && auth.currentUser?.uid === fbUser.uid && userRef.current) {
              const merged = mergePreservingFirestoreProgress(userRef.current, data.user);
              const mergedLvl = calculateClientLevelInfo(merged.xp);
              setUser(merged);
              setLevelInfo(mergedLvl);
              persistLocalUser(merged, mergedLvl);
            }
          }
        } catch {
          // Express backend may be offline or waking up; Firestore remains authoritative
        }
      })();
    },
    []
  );

  // Wait for auth + saved Firestore doc BEFORE creating defaults or writing anything
  const hydrateFirestoreUser = useCallback(
    async (
      fbUser: FirebaseUser,
      prefs?: { university?: string; levelOfStudy?: string; targetExam?: string },
      knownIdToken?: string
    ): Promise<User> => {
      const uid = fbUser.uid;
      if (hydrationStateRef.current.uid === uid && hydrationStateRef.current.promise) {
        const res = await hydrationStateRef.current.promise;
        return res.user;
      }

      const loadPromise = (async (): Promise<{ user: User; docExists: boolean }> => {
        const pending =
          prefs?.university || prefs?.levelOfStudy || prefs?.targetExam
            ? prefs
            : readPendingOnboarding();
        const publicRef = doc(dbFirestore, 'users', uid);
        const cachedFallback = readCachedUserFallback(fbUser);

        try {
          const snap = await getDoc(publicRef);

          if (snap.exists()) {
            const fsData = snap.data() || {};
            // Never overwrite an existing Firestore profile on login: always preserve saved fsData
            const { user: hydratedUser, levelInfo: hydratedLevel } = buildUserFromFirebaseAndDoc(
              fbUser,
              fsData,
              undefined,
              cachedFallback
            );

            if (auth.currentUser?.uid === uid) {
              setUser(hydratedUser);
              setLevelInfo(hydratedLevel);
              setSessionResetNotice(false);
              setAuthErrorNotice(null);
              setSaveError(null);
              setShowGoogleLoginModal(false);
              setIsFirestoreReady(true);
              setIsLoading(false);
              persistLocalUser(hydratedUser, hydratedLevel);
              clearPendingOnboarding();
              syncBackendInBackground(fbUser, pending, knownIdToken);
            }

            return { user: hydratedUser, docExists: true };
          }

          // Doc genuinely does NOT exist after confirmed getDoc -> safe to initialize defaults now
          const { user: newUser, levelInfo: newLevel } = buildUserFromFirebaseAndDoc(
            fbUser,
            null,
            pending,
            null
          );
          const today = getTodayIso();
          const safeDisplayName =
            (newUser.name || 'Medical Student').trim().slice(0, 120) || 'Medical Student';
          const safeUniversity =
            (newUser.university || 'Medical Student').trim().slice(0, 180) || 'Medical Student';
          const safeAcademicLevel =
            (newUser.levelOfStudy || 'Preclinical MBBS').trim().slice(0, 80) || 'Preclinical MBBS';
          const safeTargetExam =
            (newUser.targetExam || 'MBBS / USMLE Step 1').trim().slice(0, 160);

          const initialPublicDoc = sanitizeForFirestore({
            uid,
            displayName: safeDisplayName,
            avatarUrl: (newUser.avatar || '').slice(0, 2048),
            university: safeUniversity,
            academicLevel: safeAcademicLevel,
            targetExam: safeTargetExam,
            bio: '',
            xp: 0,
            level: 1,
            levelTitle: 'Medical Novice',
            currentStreak: 1,
            longestStreak: 1,
            lastActiveDate: today,
            activityDays: [today],
            completedTopicIds: [],
            inProgressTopicIds: [],
            quizzesTaken: 0,
            quizzesWon: 0,
            totalQuestionsAnswered: 0,
            correctAnswers: 0,
            achievements: [],
            role: 'student',
            onboardingCompleted: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });

          await setDoc(publicRef, initialPublicDoc);

          if (newUser.email && newUser.email.trim().length >= 3) {
            try {
              const privateRef = doc(dbFirestore, 'users', uid, 'private', 'profile');
              await setDoc(
                privateRef,
                sanitizeForFirestore({
                  uid,
                  email: newUser.email.trim().slice(0, 254),
                  preferredCourses: safeTargetExam.slice(0, 500),
                  updatedAt: serverTimestamp()
                })
              );
            } catch (privErr) {
              logFirestoreError(privErr, OperationType.WRITE, `users/${uid}/private/profile`);
              setSaveError(formatFirestoreError(privErr, 'save private profile details'));
            }
          }

          if (auth.currentUser?.uid === uid) {
            setUser(newUser);
            setLevelInfo(newLevel);
            setSessionResetNotice(false);
            setAuthErrorNotice(null);
            setSaveError(null);
            setShowGoogleLoginModal(false);
            setIsFirestoreReady(true);
            setIsLoading(false);
            persistLocalUser(newUser, newLevel);
            clearPendingOnboarding();
            syncBackendInBackground(fbUser, pending, knownIdToken);
          }

          return { user: newUser, docExists: true };
        } catch (err) {
          // NEVER write defaults over Firestore when initial getDoc/setDoc fails!
          logFirestoreError(err, OperationType.GET, `users/${uid}`);
          setSaveError(formatFirestoreError(err, 'load your saved XP and progress'));

          const { user: fallbackUser, levelInfo: fallbackLevel } = buildUserFromFirebaseAndDoc(
            fbUser,
            null,
            pending,
            cachedFallback
          );

          if (auth.currentUser?.uid === uid) {
            setUser(fallbackUser);
            setLevelInfo(fallbackLevel);
            setSessionResetNotice(false);
            setAuthErrorNotice(null);
            setShowGoogleLoginModal(false);
            setIsFirestoreReady(false);
            setIsLoading(false);
            syncBackendInBackground(fbUser, pending, knownIdToken);
          }

          return { user: fallbackUser, docExists: false };
        }
      })();

      hydrationStateRef.current = {
        uid,
        promise: loadPromise,
        docExists: false,
        loaded: false
      };

      const outcome = await loadPromise;
      if (hydrationStateRef.current.uid === uid) {
        hydrationStateRef.current.docExists = outcome.docExists;
        hydrationStateRef.current.loaded = outcome.docExists;
      }
      return outcome.user;
    },
    [syncBackendInBackground]
  );

  // Ensure auth + Firestore user doc is hydrated before any write runs
  const ensureFirestoreDocReady = useCallback(
    async (fbUser: FirebaseUser): Promise<boolean> => {
      if (
        hydrationStateRef.current.uid === fbUser.uid &&
        hydrationStateRef.current.promise
      ) {
        const res = await hydrationStateRef.current.promise;
        if (res.docExists) return true;
      }
      // If not yet loaded or previous load failed, run hydration now before writing
      hydrationStateRef.current.promise = null;
      await hydrateFirestoreUser(fbUser);
      return hydrationStateRef.current.docExists;
    },
    [hydrateFirestoreUser]
  );

  // Queued atomic Firestore mutation helper using increment()
  const enqueueFirestoreUserWrite = useCallback(
    (
      actionLabel: string,
      buildPayload: (uid: string) => Record<string, any>
    ): Promise<boolean> => {
      const task = writeQueueRef.current.then(async () => {
        const fbUser = auth.currentUser;
        if (!fbUser?.uid) {
          throw new Error('You must be signed in to save progress.');
        }

        const docReady = await ensureFirestoreDocReady(fbUser);
        if (!docReady) {
          // ensureFirestoreDocReady -> hydrateFirestoreUser already logged & surfaced the exact Firestore error in saveError
          return false;
        }

        const payload = sanitizeForFirestore({
          ...buildPayload(fbUser.uid),
          updatedAt: serverTimestamp()
        });

        await updateDoc(doc(dbFirestore, 'users', fbUser.uid), payload);
        setSaveError(null);
        return true;
      });

      writeQueueRef.current = task.then(
        () => undefined,
        () => undefined
      );

      return task.catch(err => {
        const uid = auth.currentUser?.uid || 'unknown';
        logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        setSaveError(formatFirestoreError(err, actionLabel));
        return false;
      });
    },
    [ensureFirestoreDocReady]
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

      const activeUser = await hydrateFirestoreUser(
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
    [hydrateFirestoreUser]
  );

  const fetchUserData = useCallback(
    async (userIdToFetch?: string): Promise<boolean> => {
      const fbUser = auth.currentUser;
      if (fbUser?.uid) {
        try {
          const snap = await getDoc(doc(dbFirestore, 'users', fbUser.uid));
          if (snap.exists()) {
            const cachedFallback = readCachedUserFallback(fbUser);
            const { user: fsUser, levelInfo: fsLvl } = buildUserFromFirebaseAndDoc(
              fbUser,
              snap.data(),
              undefined,
              cachedFallback
            );
            setUser(fsUser);
            setLevelInfo(fsLvl);
            setSaveError(null);
            setIsFirestoreReady(true);
            persistLocalUser(fsUser, fsLvl);
            return true;
          }
          await hydrateFirestoreUser(fbUser);
          return true;
        } catch (err) {
          logFirestoreError(err, OperationType.GET, `users/${fbUser.uid}`);
          setSaveError(formatFirestoreError(err, 'refresh your saved progress'));
          return false;
        }
      }

      try {
        const targetId = userIdToFetch || localStorage.getItem(STORAGE_KEY);
        if (!targetId) return false;

        const res = await fetch(
          apiUrl(`/api/user/current?userId=${encodeURIComponent(targetId)}`),
          { cache: 'no-store' }
        );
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
        return false;
      } catch {
        return false;
      }
    },
    [hydrateFirestoreUser]
  );

  // Subscribe permanently to Firebase Auth and wait for auth + Firestore saved data before rendering app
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
          void hydrateFirestoreUser(fbUser);
          return;
        }

        if (redirectChecked && !auth.currentUser) {
          hydrationStateRef.current = {
            uid: null,
            promise: null,
            docExists: false,
            loaded: false
          };
          clearLegacyLocalAuthData();
          setUser(null);
          setLevelInfo(null);
          setNotifications([]);
          setIsFirestoreReady(false);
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
            await hydrateFirestoreUser(redirectUser.firebaseUser, undefined, redirectUser.idToken);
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
            await hydrateFirestoreUser(readyUser);
          } else {
            hydrationStateRef.current = {
              uid: null,
              promise: null,
              docExists: false,
              loaded: false
            };
            clearLegacyLocalAuthData();
            if (userRef.current) {
              setUser(null);
              setLevelInfo(null);
            }
            setIsFirestoreReady(false);
            setIsLoading(false);
          }
        }
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [hydrateFirestoreUser]);

  const loginWithCredentials = async (data: GoogleLoginPayload): Promise<boolean> => {
    const res = await loginWithGoogle(data);
    return res.ok;
  };

  const logout = () => {
    hydrationStateRef.current = {
      uid: null,
      promise: null,
      docExists: false,
      loaded: false
    };
    clearLegacyLocalAuthData();
    setUser(null);
    setLevelInfo(null);
    setNotifications([]);
    setAuthErrorNotice(null);
    setSaveError(null);
    setIsFirestoreReady(false);
    void logoutFirebaseAuth();
  };

  const updateProfile = async (profileData: Partial<User>) => {
    if (!user) return;
    const optimisticUser = { ...user, ...profileData };
    setUser(optimisticUser);
    persistLocalUser(optimisticUser, levelInfo);
    setShowProfileEditModal(false);

    if (auth.currentUser) {
      await enqueueFirestoreUserWrite('save your profile details', () => {
        const updates: Record<string, any> = {};
        if (profileData.name !== undefined) {
          updates.displayName =
            profileData.name.trim().slice(0, 120) || 'Medical Student';
        }
        if (profileData.avatar !== undefined) {
          updates.avatarUrl = (profileData.avatar || '').trim().slice(0, 2048);
        }
        if (profileData.university !== undefined) {
          updates.university =
            profileData.university.trim().slice(0, 180) || 'Medical Student';
        }
        if (profileData.levelOfStudy !== undefined) {
          updates.academicLevel =
            profileData.levelOfStudy.trim().slice(0, 80) || 'Preclinical MBBS';
        }
        if (profileData.targetExam !== undefined) {
          updates.targetExam = (profileData.targetExam || '').trim().slice(0, 160);
        }
        if (profileData.bio !== undefined) {
          updates.bio = (profileData.bio || '').trim().slice(0, 1000);
        }
        return updates;
      });
    }

    try {
      await fetch(apiUrl('/api/user/profile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...profileData
        })
      });
    } catch {
      // Optional server sync
    }
  };

  const refreshUser = async () => {
    if (user?.id || auth.currentUser?.uid) {
      await fetchUserData(user?.id);
    }
  };

  const awardXp = useCallback(
    async (
      xpDelta: number,
      options?: AwardXpOptions
    ): Promise<{ user: User; levelInfo: LevelInfo } | null> => {
      const current = userRef.current;
      if (!current) return null;

      const safeXpDelta = Number.isFinite(xpDelta) ? xpDelta : 0;
      const cleanDelta = Math.max(0, Math.round(safeXpDelta));
      const today = getTodayIso();
      const streakState = computeNextStreakState(current, today);
      const nextXp = Math.max(0, (current.xp || 0) + cleanDelta);
      const nextLvl = calculateClientLevelInfo(nextXp);
      const totalQuestionsDelta =
        Number.isFinite(options?.totalQuestions) ? Math.max(0, Math.round(options!.totalQuestions!)) : 0;
      const correctAnswersDelta =
        Number.isFinite(options?.correctCount) ? Math.max(0, Math.round(options!.correctCount!)) : 0;
      const countQuiz = Boolean(options?.countAsQuiz);
      const quizzesTakenDelta = countQuiz ? 1 : 0;
      const quizzesWonDelta = countQuiz && options?.passed ? 1 : 0;

      const nextAchievements = options?.unlockAchievementIds?.length
        ? Array.from(
            new Set(
              [...(current.achievements || []), ...options.unlockAchievementIds].filter(
                (id): id is string => typeof id === 'string' && id.trim().length > 0
              )
            )
          ).slice(0, 200)
        : current.achievements || [];

      const updatedUser: User = {
        ...current,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: streakState.currentStreak,
        longestStreak: streakState.longestStreak,
        lastActiveDate: streakState.lastActiveDate,
        activityDays: streakState.activityDays,
        quizzesTaken: (current.quizzesTaken || 0) + quizzesTakenDelta,
        quizzesWon: (current.quizzesWon || 0) + quizzesWonDelta,
        totalQuestionsAnswered: (current.totalQuestionsAnswered || 0) + totalQuestionsDelta,
        correctAnswers: (current.correctAnswers || 0) + correctAnswersDelta,
        achievements: nextAchievements
      };

      userRef.current = updatedUser;
      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);

      if (auth.currentUser) {
        await enqueueFirestoreUserWrite(options?.actionLabel || 'save your XP and progress', () => {
          const payload: Record<string, any> = {
            level: nextLvl.level,
            levelTitle: nextLvl.title,
            currentStreak: streakState.currentStreak,
            longestStreak: streakState.longestStreak,
            lastActiveDate: streakState.lastActiveDate,
            activityDays: streakState.activityDays
          };
          if (cleanDelta > 0) {
            payload.xp = increment(cleanDelta);
          }
          if (quizzesTakenDelta > 0) {
            payload.quizzesTaken = increment(quizzesTakenDelta);
          }
          if (quizzesWonDelta > 0) {
            payload.quizzesWon = increment(quizzesWonDelta);
          }
          if (totalQuestionsDelta > 0) {
            payload.totalQuestionsAnswered = increment(totalQuestionsDelta);
          }
          if (correctAnswersDelta > 0) {
            payload.correctAnswers = increment(correctAnswersDelta);
          }
          if (options?.unlockAchievementIds?.length) {
            payload.achievements = nextAchievements.slice(0, 200);
          }
          return payload;
        });
      }

      return { user: updatedUser, levelInfo: nextLvl };
    },
    [enqueueFirestoreUserWrite]
  );

  const checkInDailyStreak = async (): Promise<{
    success: boolean;
    bonusXP?: number;
    currentStreak?: number;
  }> => {
    const current = userRef.current;
    if (!current?.id) return { success: false };

    const today = getTodayIso();
    const alreadyCheckedIn =
      current.lastActiveDate === today || (current.activityDays || []).includes(today);

    let bonusXP = alreadyCheckedIn ? 0 : 25;
    let newlyUnlockedBadges: Achievement[] = [];

    // Try Express check-in for badge computation, but never depend on Express persistence
    try {
      const res = await fetch(apiUrl('/api/user/streak/check-in'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: current.id })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (typeof data.bonusXP === 'number' && data.bonusXP > 0) {
          bonusXP = alreadyCheckedIn ? 0 : data.bonusXP;
        }
        if (Array.isArray(data.newlyUnlockedBadges) && data.newlyUnlockedBadges.length > 0) {
          newlyUnlockedBadges = data.newlyUnlockedBadges;
        }
      }
    } catch {
      // Firestore check-in runs directly below
    }

    const result = await awardXp(bonusXP, {
      countAsQuiz: false,
      unlockAchievementIds: newlyUnlockedBadges.map(b => b.id),
      actionLabel: 'save your daily streak check-in'
    });

    if (newlyUnlockedBadges.length > 0) {
      celebrateBadges(newlyUnlockedBadges);
    }

    if (!result) return { success: false };

    return {
      success: true,
      bonusXP,
      currentStreak: result.user.currentStreak
    };
  };

  const checkAchievements = async (): Promise<Achievement[]> => {
    if (!user?.id) return [];
    try {
      const res = await fetch(apiUrl('/api/user/achievements/check-unlocks'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        if (Array.isArray(data.newlyUnlocked) && data.newlyUnlocked.length > 0) {
          const unlockedIds = data.newlyUnlocked.map((b: Achievement) => b.id);
          const bonusFromBadges = data.newlyUnlocked.reduce(
            (sum: number, b: Achievement) => sum + (Number(b.xpReward) || 0),
            0
          );
          await awardXp(bonusFromBadges, {
            unlockAchievementIds: unlockedIds,
            actionLabel: 'save unlocked achievement badges'
          });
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
    // Firestore updates already persist activity timestamps & streaks directly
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

      const safeXpEarned = Number.isFinite(params.xpEarned) ? params.xpEarned : 0;
      const cleanDelta = Math.max(0, Math.round(safeXpEarned));
      const today = getTodayIso();
      const streakState = computeNextStreakState(current, today);
      const nextXp = Math.max(0, (current.xp || 0) + cleanDelta);
      const nextLvl = calculateClientLevelInfo(nextXp);
      const countQuiz = params.countAsQuiz !== false;
      const quizzesTakenDelta = countQuiz ? 1 : 0;
      const quizzesWonDelta = countQuiz && params.passed ? 1 : 0;
      const totalQuestionsDelta =
        Number.isFinite(params.totalQuestions) ? Math.max(0, Math.round(params.totalQuestions)) : 0;
      const correctAnswersDelta =
        Number.isFinite(params.correctCount) ? Math.max(0, Math.round(params.correctCount)) : 0;

      const updatedUser: User = {
        ...current,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: streakState.currentStreak,
        longestStreak: streakState.longestStreak,
        lastActiveDate: streakState.lastActiveDate,
        activityDays: streakState.activityDays,
        quizzesTaken: (current.quizzesTaken || 0) + quizzesTakenDelta,
        quizzesWon: (current.quizzesWon || 0) + quizzesWonDelta,
        totalQuestionsAnswered: (current.totalQuestionsAnswered || 0) + totalQuestionsDelta,
        correctAnswers: (current.correctAnswers || 0) + correctAnswersDelta
      };

      userRef.current = updatedUser;
      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);

      if (auth.currentUser) {
        void enqueueFirestoreUserWrite('save your quiz XP and stats', () => {
          const payload: Record<string, any> = {
            level: nextLvl.level,
            levelTitle: nextLvl.title,
            currentStreak: streakState.currentStreak,
            longestStreak: streakState.longestStreak,
            lastActiveDate: streakState.lastActiveDate,
            activityDays: streakState.activityDays
          };
          if (cleanDelta > 0) {
            payload.xp = increment(cleanDelta);
          }
          if (quizzesTakenDelta > 0) {
            payload.quizzesTaken = increment(quizzesTakenDelta);
          }
          if (quizzesWonDelta > 0) {
            payload.quizzesWon = increment(quizzesWonDelta);
          }
          if (totalQuestionsDelta > 0) {
            payload.totalQuestionsAnswered = increment(totalQuestionsDelta);
          }
          if (correctAnswersDelta > 0) {
            payload.correctAnswers = increment(correctAnswersDelta);
          }
          return payload;
        });
      }

      return { user: updatedUser, levelInfo: nextLvl };
    },
    [enqueueFirestoreUserWrite]
  );

  const updateTopicProgressLocally = useCallback(
    (
      topicId: string,
      status: 'not_started' | 'in_progress' | 'completed'
    ): { user: User; levelInfo: LevelInfo; xpAwarded: number } | null => {
      const current = userRef.current;
      if (!current || !topicId) return null;

      const today = getTodayIso();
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

      const streakState = computeNextStreakState(current, today);
      const nextXp = Math.max(0, (current.xp || 0) + xpAwarded);
      const nextLvl = calculateClientLevelInfo(nextXp);

      const updatedUser: User = {
        ...current,
        xp: nextXp,
        level: nextLvl.level,
        levelTitle: nextLvl.title,
        currentStreak: streakState.currentStreak,
        longestStreak: streakState.longestStreak,
        lastActiveDate: streakState.lastActiveDate,
        activityDays: streakState.activityDays,
        completedTopicIds: nextCompleted,
        inProgressTopicIds: nextInProgress
      };

      userRef.current = updatedUser;
      setUser(updatedUser);
      setLevelInfo(nextLvl);
      persistLocalUser(updatedUser, nextLvl);

      if (auth.currentUser) {
        void enqueueFirestoreUserWrite('save your topic mastery progress', () => {
          const payload: Record<string, any> = {
            level: nextLvl.level,
            levelTitle: nextLvl.title,
            currentStreak: streakState.currentStreak,
            longestStreak: streakState.longestStreak,
            lastActiveDate: streakState.lastActiveDate,
            activityDays: streakState.activityDays,
            completedTopicIds: nextCompleted
              .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
              .slice(0, 500),
            inProgressTopicIds: nextInProgress
              .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
              .slice(0, 500)
          };
          if (xpAwarded > 0) {
            payload.xp = increment(xpAwarded);
          }
          return payload;
        });
      }

      return { user: updatedUser, levelInfo: nextLvl, xpAwarded };
    },
    [enqueueFirestoreUserWrite]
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
        isFirestoreReady,
        saveError,
        clearSaveError,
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
        awardXp,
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
