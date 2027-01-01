import {
  signInWithPopup,
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  auth,
  authPersistenceReady,
  FIREBASE_PROJECT_ID,
  GOOGLE_OAUTH_CLIENT_ID
} from './firebaseApp.ts';
import { createInitialsAvatarUri } from '../utils/avatar.ts';

export { auth, FIREBASE_PROJECT_ID, GOOGLE_OAUTH_CLIENT_ID };

// Google provider pinned to the single app Firebase project & OAuth client
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/userinfo.email');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.setCustomParameters({
  prompt: 'select_account'
});

let cachedIdToken: string | null = null;
let isSigningIn = false;

export interface GoogleAuthUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  idToken: string;
  firebaseUser: FirebaseUser;
}

export function formatFirebaseAuthError(error: unknown): string {
  const err = error as { code?: string; message?: string } | null;
  const code = err?.code || '';
  const rawMessage = err?.message || (typeof error === 'string' ? error : '');
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${host}" is not authorized in Firebase project "${FIREBASE_PROJECT_ID}". Add "${host}" under Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing. Tap "Continue with Google / Gmail" to try again.';
    case 'auth/cancelled-popup-request':
      return 'A previous Google sign-in popup was cancelled. Please tap "Continue with Google / Gmail" once.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site or use the Google button / Redirect option below.';
    case 'auth/operation-not-allowed':
      return `Google sign-in is disabled in Firebase Authentication for project "${FIREBASE_PROJECT_ID}". Enable the Google provider in Firebase Console.`;
    case 'auth/operation-not-supported-in-this-environment':
      return 'Google popup sign-in is not supported in this embedded browser frame. Open the app in Chrome/Safari or use the Google button below.';
    case 'auth/invalid-credential':
      return `Google credential did not match Firebase project "${FIREBASE_PROJECT_ID}" (${GOOGLE_OAUTH_CLIENT_ID}). Please try signing in again.`;
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
      return `Firebase configuration mismatch for project "${FIREBASE_PROJECT_ID}". Verify firebase-applet-config.json matches the Firebase Console web app.`;
    case 'auth/network-request-failed':
      return 'Network error while contacting Google / Firebase Authentication. Please check your internet connection and retry.';
    case 'auth/web-storage-unsupported':
      return 'Browser storage/cookies are disabled. Enable cookies/site storage to stay signed in.';
    default:
      if (code) {
        return `${rawMessage || 'Google sign-in failed.'} (${code})`;
      }
      return rawMessage || 'Google sign-in failed. Please try again.';
  }
}

export async function formatFirebaseUser(firebaseUser: FirebaseUser): Promise<GoogleAuthUser> {
  const idToken = await firebaseUser.getIdToken(true);
  cachedIdToken = idToken;
  const email = (firebaseUser.email || '').trim().toLowerCase();
  if (!email) {
    throw new Error('Google did not return an email address for this account.');
  }
  const displayName = firebaseUser.displayName || email.split('@')[0];
  return {
    uid: firebaseUser.uid,
    name: displayName,
    email,
    photoURL: firebaseUser.photoURL || createInitialsAvatarUri(displayName),
    idToken,
    firebaseUser
  };
}

export const subscribeToAuthState = (
  onChange: (firebaseUser: FirebaseUser | null) => void,
  onError?: (error: Error) => void
) => {
  return onAuthStateChanged(
    auth,
    firebaseUser => {
      onChange(firebaseUser);
    },
    error => {
      if (onError) onError(error);
    }
  );
};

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

export const waitForFirebaseAuthReady = async (): Promise<FirebaseUser | null> => {
  await authPersistenceReady;
  if (typeof (auth as any).authStateReady === 'function') {
    await (auth as any).authStateReady();
    return auth.currentUser;
  }
  return new Promise(resolve => {
    let settled = false;
    const finish = (u: FirebaseUser | null) => {
      if (settled) return;
      settled = true;
      resolve(u);
    };
    const timer = window.setTimeout(() => finish(auth.currentUser), 2500);
    const unsub = onAuthStateChanged(
      auth,
      u => {
        window.clearTimeout(timer);
        unsub();
        finish(u);
      },
      () => {
        window.clearTimeout(timer);
        unsub();
        finish(auth.currentUser);
      }
    );
  });
};

export const consumeGoogleRedirectResult = async (): Promise<GoogleAuthUser | null> => {
  await authPersistenceReady;
  const result = await getRedirectResult(auth);
  if (result?.user) {
    return await formatFirebaseUser(result.user);
  }
  return null;
};

export const signInWithGooglePopup = async (): Promise<GoogleAuthUser> => {
  if (isSigningIn) {
    throw new Error('A Google sign-in attempt is already in progress.');
  }
  try {
    isSigningIn = true;
    await authPersistenceReady;
    const result = await signInWithPopup(auth, provider);
    return await formatFirebaseUser(result.user);
  } finally {
    isSigningIn = false;
  }
};

export const signInWithGoogleCredential = async (
  googleIdTokenJwt: string
): Promise<GoogleAuthUser> => {
  if (!googleIdTokenJwt) {
    throw new Error('Google ID token credential is missing.');
  }
  if (isSigningIn) {
    throw new Error('A Google sign-in attempt is already in progress.');
  }
  try {
    isSigningIn = true;
    await authPersistenceReady;
    const credential = GoogleAuthProvider.credential(googleIdTokenJwt);
    const result = await signInWithCredential(auth, credential);
    return await formatFirebaseUser(result.user);
  } finally {
    isSigningIn = false;
  }
};

export const signInWithGoogleRedirect = async (): Promise<void> => {
  await authPersistenceReady;
  await signInWithRedirect(auth, provider);
};

export const getCurrentFirebaseIdToken = async (forceRefresh = false): Promise<string | null> => {
  if (auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken(forceRefresh);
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
  return GOOGLE_OAUTH_CLIENT_ID;
};
