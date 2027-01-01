import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

interface FirebaseAppletConfigShape {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
  oAuthClientId?: string;
  firestoreDatabaseId?: string;
}

const typedConfig = firebaseConfig as FirebaseAppletConfigShape;

export const FIREBASE_PROJECT_ID = String(typedConfig.projectId || '').trim();
export const GOOGLE_OAUTH_CLIENT_ID = String(typedConfig.oAuthClientId || '').trim();
export const FIREBASE_MESSAGING_SENDER_ID = String(typedConfig.messagingSenderId || '').trim();

if (!FIREBASE_PROJECT_ID || !typedConfig.apiKey) {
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
        console.warn('[Firebase Auth] Could not set browserLocalPersistence:', err);
      })
    : Promise.resolve();

// Optional firestoreDatabaseId binding (defaults to "(default)" when omitted)
export const dbFirestore: Firestore = typedConfig.firestoreDatabaseId
  ? getFirestore(firebaseApp, typedConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);

export { firebaseConfig };
