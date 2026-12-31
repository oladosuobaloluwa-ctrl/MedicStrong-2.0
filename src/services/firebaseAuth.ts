import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { createInitialsAvatarUri } from '../utils/avatar.ts';

// Initialize Firebase App singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Google provider configured to always let any user choose any Gmail / Google account
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/userinfo.email');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.setCustomParameters({
  prompt: 'select_account'
});

let cachedIdToken: string | null = null;
let isSigningIn = false;

export const initFirebaseAuth = (
  onSuccess?: (user: FirebaseUser, idToken: string) => void,
  onFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      if (isSigningIn) return;
      try {
        const token = await firebaseUser.getIdToken();
        cachedIdToken = token;
        if (onSuccess) onSuccess(firebaseUser, token);
      } catch {
        cachedIdToken = null;
        if (onFailure) onFailure();
      }
    } else {
      cachedIdToken = null;
      if (onFailure) onFailure();
    }
  });
};

export const signInWithGooglePopup = async (): Promise<{
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  idToken: string;
} | null> => {
  if (isSigningIn) {
    return null;
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken(true);
    cachedIdToken = idToken;

    const email = (result.user.email || '').trim().toLowerCase();
    if (!email) {
      throw new Error('Google did not return an email address for this account.');
    }

    const displayName = result.user.displayName || email.split('@')[0];

    return {
      uid: result.user.uid,
      name: displayName,
      email,
      photoURL: result.user.photoURL || createInitialsAvatarUri(displayName),
      idToken
    };
  } catch (error: any) {
    const code = error?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      // User dismissed or superseded the Google popup — treat as a benign cancellation
      return null;
    }
    console.warn('Google Sign-In Popup error:', code || error?.message || error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getCurrentFirebaseIdToken = async (): Promise<string | null> => {
  if (auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      cachedIdToken = token;
      return token;
    } catch {
      return cachedIdToken;
    }
  }
  return cachedIdToken;
};

export const logoutFirebaseAuth = async () => {
  cachedIdToken = null;
  try {
    await signOut(auth);
  } catch {
    // Ignore signOut errors when no Firebase session exists
  }
};

export const getFirebaseOAuthClientId = (): string => {
  return firebaseConfig.oAuthClientId || '';
};
