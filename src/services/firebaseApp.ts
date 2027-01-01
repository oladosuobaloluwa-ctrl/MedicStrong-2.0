import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const FIREBASE_PROJECT_ID = String(firebaseConfig.projectId || '').trim();
export const GOOGLE_OAUTH_CLIENT_ID = String(firebaseConfig.oAuthClientId || '').trim();
export const FIREBASE_MESSAGING_SENDER_ID = String(firebaseConfig.messagingSenderId || '').trim();

if (!FIREBASE_PROJECT_ID || !firebaseConfig.apiKey) {
  console.error('[Firebase] Missing projectId or apiKey in firebase-applet-config.json');
}

if (
  GOOGLE_OAUTH_CLIENT_ID &&
  FIREBASE_MESSAGING_SENDER_ID &&
  !GOOGLE_OAUTH_CLIENT_ID.startsWith(`${FIREBASE_MESSAGING_SENDER_ID}-`)
) {
  console.warn(
    `[Firebase] OAuth client ID (${GOOGLE_OAUTH_CLIENT_ID}) does not match project number (${FIREBASE_MESSAGING_SENDER_ID}).`
  );
}

// Single Firebase App singleton across Auth, Firestore, and all views
export const firebaseApp: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth: Auth = getAuth(firebaseApp);

// Explicitly persist user auth state in local IndexedDB/storage across reloads
export const authPersistenceReady: Promise<void> =
  typeof window !== 'undefined'
    ? setPersistence(auth, browserLocalPersistence).catch(err => {
        console.warn('[Firebase Auth] Could not lock browserLocalPersistence:', err);
      })
    : Promise.resolve();

// Explicit firestoreDatabaseId binding for provisioned Firestore instance
export const dbFirestore: Firestore = firebaseConfig.firestoreDatabaseId
  ? getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);

export { firebaseConfig };
