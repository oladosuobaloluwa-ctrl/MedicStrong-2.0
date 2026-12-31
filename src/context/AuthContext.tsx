import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AppNotification, Achievement } from '../types/index.ts';
import { logoutFirebaseAuth } from '../services/firebaseAuth.ts';

interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
}

interface GoogleLoginPayload {
  idToken?: string;
  googleCredential?: string;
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'medicstrong_user_id';
const AUTH_EPOCH_KEY = 'medicstrong_auth_epoch';
const CLIENT_AUTH_EPOCH = 'db-reset-2026-12-30-v2';

function clearAllAuthCaches() {
  try {
    const themePref = localStorage.getItem('medicstrong_theme');
    localStorage.clear();
    if (themePref === 'dark' || themePref === 'light') {
      localStorage.setItem('medicstrong_theme', themePref);
    }
  } catch {}
  try {
    sessionStorage.clear();
  } catch {}
  try {
    (window as any).google?.accounts?.id?.disableAutoSelect?.();
  } catch {}
  try {
    if ('indexedDB' in window && typeof indexedDB.deleteDatabase === 'function') {
      indexedDB.deleteDatabase('firebaseLocalStorageDb');
    }
  } catch {}
  try {
    if ('caches' in window) {
      void caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(
              k =>
                k.includes('medicstrong-user') ||
                k.includes('workbox') ||
                k.includes('runtime') ||
                k.includes('precache')
            )
            .map(k => caches.delete(k))
        )
      );
    }
  } catch {}
  try {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => void reg.update());
      });
    }
  } catch {}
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

  // Shared Light/Dark Theme State (defaults to warm-stone light mode; toggle persists preference)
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

  const fetchUserData = async (userIdToFetch?: string) => {
    try {
      setIsLoading(true);
      const targetId = userIdToFetch || localStorage.getItem(STORAGE_KEY);
      if (!targetId) {
        setUser(null);
        setLevelInfo(null);
        setNotifications([]);
        setIsLoading(false);
        return;
      }

      // Pre-load from local cache if offline
      const cachedUserStr = localStorage.getItem(`medicstrong_cached_user_${targetId}`);
      const cachedLevelStr = localStorage.getItem(`medicstrong_cached_level_${targetId}`);
      if (cachedUserStr) {
        try {
          setUser(JSON.parse(cachedUserStr));
          if (cachedLevelStr) setLevelInfo(JSON.parse(cachedLevelStr));
        } catch {}
      }

      try {
        const res = await fetch(`/api/user/current?userId=${encodeURIComponent(targetId)}`, {
          cache: 'no-store'
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            setLevelInfo(data.levelInfo);
            localStorage.setItem(STORAGE_KEY, data.user.id);
            localStorage.setItem(`medicstrong_cached_user_${data.user.id}`, JSON.stringify(data.user));
            if (data.levelInfo) {
              localStorage.setItem(`medicstrong_cached_level_${data.user.id}`, JSON.stringify(data.levelInfo));
            }
          } else {
            // Saved ID no longer exists on server — clear local + Firebase session cleanly
            clearAllAuthCaches();
            setUser(null);
            setLevelInfo(null);
            setNotifications([]);
            void logoutFirebaseAuth();
          }
          if (data.authEpoch) {
            const localEpoch = localStorage.getItem(AUTH_EPOCH_KEY);
            if (localEpoch !== data.authEpoch) {
              const hadUser = Boolean(localStorage.getItem(STORAGE_KEY) || data.user);
              clearAllAuthCaches();
              localStorage.setItem(AUTH_EPOCH_KEY, data.authEpoch);
              setUser(null);
              setLevelInfo(null);
              setNotifications([]);
              if (hadUser) setSessionResetNotice(true);
              void logoutFirebaseAuth();
            }
          }
        }
      } catch (netErr) {
        console.warn('Operating in offline mode with cached user credentials:', netErr);
      }

      if (targetId && navigator.onLine) {
        try {
          const notifRes = await fetch(`/api/notifications?userId=${encodeURIComponent(targetId)}`);
          if (notifRes.ok) {
            const notifData = await notifRes.json();
            setNotifications(notifData.notifications || []);
          }
        } catch {}
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const bootstrapAuth = async () => {
      const localEpoch = localStorage.getItem(AUTH_EPOCH_KEY);
      const hadExistingSession = Boolean(localStorage.getItem(STORAGE_KEY));

      // Immediate client-side wipe if browser has not acknowledged the new DB epoch yet
      if (localEpoch !== CLIENT_AUTH_EPOCH) {
        clearAllAuthCaches();
        localStorage.setItem(AUTH_EPOCH_KEY, CLIENT_AUTH_EPOCH);
        setUser(null);
        setLevelInfo(null);
        setNotifications([]);
        if (hadExistingSession) setSessionResetNotice(true);
        await logoutFirebaseAuth();
        if (!cancelled) setIsLoading(false);
        return;
      }

      // Double-check live server epoch in case a future reset occurs without client rebuild
      try {
        const epochRes = await fetch('/api/auth/epoch', { cache: 'no-store' });
        if (epochRes.ok) {
          const epochData = await epochRes.json();
          if (epochData?.epoch && epochData.epoch !== localEpoch) {
            clearAllAuthCaches();
            localStorage.setItem(AUTH_EPOCH_KEY, epochData.epoch);
            setUser(null);
            setLevelInfo(null);
            setNotifications([]);
            if (hadExistingSession) setSessionResetNotice(true);
            await logoutFirebaseAuth();
            if (!cancelled) setIsLoading(false);
            return;
          }
        }
      } catch {
        // Offline or unreachable; fall back cleanly to local check
      }

      if (cancelled) return;
      const savedUserId = localStorage.getItem(STORAGE_KEY);
      if (savedUserId) {
        await fetchUserData(savedUserId);
      } else {
        setUser(null);
        setLevelInfo(null);
        setIsLoading(false);
      }
    };
    void bootstrapAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithGoogle = async (
    payload: GoogleLoginPayload
  ): Promise<{ ok: boolean; error?: string; user?: User }> => {
    if (!payload.idToken && !payload.googleCredential) {
      return { ok: false, error: 'Google verification token is required to sign in.' };
    }

    try {
      setIsLoading(true);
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

      const resData = await res.json().catch(() => ({}));
      if (!res.ok || !resData.user) {
        return {
          ok: false,
          error: resData.error || 'Could not verify your Google account. Please try again.'
        };
      }

      setUser(resData.user);
      setLevelInfo(resData.levelInfo);
      setSessionResetNotice(false);
      localStorage.setItem(AUTH_EPOCH_KEY, resData.authEpoch || CLIENT_AUTH_EPOCH);
      localStorage.setItem(STORAGE_KEY, resData.user.id);
      localStorage.setItem(`medicstrong_cached_user_${resData.user.id}`, JSON.stringify(resData.user));
      if (resData.levelInfo) {
        localStorage.setItem(`medicstrong_cached_level_${resData.user.id}`, JSON.stringify(resData.levelInfo));
      }
      setShowGoogleLoginModal(false);
      return { ok: true, user: resData.user };
    } catch (err: any) {
      console.error('Error verifying Google login:', err);
      return { ok: false, error: err?.message || 'Network error during Google sign-in.' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithCredentials = async (data: GoogleLoginPayload): Promise<boolean> => {
    const res = await loginWithGoogle(data);
    return res.ok;
  };

  const logout = () => {
    clearAllAuthCaches();
    setUser(null);
    setLevelInfo(null);
    setNotifications([]);
    void logoutFirebaseAuth();
  };

  const updateProfile = async (profileData: Partial<User>) => {
    if (!user) return;
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...profileData
        })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        localStorage.setItem(`medicstrong_cached_user_${data.user.id}`, JSON.stringify(data.user));
        setShowProfileEditModal(false);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
    }
  };

  const refreshUser = async () => {
    if (user?.id) {
      await fetchUserData(user.id);
    }
  };

  const checkInDailyStreak = async (): Promise<{ success: boolean; bonusXP?: number; currentStreak?: number }> => {
    if (!user?.id) return { success: false };
    try {
      const res = await fetch('/api/user/streak/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          if (data.levelInfo) {
            setLevelInfo(data.levelInfo);
          }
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
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          if (data.levelInfo) setLevelInfo(data.levelInfo);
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
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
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
        clearSessionResetNotice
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
