/**
 * Offline Cache Service
 * Provides robust offline storage for previously viewed preclinical topics,
 * high-resolution anatomy SVG diagrams, structured OINA master cards,
 * deep dive textbooks, and mnemonics using the Cache Storage API and localStorage.
 */

const CACHE_NAME = 'medicstrong-offline-materials-v1';
const TOPICS_STORAGE_PREFIX = 'medicstrong_offline_topic_';
const CACHED_INDEX_KEY = 'medicstrong_cached_topics_index';

export interface CachedTopicEntry {
  topicId: string;
  topicTitle: string;
  subjectName?: string;
  cachedAt: string;
  hasAnatomyVisuals: boolean;
  hasDeepDive: boolean;
  hasMnemonics: boolean;
  topicData: any;
  anatomyVisualsData?: any;
  deepDiveData?: any;
  mnemonicsData?: any;
}

/**
 * Save topic, anatomy visuals, deep dive, and mnemonics for offline review
 */
export async function cacheTopicMaterials(params: {
  topicId: string;
  topicTitle: string;
  subjectName?: string;
  topicData: any;
  anatomyVisualsData?: any;
  deepDiveData?: any;
  mnemonicsData?: any;
}): Promise<void> {
  const {
    topicId,
    topicTitle,
    subjectName,
    topicData,
    anatomyVisualsData,
    deepDiveData,
    mnemonicsData
  } = params;

  if (!topicId) return;

  const entry: CachedTopicEntry = {
    topicId,
    topicTitle: topicTitle || topicData?.topic?.title || 'Preclinical Topic',
    subjectName: subjectName || topicData?.subject?.name || 'Preclinical Medicine',
    cachedAt: new Date().toISOString(),
    hasAnatomyVisuals: Boolean(anatomyVisualsData?.svgDiagram),
    hasDeepDive: Boolean(deepDiveData?.title),
    hasMnemonics: Boolean(mnemonicsData?.topicTitle || mnemonicsData?.catchyMnemonic),
    topicData,
    anatomyVisualsData,
    deepDiveData,
    mnemonicsData
  };

  // 1. Store structured data in localStorage for instantaneous synchronous access
  try {
    localStorage.setItem(TOPICS_STORAGE_PREFIX + topicId, JSON.stringify(entry));

    // Update index of cached topics
    const existingIndex = getCachedTopicsIndex();
    const updatedIndex = [
      {
        topicId,
        topicTitle: entry.topicTitle,
        subjectName: entry.subjectName,
        cachedAt: entry.cachedAt,
        hasAnatomyVisuals: entry.hasAnatomyVisuals
      },
      ...existingIndex.filter(i => i.topicId !== topicId)
    ].slice(0, 50); // Keep up to 50 recent offline topics

    localStorage.setItem(CACHED_INDEX_KEY, JSON.stringify(updatedIndex));
  } catch (err) {
    console.warn('LocalStorage quota or serialization error during offline caching:', err);
  }

  // 2. Put into Cache Storage API for Service Worker offline parity
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const url = `/api/topics/${topicId}/offline-package`;
      const response = new Response(JSON.stringify(entry), {
        headers: {
          'Content-Type': 'application/json',
          'X-MedicStrong-Offline': 'true',
          'Date': new Date().toUTCString()
        }
      });
      await cache.put(url, response);
    } catch (cacheErr) {
      console.warn('CacheStorage put error:', cacheErr);
    }
  }
}

/**
 * Retrieve cached topic and anatomy visuals when offline or on demand
 */
export async function getCachedTopicMaterials(topicId: string): Promise<CachedTopicEntry | null> {
  if (!topicId) return null;

  // First check localStorage
  try {
    const raw = localStorage.getItem(TOPICS_STORAGE_PREFIX + topicId);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.topicData) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading from localStorage cache:', err);
  }

  // Next check Cache Storage API
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const match = await cache.match(`/api/topics/${topicId}/offline-package`);
      if (match) {
        const json = await match.json();
        return json;
      }
    } catch (cacheErr) {
      console.warn('Error reading from CacheStorage:', cacheErr);
    }
  }

  return null;
}

/**
 * Check if a specific topic is already cached for offline reading
 */
export function isTopicCached(topicId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(TOPICS_STORAGE_PREFIX + topicId));
  } catch {
    return false;
  }
}

/**
 * Get index summary of all available offline topics
 */
export function getCachedTopicsIndex(): Array<{
  topicId: string;
  topicTitle: string;
  subjectName?: string;
  cachedAt: string;
  hasAnatomyVisuals: boolean;
}> {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CACHED_INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Clear all offline cached topics
 */
export async function clearOfflineCache(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const index = getCachedTopicsIndex();
    index.forEach(item => {
      localStorage.removeItem(TOPICS_STORAGE_PREFIX + item.topicId);
    });
    localStorage.removeItem(CACHED_INDEX_KEY);
    if ('caches' in window) {
      await caches.delete(CACHE_NAME);
    }
  } catch (err) {
    console.error('Error clearing offline cache:', err);
  }
}
