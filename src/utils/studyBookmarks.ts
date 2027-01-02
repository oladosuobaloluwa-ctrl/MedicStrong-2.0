import { useState, useEffect, useCallback } from 'react';

export interface SectionBookmark {
  topicId: string;
  sectionId: string;
  label: string;
  bookmarkedAt: string;
}

export interface BookmarksStore {
  topicIds: string[];
  sections: SectionBookmark[];
}

const BOOKMARK_EVENT = 'medicstrong-bookmarks-changed';

function getStorageKey(userId?: string | null): string {
  return `medicstrong_study_bookmarks_${userId || 'default'}`;
}

export function readBookmarksStore(userId?: string | null): BookmarksStore {
  if (typeof window === 'undefined') {
    return { topicIds: [], sections: [] };
  }
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return { topicIds: [], sections: [] };
    const parsed = JSON.parse(raw);
    return {
      topicIds: Array.isArray(parsed?.topicIds) ? parsed.topicIds : [],
      sections: Array.isArray(parsed?.sections) ? parsed.sections : []
    };
  } catch {
    return { topicIds: [], sections: [] };
  }
}

function writeBookmarksStore(userId: string | null | undefined, store: BookmarksStore): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(BOOKMARK_EVENT));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function useStudyBookmarks(userId?: string | null) {
  const [store, setStore] = useState<BookmarksStore>(() => readBookmarksStore(userId));

  useEffect(() => {
    setStore(readBookmarksStore(userId));
    const handleSync = () => setStore(readBookmarksStore(userId));
    window.addEventListener(BOOKMARK_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(BOOKMARK_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [userId]);

  const isTopicBookmarked = useCallback(
    (topicId: string) => store.topicIds.includes(topicId),
    [store.topicIds]
  );

  const isSectionBookmarked = useCallback(
    (topicId: string, sectionId: string) =>
      store.sections.some(s => s.topicId === topicId && s.sectionId === sectionId),
    [store.sections]
  );

  const toggleTopicBookmark = useCallback(
    (topicId: string): boolean => {
      const current = readBookmarksStore(userId);
      const exists = current.topicIds.includes(topicId);
      const nextTopicIds = exists
        ? current.topicIds.filter(id => id !== topicId)
        : [topicId, ...current.topicIds];
      const next: BookmarksStore = { ...current, topicIds: nextTopicIds };
      setStore(next);
      writeBookmarksStore(userId, next);
      return !exists;
    },
    [userId]
  );

  const toggleSectionBookmark = useCallback(
    (topicId: string, sectionId: string, label: string): boolean => {
      const current = readBookmarksStore(userId);
      const exists = current.sections.some(
        s => s.topicId === topicId && s.sectionId === sectionId
      );
      const nextSections = exists
        ? current.sections.filter(s => !(s.topicId === topicId && s.sectionId === sectionId))
        : [
            {
              topicId,
              sectionId,
              label,
              bookmarkedAt: new Date().toISOString()
            },
            ...current.sections
          ];
      const next: BookmarksStore = { ...current, sections: nextSections };
      setStore(next);
      writeBookmarksStore(userId, next);
      return !exists;
    },
    [userId]
  );

  return {
    bookmarkedTopicIds: store.topicIds,
    bookmarkedSections: store.sections,
    isTopicBookmarked,
    isSectionBookmarked,
    toggleTopicBookmark,
    toggleSectionBookmark
  };
}
