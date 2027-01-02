const DB_NAME = 'medicstrong_study_files_db';
const DB_VERSION = 1;
const STORE_NAME = 'study_files';
const RECORD_KEY = 'library_v1';
const LEGACY_STORAGE_KEY = 'medicstrong_study_files_v1';

function openStudyFilesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export async function loadPersistedStudyFiles<T>(): Promise<T[] | null> {
  try {
    const db = await openStudyFilesDb();
    const files = await new Promise<T[] | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => {
        resolve(Array.isArray(req.result) ? (req.result as T[]) : null);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (files && files.length > 0) {
      return files;
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

export async function savePersistedStudyFiles<
  T extends { id: string; blobUrl?: string; blobUrls?: string[]; content?: string }
>(
  files: T[]
): Promise<void> {
  // Never persist temporary blob: or giant base64 data: URLs into permanent storage
  const serializable = files.map(f => ({
    ...f,
    blobUrl: f.blobUrl && f.blobUrl.startsWith('blob:') ? undefined : f.blobUrl && f.blobUrl.length > 150_000 ? undefined : f.blobUrl,
    blobUrls: undefined
  }));

  try {
    const db = await openStudyFilesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(serializable, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB errors and keep localStorage fallback
  }

  try {
    // Keep lightweight fallback in localStorage without triggering QuotaExceededError on huge textbooks
    const compact = serializable.slice(0, 12).map(f => ({
      ...f,
      content: typeof f.content === 'string' ? f.content.slice(0, 60_000) : f.content
    }));
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    try {
      // Last-resort minimal metadata snapshot
      const minimal = serializable.slice(0, 6).map(f => ({
        ...f,
        content: typeof f.content === 'string' ? f.content.slice(0, 8_000) : f.content
      }));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(minimal));
    } catch {
      // Storage completely full; IndexedDB still holds the full files
    }
  }
}
