import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  addDoc,
  deleteDoc,
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  arrayUnion,
  FieldValue,
  Timestamp
} from 'firebase/firestore';
import { auth, dbFirestore } from './firebaseApp.ts';

export { dbFirestore };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function formatFirestoreError(error: unknown, action = 'save your progress'): string {
  const err = error as { code?: string; message?: string } | null;
  const code = String(err?.code || '').toLowerCase();
  const rawMessage = String(err?.message || (typeof error === 'string' ? error : '')).trim();

  if (code.includes('permission-denied') || rawMessage.toLowerCase().includes('missing or insufficient permissions')) {
    return `Could not ${action}: Firestore denied access (Missing or insufficient permissions). Please paste and publish the updated Firestore rules in Firebase Console for project "medicstrong-2-production".`;
  }
  if (code.includes('unauthenticated')) {
    return `Could not ${action}: your session expired. Please sign in again.`;
  }
  if (code.includes('unavailable') || rawMessage.toLowerCase().includes('offline')) {
    return `Could not ${action}: Firebase is currently unreachable or offline. Please check your connection and try again.`;
  }
  if (code.includes('resource-exhausted')) {
    return `Could not ${action}: Firestore quota temporarily reached. Please try again shortly.`;
  }
  if (code.includes('failed-precondition') || code.includes('not-found')) {
    return `Could not ${action}: your cloud profile record could not be updated (${rawMessage || code}).`;
  }
  return rawMessage ? `Could not ${action}: ${rawMessage}` : `Could not ${action}. Please try again.`;
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.warn('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(dbFirestore, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

void testFirestoreConnection();

export function sanitizeForFirestore<T>(value: T): T {
  if (value === null || value === undefined) return null as unknown as T;
  if (typeof value !== 'object') return value;
  if (
    value instanceof FieldValue ||
    value instanceof Timestamp ||
    value instanceof Date ||
    typeof (value as any)?._methodName === 'string'
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter(item => item !== undefined && typeof item !== 'function')
      .map(item => sanitizeForFirestore(item)) as unknown as T;
  }
  const cleaned: Record<string, any> = {};
  for (const [k, v] of Object.entries(value as Record<string, any>)) {
    if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
    cleaned[k] = sanitizeForFirestore(v);
  }
  return cleaned as T;
}

export {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  arrayUnion,
  FieldValue,
  Timestamp
};
