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
  const code = String(err?.code || '').trim();
  const rawMessage = String(err?.message || (typeof error === 'string' ? error : '')).trim();
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  const prefix = code ? `[${code}] ` : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `${prefix}Domain "${host}" is not authorized in Firebase project "${FIREBASE_PROJECT_ID}". Add "${host}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    case 'auth/popup-closed-by-user':
      return `${prefix}Google sign-in popup was closed before completing login. Tap "Continue with Google / Gmail" to try again.`;
    case 'auth/cancelled-popup-request':
      return `${prefix}Sign-in popup request was cancelled. Tap "Continue with Google / Gmail" once and wait for the popup.`;
    case 'auth/popup-blocked':
      return `${prefix}Browser blocked the Google sign-in popup. Allow popups for "${host}" or use the Google button / Redirect option below.`;
    case 'auth/operation-not-allowed':
      return `${prefix}Google sign-in is not enabled in Firebase Authentication for project "${FIREBASE_PROJECT_ID}".`;
    case 'auth/operation-not-supported-in-this-environment':
      return `${prefix}Google popup sign-in is not supported in this browser frame. Open the app in a standalone browser tab.`;
    case 'auth/invalid-credential':
      return `${prefix}Google credential did not match Firebase project "${FIREBASE_PROJECT_ID}". ${rawMessage}`.trim();
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
      return `${prefix}Firebase configuration mismatch for project "${FIREBASE_PROJECT_ID}". ${rawMessage}`.trim();
    case 'auth/network-request-failed':
      return `${prefix}Network error contacting Google / Firebase Authentication. Check your connection and try again.`;
    case 'auth/web-storage-unsupported':
      return `${prefix}Browser cookies or site storage are disabled. Enable cookies/storage to stay signed in.`;
    case 'auth/no-user':
      return `${prefix}${rawMessage || 'Google popup closed, but no signed-in Firebase user was set (auth.currentUser is empty).'}`;
    default:
      if (prefix && rawMessage) return `${prefix}${rawMessage}`;
      if (prefix) return `${prefix}Google sign-in failed.`;
      return rawMessage || 'Google sign-in failed. Please try again.';
  }
}

export async function formatFirebaseUser(firebaseUser: FirebaseUser): Promise<GoogleAuthUser> {
  const email = (firebaseUser.email || '').trim().toLowerCase();
  if (!email) {
    const err: any = new Error('Google did not return an email address for this account.');
    err.code = 'auth/missing-email';
    throw err;
  }
  let idToken = '';
  try {
    idToken = await firebaseUser.getIdToken();
    cachedIdToken = idToken;
  } catch {
    idToken = cachedIdToken || '';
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
  const fbUser = result?.user || auth.currentUser;
  if (fbUser) {
    return await formatFirebaseUser(fbUser);
  }
  return null;
};

export const signInWithGooglePopup = async (): Promise<GoogleAuthUser> => {
  if (isSigningIn) {
    const err: any = new Error('A Google sign-in popup is already open. Please finish or close it first.');
    err.code = 'auth/sign-in-in-progress';
    throw err;
  }
  try {
    isSigningIn = true;
    await authPersistenceReady;
    const result = await signInWithPopup(auth, provider);
    const fbUser = result?.user || auth.currentUser;
    if (!fbUser) {
      const err: any = new Error(
        'Sign-in popup closed without creating a Firebase user session (auth.currentUser is null).'
      );
      err.code = 'auth/no-user';
      throw err;
    }
    return await formatFirebaseUser(fbUser);
  } finally {
    isSigningIn = false;
  }
};

export const signInWithGoogleCredential = async (
  googleIdTokenJwt: string
): Promise<GoogleAuthUser> => {
  if (!googleIdTokenJwt) {
    const err: any = new Error('Google ID token credential is missing.');
    err.code = 'auth/missing-credential';
    throw err;
  }
  if (isSigningIn) {
    const err: any = new Error('A Google sign-in attempt is already in progress.');
    err.code = 'auth/sign-in-in-progress';
    throw err;
  }
  try {
    isSigningIn = true;
    await authPersistenceReady;
    const credential = GoogleAuthProvider.credential(googleIdTokenJwt);
    const result = await signInWithCredential(auth, credential);
    const fbUser = result?.user || auth.currentUser;
    if (!fbUser) {
      const err: any = new Error(
        'Google credential completed without setting a Firebase user (auth.currentUser is null).'
      );
      err.code = 'auth/no-user';
      throw err;
    }
    return await formatFirebaseUser(fbUser);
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
