import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Topic, Subject, MedicalDiagram, TopicImage } from '../types/index.ts';
import { INITIAL_SUBJECTS, INITIAL_QUESTIONS, MEDICAL_DIAGRAMS } from '../server/data.ts';
import { MedicalDiagramViewer } from '../components/MedicalDiagramViewer.tsx';
import { ATLAS_PLATES } from '../data/atlasPlates.ts';
import { apiUrl, isStaticOnlyHost } from '../utils/api.ts';
import { usePomodoro } from '../context/PomodoroContext.tsx';
import {
  cacheTopicMaterials,
  getCachedTopicMaterials,
  isTopicCached,
  getCachedTopicsIndex
} from '../services/offlineCacheService.ts';
import { useStudyBookmarks } from '../utils/studyBookmarks.ts';
import {
  getSubjectPedagogyLabels,
  getTopicNavigationContext,
  parseTopicConcepts
} from '../utils/studyNotesParser.ts';
import {
  buildLocalAnatomyVisuals,
  buildLocalDeepDive,
  buildLocalMnemonics
} from '../utils/staticTopicExtras.ts';
import { FormattedNoteBlocks } from '../components/notes/FormattedNoteBlocks.tsx';
import { ExpandableNoteSection } from '../components/notes/ExpandableNoteSection.tsx';
import { AnatomyStructureCard } from '../components/notes/AnatomyStructureCard.tsx';
import { TopicTableOfContents, TocItem } from '../components/notes/TopicTableOfContents.tsx';

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles,
  BookOpen,
  Layers,
  ChevronRight,
  Brain,
  Image as ImageIcon,
  Plus,
  Upload,
  FileText,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Zap,
  GitBranch,
  Table as TableIcon,
  AlertTriangle,
  Stethoscope,
  Highlighter,
  Eye,
  Bookmark,
  WifiOff,
  Download,
  Database,
  SlidersHorizontal,
  GraduationCap,
  X
} from 'lucide-react';

const ThreeDAnatomyAtlas = lazy(() =>
  import('../components/ThreeDAnatomyAtlas.tsx').then(m => ({ default: m.ThreeDAnatomyAtlas }))
);
const AddImageModal = lazy(() =>
  import('../components/AddImageModal.tsx').then(m => ({ default: m.AddImageModal }))
);
const MedicalImageViewerModal = lazy(() =>
  import('../components/MedicalImageViewerModal.tsx').then(m => ({
    default: m.MedicalImageViewerModal
  }))
);
const PdfStudyCenterModal = lazy(() =>
  import('../components/PdfStudyCenterModal.tsx').then(m => ({ default: m.PdfStudyCenterModal }))
);

async function triggerConfetti(opts: { particleCount: number; spread: number; origin: { y: number } }) {
  try {
    const mod = await import('canvas-confetti');
    mod.default(opts);
  } catch {
    // Decorative confetti failure never blocks study actions
  }
}

interface Props {
  topicId: string;
  onBack: () => void;
  onSelectTopic?: (topicId: string) => void;
  onTakeQuiz: (subjectId: string, topicId: string) => void;
  onOpenAi?: (prompt?: string, topicTitle?: string) => void;
  onOpenPastQuestions?: () => void;
  onOpenFocusMode?: () => void;
}

type ReaderTab = 'notes' | 'recall' | 'visuals' | 'deep-dive';

export const TopicDetailView: React.FC<Props> = ({
  topicId,
  onBack,
  onSelectTopic,
  onTakeQuiz,
  onOpenAi,
  onOpenPastQuestions,
  onOpenFocusMode
}) => {
  const { user, refreshUser, celebrateBadges, updateTopicProgressLocally } = useAuth();
  const pomodoro = usePomodoro();
  const {
    isTopicBookmarked,
    toggleTopicBookmark,
    isSectionBookmarked,
    toggleSectionBookmark,
    bookmarkedSections
  } = useStudyBookmarks(user?.id);

  const [data, setData] = useState<{
    topic: Topic;
    subject: Subject;
    diagram: MedicalDiagram | null;
    questionsCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Default to the structured digital textbook reader
  const [activeTab, setActiveTab] = useState<ReaderTab>('notes');

  // Dynamic deep-dive, visuals, and mnemonics state
  const [deepDiveData, setDeepDiveData] = useState<any | null>(null);
  const [deepDiveLoading, setDeepDiveLoading] = useState(false);
  const [mnemonicsData, setMnemonicsData] = useState<any | null>(null);
  const [mnemonicsLoading, setMnemonicsLoading] = useState(false);
  const [anatomyVisualsData, setAnatomyVisualsData] = useState<any | null>(null);
  const [anatomyVisualsLoading, setAnatomyVisualsLoading] = useState(false);

  // Reader UI controls
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [expandedStructures, setExpandedStructures] = useState<Record<string, boolean>>({});
  const [isHighlightMode, setIsHighlightMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [revealedVignette, setRevealedVignette] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Offline caching state
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [isCachingAll, setIsCachingAll] = useState(false);
  const [showOfflineLibraryModal, setShowOfflineLibraryModal] = useState(false);
  const [cachedTopicsList, setCachedTopicsList] = useState<
    Array<{
      topicId: string;
      topicTitle: string;
      subjectName?: string;
      cachedAt: string;
      hasAnatomyVisuals: boolean;
    }>
  >([]);

  // Modals
  const [isAddImageOpen, setIsAddImageOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [viewingImage, setViewingImage] = useState<{
    url: string;
    title?: string;
    caption?: string;
    category?: string;
  } | null>(null);

  // Interactive Atlas studio filters
  const [selectedDiagramId, setSelectedDiagramId] = useState<string>('diagram-heart-coronary');
  const [atlasCategoryFilter, setAtlasCategoryFilter] = useState<string>('all');
  const [atlasSearchTerm, setAtlasSearchTerm] = useState<string>('');

  const buildLocalTopicFallback = (targetTopicId: string) => {
    for (const subj of INITIAL_SUBJECTS) {
      const foundTopic = subj.topics.find(t => t.id === targetTopicId);
      if (foundTopic) {
        const matchedDiagram =
          MEDICAL_DIAGRAMS.find(d => d.id === foundTopic.diagramId) ||
          MEDICAL_DIAGRAMS.find(d =>
            d.category.toLowerCase().includes(subj.name.toLowerCase().slice(0, 4))
          ) ||
          MEDICAL_DIAGRAMS[0];
        return {
          topic: foundTopic,
          subject: subj,
          diagram: matchedDiagram,
          questionsCount: INITIAL_QUESTIONS.filter(q => q.topicId === targetTopicId).length
        };
      }
    }
    return null;
  };

  useEffect(() => {
    setIsSavedOffline(isTopicCached(topicId));
    setCachedTopicsList(getCachedTopicsIndex());
    setActiveTab('notes');
    setRevealedVignette(false);
    setDeepDiveData(null);
    setMnemonicsData(null);
    setAnatomyVisualsData(null);
    setToolsDrawerOpen(false);
    setExpandedSections({});
    setExpandedStructures({});

    let cancelled = false;

    const loadTopic = async () => {
      const cached = await getCachedTopicMaterials(topicId);
      if (!cancelled && cached && cached.topicData) {
        setData(cached.topicData);
        if (cached.anatomyVisualsData) setAnatomyVisualsData(cached.anatomyVisualsData);
        if (cached.deepDiveData) setDeepDiveData(cached.deepDiveData);
        if (cached.mnemonicsData) setMnemonicsData(cached.mnemonicsData);
        setIsSavedOffline(true);
        setLoading(false);
      } else if (!cancelled) {
        setLoading(true);
      }

      if (isStaticOnlyHost()) {
        const localFallback = buildLocalTopicFallback(topicId);
        if (!cancelled && localFallback) {
          setData(localFallback);
          if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
          if (localFallback.topic.title) pomodoro.setActiveTopicTag(localFallback.topic.title);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch(apiUrl(`/api/topics/${topicId}`));
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const result = await res.json();
          if (cancelled) return;
          setData(result);
          if (result.topic?.title) {
            pomodoro.setActiveTopicTag(result.topic.title);
          }
          if (result.diagram?.id) {
            setSelectedDiagramId(result.diagram.id);
          } else if (result.topic?.diagramId) {
            setSelectedDiagramId(result.topic.diagramId);
          }
          await cacheTopicMaterials({
            topicId,
            topicTitle: result.topic?.title,
            subjectName: result.subject?.name,
            topicData: result,
            anatomyVisualsData: cached?.anatomyVisualsData,
            deepDiveData: cached?.deepDiveData,
            mnemonicsData: cached?.mnemonicsData
          });
          setIsSavedOffline(true);
          setCachedTopicsList(getCachedTopicsIndex());
        } else if (!cached) {
          const localFallback = buildLocalTopicFallback(topicId);
          if (!cancelled && localFallback) {
            setData(localFallback);
            if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
          }
        }
      } catch {
        if (!cached) {
          const localFallback = buildLocalTopicFallback(topicId);
          if (!cancelled && localFallback) {
            setData(localFallback);
            if (localFallback.diagram?.id) setSelectedDiagramId(localFallback.diagram.id);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTopic();

    return () => {
      cancelled = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [topicId]);

  // Pre-seed default expanded sections cleanly once data loads
  const parsedConcepts = useMemo(() => {
    if (!data) return [];
    return parseTopicConcepts(data.topic, data.subject.id);
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const defaults: Record<string, boolean> = {
      'sec-objectives': false,
      'sec-anchors': true,
      'sec-flowchart': true,
      'sec-table': true,
      'sec-clinical': true,
      'sec-vignette': true,
      'sec-traps': true,
      'sec-mnemonics': true,
      'sec-diagrams': true,
      'sec-images': true
    };
    const structDefaults: Record<string, boolean> = {};
    parsedConcepts.forEach((grp, gIdx) => {
      defaults[grp.id] = true;
      grp.structureCards.forEach((card, cIdx) => {
        // Expand first bone/structure card automatically so students immediately see the organized layout
        structDefaults[card.id] = gIdx === 0 && cIdx === 0;
      });
    });
    setExpandedSections(defaults);
    setExpandedStructures(structDefaults);
  }, [data?.topic.id, parsedConcepts]);

  const fetchDeepDive = async () => {
    if (!data) return;
    setDeepDiveLoading(true);
    try {
      if (isStaticOnlyHost()) {
        const local = buildLocalDeepDive(data.topic, data.subject);
        setDeepDiveData(local);
        return;
      }
      const res = await fetch(apiUrl(`/api/topics/${topicId}/deep-dive`));
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const json = await res.json();
        setDeepDiveData(json.deepDive);
        await cacheTopicMaterials({
          topicId,
          topicTitle: data.topic.title,
          subjectName: data.subject.name,
          topicData: data,
          anatomyVisualsData,
          deepDiveData: json.deepDive,
          mnemonicsData
        });
        setIsSavedOffline(true);
        setCachedTopicsList(getCachedTopicsIndex());
      } else {
        setDeepDiveData(buildLocalDeepDive(data.topic, data.subject));
      }
    } catch {
      const cached = await getCachedTopicMaterials(topicId);
      setDeepDiveData(cached?.deepDiveData || buildLocalDeepDive(data.topic, data.subject));
    } finally {
      setDeepDiveLoading(false);
    }
  };

  const fetchMnemonics = async () => {
    if (!data) return;
    setMnemonicsLoading(true);
    try {
      if (isStaticOnlyHost()) {
        setMnemonicsData(buildLocalMnemonics(data.topic, data.subject));
        return;
      }
      const res = await fetch(apiUrl(`/api/topics/${topicId}/mnemonics`));
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const json = await res.json();
        setMnemonicsData(json.mnemonics);
        await cacheTopicMaterials({
          topicId,
          topicTitle: data.topic.title,
          subjectName: data.subject.name,
          topicData: data,
          anatomyVisualsData,
          deepDiveData,
          mnemonicsData: json.mnemonics
        });
        setIsSavedOffline(true);
        setCachedTopicsList(getCachedTopicsIndex());
      } else {
        setMnemonicsData(buildLocalMnemonics(data.topic, data.subject));
      }
    } catch {
      const cached = await getCachedTopicMaterials(topicId);
      setMnemonicsData(cached?.mnemonicsData || buildLocalMnemonics(data.topic, data.subject));
    } finally {
      setMnemonicsLoading(false);
    }
  };

  const fetchAnatomyVisuals = async () => {
    if (!data) return;
    setAnatomyVisualsLoading(true);
    try {
      if (isStaticOnlyHost()) {
        setAnatomyVisualsData(buildLocalAnatomyVisuals(data.topic, data.subject, data.diagram));
        return;
      }
      const res = await fetch(apiUrl(`/api/topics/${topicId}/anatomy-visuals`));
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const json = await res.json();
        setAnatomyVisualsData(json.anatomyVisuals);
        await cacheTopicMaterials({
          topicId,
          topicTitle: data.topic.title,
          subjectName: data.subject.name,
          topicData: data,
          anatomyVisualsData: json.anatomyVisuals,
          deepDiveData,
          mnemonicsData
        });
        setIsSavedOffline(true);
        setCachedTopicsList(getCachedTopicsIndex());
      } else {
        setAnatomyVisualsData(buildLocalAnatomyVisuals(data.topic, data.subject, data.diagram));
      }
    } catch {
      const cached = await getCachedTopicMaterials(topicId);
      setAnatomyVisualsData(
        cached?.anatomyVisualsData || buildLocalAnatomyVisuals(data.topic, data.subject, data.diagram)
      );
    } finally {
      setAnatomyVisualsLoading(false);
    }
  };

  const handleCacheEverythingOffline = async () => {
    if (!data) return;
    setIsCachingAll(true);
    try {
      const visuals =
        anatomyVisualsData || buildLocalAnatomyVisuals(data.topic, data.subject, data.diagram);
      const deepDive = deepDiveData || buildLocalDeepDive(data.topic, data.subject);
      const mnemonics = mnemonicsData || buildLocalMnemonics(data.topic, data.subject);

      setAnatomyVisualsData(visuals);
      setDeepDiveData(deepDive);
      setMnemonicsData(mnemonics);

      await cacheTopicMaterials({
        topicId,
        topicTitle: data.topic.title,
        subjectName: data.subject.name,
        topicData: data,
        anatomyVisualsData: visuals,
        deepDiveData: deepDive,
        mnemonicsData: mnemonics
      });

      setIsSavedOffline(true);
      setCachedTopicsList(getCachedTopicsIndex());
      setStatusNotice('Chapter notes, diagrams, and mnemonics cached for offline reading.');
      setTimeout(() => setStatusNotice(null), 5000);
    } finally {
      setIsCachingAll(false);
    }
  };

  const handleToggleSpeech = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleStatusChange = async (newStatus: 'not_started' | 'in_progress' | 'completed') => {
    if (!data) return;
    setUpdatingStatus(true);
    try {
      // Optimistically update local + Firestore state immediately so GitHub Pages and offline work seamlessly
      const localRes = updateTopicProgressLocally(data.topic.id, newStatus);
      if (newStatus === 'completed' && localRes && localRes.xpAwarded > 0) {
        void triggerConfetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
        setStatusNotice('Chapter marked completed (+20 XP awarded).');
        setTimeout(() => setStatusNotice(null), 4000);
      }

      if (!isStaticOnlyHost() && user?.id) {
        try {
          const res = await fetch(apiUrl(`/api/topics/${data.topic.id}/progress`), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, status: newStatus })
          });
          if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
            const resData = await res.json();
            await refreshUser();
            if (newStatus === 'completed' && resData.newlyUnlockedBadges?.length > 0) {
              celebrateBadges(resData.newlyUnlockedBadges);
            }
          }
        } catch {
          // Non-blocking backend sync; local & Firestore progress already persisted
        }
      }
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-12 text-center border border-[#E2E8F0] dark:border-[#1E293B] space-y-3 max-w-xl mx-auto my-10">
        <div className="w-10 h-10 border-3 border-[#1D4ED8] dark:border-[#60A5FA] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Opening Digital Textbook Chapter...
        </p>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Formatting structured notes, anatomical plates, and clinical pearls.
        </p>
      </div>
    );
  }

  const { topic, subject, diagram, questionsCount } = data;
  const pedagogy = getSubjectPedagogyLabels(subject.id);
  const navContext = getTopicNavigationContext(subject, topic, INITIAL_SUBJECTS);
  const isCompleted = user?.completedTopicIds.includes(topic.id);
  const isInProgress = user?.inProgressTopicIds.includes(topic.id);
  const chapterBookmarked = isTopicBookmarked(topic.id);

  const fastGrabBullets =
    topic.fastGrabPoints && topic.fastGrabPoints.length > 0
      ? topic.fastGrabPoints
      : [
          `${topic.title} is a core chapter in ${subject.name}.`,
          ...topic.learningObjectives.slice(0, 3)
        ];

  const speechContent = `${topic.title}. ${topic.summary}. High yield points: ${fastGrabBullets.join('. ')}`;

  const navigateChapter = (targetTopicId: string) => {
    if (onSelectTopic) {
      onSelectTopic(targetTopicId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = `#topic-${targetTopicId}`;
    }
  };

  // Build dynamic Table of Contents for this chapter
  const tocItems: TocItem[] = [];
  if (topic.learningObjectives.length > 0) {
    tocItems.push({ id: 'sec-objectives', label: 'Learning Objectives' });
  }
  if (fastGrabBullets.length > 0) {
    tocItems.push({ id: 'sec-anchors', label: pedagogy.anchorsHeading });
  }
  parsedConcepts.forEach(grp => {
    tocItems.push({
      id: grp.id,
      label: grp.title,
      domain: grp.domainLabel,
      children: grp.structureCards.map(c => ({ id: c.id, label: c.name }))
    });
  });
  if (diagram || (topic.figures && topic.figures.length > 0)) {
    tocItems.push({ id: 'sec-diagrams', label: 'Diagrams & Textbook Plates' });
  }
  if (topic.pathophysiologyFlowchart) {
    tocItems.push({ id: 'sec-flowchart', label: topic.pathophysiologyFlowchart.title });
  }
  if (topic.comparisonTable) {
    tocItems.push({ id: 'sec-table', label: topic.comparisonTable.title });
  }
  if (topic.clinicalCorrelations && topic.clinicalCorrelations.length > 0) {
    tocItems.push({ id: 'sec-clinical', label: pedagogy.clinicalHeading });
  }
  if (topic.clinicalVignette) {
    tocItems.push({ id: 'sec-vignette', label: 'Clinical Case Study' });
  }
  if (topic.examinerTraps && topic.examinerTraps.length > 0) {
    tocItems.push({ id: 'sec-traps', label: 'Examiner Traps & Pitfalls' });
  }
  if (topic.mnemonics && topic.mnemonics.length > 0) {
    tocItems.push({ id: 'sec-mnemonics', label: 'Memory Aids & Mnemonics' });
  }

  const jumpToSection = (targetId: string, parentSectionId?: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [targetId]: true,
      ...(parentSectionId ? { [parentSectionId]: true } : {})
    }));
    if (parentSectionId) {
      setExpandedStructures(prev => ({ ...prev, [targetId]: true }));
    }
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const expandAll = () => {
    const nextSec: Record<string, boolean> = {};
    tocItems.forEach(t => {
      nextSec[t.id] = true;
    });
    const nextStruct: Record<string, boolean> = {};
    parsedConcepts.forEach(grp =>
      grp.structureCards.forEach(c => {
        nextStruct[c.id] = true;
      })
    );
    setExpandedSections(nextSec);
    setExpandedStructures(nextStruct);
  };

  const collapseAll = () => {
    const nextSec: Record<string, boolean> = {};
    tocItems.forEach(t => {
      nextSec[t.id] = false;
    });
    const nextStruct: Record<string, boolean> = {};
    parsedConcepts.forEach(grp =>
      grp.structureCards.forEach(c => {
        nextStruct[c.id] = false;
      })
    );
    setExpandedSections(nextSec);
    setExpandedStructures(nextStruct);
  };

  const bookmarkedSectionIdsForTopic = [
    ...bookmarkedSections.filter(s => s.topicId === topic.id).map(s => s.sectionId)
  ];

  return (
    <div className="space-y-5 pb-24 animate-fadeIn w-full max-w-6xl min-w-0 mx-auto overflow-x-clip">
      {/* Compact Top Utility Row (Mobile-Friendly, Max 3 Controls) */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] dark:border-[#1E293B] relative">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="truncate max-w-[170px] sm:max-w-none">{subject.name} Syllabus</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {/* Chapter Bookmark Toggle */}
          <button
            type="button"
            onClick={() => toggleTopicBookmark(topic.id)}
            aria-label={chapterBookmarked ? 'Remove chapter bookmark' : 'Bookmark chapter'}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              chapterBookmarked
                ? 'bg-[#EFF6FF] dark:bg-[#1E293B] border-[#1D4ED8]/40 text-[#1D4ED8] dark:text-[#60A5FA]'
                : 'bg-white dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#1E293B] text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${chapterBookmarked ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{chapterBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          {/* Mark Completed Primary Toggle */}
          <button
            type="button"
            disabled={updatingStatus}
            onClick={() => handleStatusChange(isCompleted ? 'in_progress' : 'completed')}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0F172A] dark:bg-[#1D4ED8] text-white hover:bg-[#1E293B]'
            }`}
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
          </button>

          {/* Reader Tools Dropdown Trigger */}
          <button
            type="button"
            onClick={() => setToolsDrawerOpen(v => !v)}
            aria-expanded={toolsDrawerOpen}
            className="min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span className="hidden sm:inline">Study Tools</span>
          </button>
        </div>

        {/* Collapsible Study Tools Panel */}
        {toolsDrawerOpen && (
          <div className="absolute right-0 top-14 z-30 w-72 rounded-2xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] shadow-xl p-3 space-y-1.5">
            <div className="flex items-center justify-between px-2 pb-1.5 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Reader &amp; Study Tools
              </span>
              <button
                type="button"
                onClick={() => setToolsDrawerOpen(false)}
                className="p-1 text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsHighlightMode(v => !v);
                setToolsDrawerOpen(false);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Highlighter className="w-4 h-4 text-amber-500" />
                Highlighter Mode
              </span>
              <span className="text-[11px] text-[#1D4ED8] dark:text-[#60A5FA]">
                {isHighlightMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleToggleSpeech(speechContent);
                setToolsDrawerOpen(false);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isSpeaking ? (
                  <VolumeX className="w-4 h-4 text-rose-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                )}
                {isSpeaking ? 'Stop Audio Playback' : 'Listen to Chapter Summary'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleStatusChange('in_progress');
                setToolsDrawerOpen(false);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Mark In Progress
              </span>
              {isInProgress && <span className="text-[11px] text-amber-600">Active</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                void handleCacheEverythingOffline();
                setToolsDrawerOpen(false);
              }}
              disabled={isCachingAll}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-600" />
                {isSavedOffline ? 'Re-sync Offline Cache' : 'Save Chapter Offline'}
              </span>
              {isSavedOffline && <span className="text-[11px] text-emerald-600">Saved</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                setCachedTopicsList(getCachedTopicsIndex());
                setShowOfflineLibraryModal(true);
                setToolsDrawerOpen(false);
              }}
              className="w-full min-h-[42px] px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#64748B]" />
                Offline Library ({cachedTopicsList.length})
              </span>
            </button>

            <div className="pt-1.5 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-1">
              <button
                type="button"
                onClick={() => {
                  setIsAddImageOpen(true);
                  setToolsDrawerOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold text-left flex items-center gap-2 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#1D4ED8]" />
                Add Clinical Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPdfModalOpen(true);
                  setToolsDrawerOpen(false);
                }}
                className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold text-left flex items-center gap-2 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#1D4ED8]" />
                PDF Study Hub
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Notice Toast */}
      {statusNotice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Offline Status Alert */}
      {typeof navigator !== 'undefined' && !navigator.onLine && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-semibold flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Offline Study Mode: Viewing locally cached digital textbook materials.</span>
        </div>
      )}

      {/* Clean Textbook Chapter Masthead */}
      <header className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-7 border border-[#E2E8F0] dark:border-[#1E293B] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
              {pedagogy.disciplineTag}
            </span>
            <span>·</span>
            <span>Chapter {topic.order}</span>
            <span>·</span>
            <span className="tabular-nums">{topic.estimatedMinutes} min read</span>
            <span>·</span>
            <span className="capitalize">{topic.difficulty} yield</span>
          </div>
          <div className="font-mono text-xs font-bold text-[#0F172A] dark:text-[#CBD5E1] tabular-nums">
            {questionsCount} Question Bank Items
          </div>
        </div>

        <div className="space-y-2.5 max-w-[72ch]">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight leading-tight">
            {topic.title}
          </h1>
          <p className="text-[15px] sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-[1.7]">
            {topic.summary}
          </p>
        </div>

        {/* Action Strip: Quiz, Past Exams, 25m Focus, AI Professor */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onTakeQuiz(subject.id, topic.id)}
            className="min-h-[44px] px-5 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs sm:text-sm rounded-xl inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Test Your Knowledge ({questionsCount}) →</span>
          </button>

          {onOpenPastQuestions && (
            <button
              type="button"
              onClick={onOpenPastQuestions}
              className="min-h-[44px] px-4 py-2 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] text-[#0F172A] dark:text-[#F8FAFC] font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>University Past Questions</span>
            </button>
          )}

          {/* Compact Inline 25-Min Focus Control */}
          <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] px-2.5 min-h-[44px] gap-2">
            <span className="font-mono text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
              {String(Math.floor(pomodoro.timeLeft / 60)).padStart(2, '0')}:
              {String(pomodoro.timeLeft % 60).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={pomodoro.isRunning ? pomodoro.pauseTimer : pomodoro.startTimer}
              className="min-h-[32px] px-2.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              {pomodoro.isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
              <span>{pomodoro.isRunning ? 'Pause' : '25m Focus'}</span>
            </button>
            {onOpenFocusMode && (
              <button
                type="button"
                onClick={onOpenFocusMode}
                className="text-[11px] font-bold text-[#64748B] hover:text-[#1D4ED8] cursor-pointer px-1"
                title="Open 25-Minute Focus Sanctuary"
              >
                Full
              </button>
            )}
          </div>

          {onOpenAi && (
            <button
              type="button"
              onClick={() => onOpenAi(undefined, topic.title)}
              className="min-h-[44px] px-4 py-2 bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Brain className="w-4 h-4 shrink-0" />
              <span>Ask AI Tutor</span>
            </button>
          )}
        </div>

        {/* Clean Reader Mode Tabs */}
        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'notes', label: 'Textbook Notes', icon: BookOpen },
              { id: 'recall', label: 'Summary & Mnemonics', icon: Zap },
              { id: 'visuals', label: 'Visuals & 3D Atlas', icon: Layers },
              { id: 'deep-dive', label: 'Deep Monograph', icon: Sparkles }
            ] as const
          ).map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'visuals' && !anatomyVisualsData && !anatomyVisualsLoading) {
                    void fetchAnatomyVisuals();
                  }
                  if (tab.id === 'recall' && !mnemonicsData && !mnemonicsLoading) {
                    void fetchMnemonics();
                  }
                  if (tab.id === 'deep-dive' && !deepDiveData && !deepDiveLoading) {
                    void fetchDeepDive();
                  }
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors border ${
                  active
                    ? 'bg-[#0F172A] dark:bg-[#1D4ED8] text-white border-[#0F172A] dark:border-[#1D4ED8]'
                    : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ============================================================== */}
      {/* TAB 1: STRUCTURED TEXTBOOK NOTES (DEFAULT VIEW)                */}
      {/* ============================================================== */}
      {activeTab === 'notes' && (
        <div className="flex flex-col xl:flex-row gap-6 items-start">
          {/* TOC Drawer (Mobile) / Sticky Rail (Desktop) */}
          <TopicTableOfContents
            items={tocItems}
            onJumpTo={jumpToSection}
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
            bookmarkedIds={bookmarkedSectionIdsForTopic}
          />

          {/* Main Reading Canvas */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* Subject Study Orientation Line */}
            <div className="px-4 py-2.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#DBEAFE] dark:border-[#334155] text-xs font-medium text-[#1E3A8A] dark:text-[#DBEAFE] flex items-center justify-between gap-2 flex-wrap">
              <span>{pedagogy.sectionOrderNote}</span>
              {topic.pdfSource && (
                <span className="font-mono text-[11px] font-bold flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  {topic.pdfSource.fileName}
                </span>
              )}
            </div>

            {/* Learning Objectives Section */}
            {topic.learningObjectives.length > 0 && (
              <ExpandableNoteSection
                id="sec-objectives"
                sectionNumber="0"
                domainLabel="Competencies"
                title="Learning Objectives"
                subtitle={`${topic.learningObjectives.length} core outcomes for this chapter`}
                isExpanded={!!expandedSections['sec-objectives']}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-objectives': !p['sec-objectives'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-objectives')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-objectives', 'Learning Objectives')
                }
              >
                <ol className="space-y-2.5 max-w-[68ch]">
                  {topic.learningObjectives.map((obj, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[15px] leading-[1.68] text-[#334155] dark:text-[#CBD5E1]"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ol>
              </ExpandableNoteSection>
            )}

            {/* High-Yield Anchors Section (Functions / Pathways / Anatomical Relations) */}
            {fastGrabBullets.length > 0 && (
              <ExpandableNoteSection
                id="sec-anchors"
                icon={<Zap className="w-4 h-4" />}
                domainLabel={pedagogy.disciplineTag}
                title={pedagogy.anchorsHeading}
                subtitle={pedagogy.anchorsSubheading}
                isExpanded={expandedSections['sec-anchors'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-anchors': !p['sec-anchors'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-anchors')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-anchors', pedagogy.anchorsHeading)
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {fastGrabBullets.map((bullet, idx) => {
                    const colonIdx = bullet.indexOf(':');
                    const hasLead = colonIdx > 1 && colonIdx < 48;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] text-[14.5px] leading-[1.65] ${
                          isHighlightMode
                            ? 'bg-amber-100/80 dark:bg-amber-900/30 text-[#0F172A] dark:text-[#FEF3C7]'
                            : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-md bg-[#1D4ED8] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div>
                            {hasLead ? (
                              <>
                                <strong className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                  {bullet.slice(0, colonIdx)}:
                                </strong>
                                <span>{bullet.slice(colonIdx + 1)}</span>
                              </>
                            ) : (
                              <span>{bullet}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Structured Chapter Concepts (Individual Bone Cards, Myology Groups, & Scannable Prose) */}
            {parsedConcepts.map((group, gIdx) => (
              <ExpandableNoteSection
                key={group.id}
                id={group.id}
                sectionNumber={gIdx + 1}
                domainLabel={group.domainLabel}
                title={group.title}
                subtitle={
                  group.structureCards.length > 0
                    ? `${group.structureCards.length} individual structure cards — tap any structure to inspect details`
                    : undefined
                }
                isExpanded={expandedSections[group.id] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, [group.id]: !p[group.id] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, group.id)}
                onToggleBookmark={() => toggleSectionBookmark(topic.id, group.id, group.title)}
              >
                {group.structureCards.length > 0 ? (
                  <div className="space-y-3">
                    {/* Quick Expand/Collapse inside Multi-Structure Section */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        Showing {group.structureCards.length} distinct structures
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next: Record<string, boolean> = {};
                            group.structureCards.forEach(c => {
                              next[c.id] = true;
                            });
                            setExpandedStructures(prev => ({ ...prev, ...next }));
                          }}
                          className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                        >
                          Open All Structures
                        </button>
                        <span className="text-[#CBD5E1]">·</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next: Record<string, boolean> = {};
                            group.structureCards.forEach(c => {
                              next[c.id] = false;
                            });
                            setExpandedStructures(prev => ({ ...prev, ...next }));
                          }}
                          className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] hover:underline cursor-pointer"
                        >
                          Close All
                        </button>
                      </div>
                    </div>

                    {group.structureCards.map((card, cIdx) => (
                      <AnatomyStructureCard
                        key={card.id}
                        card={card}
                        index={cIdx}
                        allCards={group.structureCards}
                        isExpanded={!!expandedStructures[card.id]}
                        onToggleExpand={() =>
                          setExpandedStructures(p => ({ ...p, [card.id]: !p[card.id] }))
                        }
                        onJumpToStructure={targetCardId => {
                          setExpandedStructures(p => ({ ...p, [targetCardId]: true }));
                          setTimeout(() => {
                            const el = document.getElementById(targetCardId);
                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 60);
                        }}
                        isBookmarked={isSectionBookmarked(topic.id, card.id)}
                        onToggleBookmark={() =>
                          toggleSectionBookmark(topic.id, card.id, card.name)
                        }
                        highlightMode={isHighlightMode}
                      />
                    ))}
                  </div>
                ) : (
                  <FormattedNoteBlocks
                    blocks={group.formattedBlocks}
                    highlightMode={isHighlightMode}
                  />
                )}

                {group.clinicalPearl && (
                  <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-1" />
                    <div className="space-y-1 text-[14.5px] leading-[1.65] text-amber-950 dark:text-amber-100">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        Clinical &amp; Exam Pearl
                      </div>
                      <p className="m-0">{group.clinicalPearl}</p>
                    </div>
                  </div>
                )}
              </ExpandableNoteSection>
            ))}

            {/* Pathophysiology / Metabolic Pathway / Mechanisms Cascade */}
            {topic.pathophysiologyFlowchart && (
              <ExpandableNoteSection
                id="sec-flowchart"
                icon={<GitBranch className="w-4 h-4" />}
                domainLabel={pedagogy.flowchartBadge}
                title={topic.pathophysiologyFlowchart.title}
                subtitle={`${topic.pathophysiologyFlowchart.steps.length}-stage sequence`}
                isExpanded={expandedSections['sec-flowchart'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-flowchart': !p['sec-flowchart'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-flowchart')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(
                    topic.id,
                    'sec-flowchart',
                    topic.pathophysiologyFlowchart!.title
                  )
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {topic.pathophysiologyFlowchart.steps.map(st => (
                    <div
                      key={st.stepNumber}
                      className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                            STAGE {st.stepNumber}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {st.trigger}
                        </h4>
                        <p className="text-[14px] leading-[1.6] text-[#475569] dark:text-[#CBD5E1]">
                          {st.mechanism}
                        </p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1E293B] text-xs font-semibold text-[#1E3A8A] dark:text-[#DBEAFE]">
                        <span className="uppercase text-[10px] font-extrabold block mb-0.5 text-[#1D4ED8] dark:text-[#60A5FA]">
                          Key Sign / Effect
                        </span>
                        {st.clinicalSign}
                      </div>
                    </div>
                  ))}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Interactive Diagrams & Numbered Textbook Figures */}
            {(diagram || (topic.figures && topic.figures.length > 0)) && (
              <ExpandableNoteSection
                id="sec-diagrams"
                icon={<ImageIcon className="w-4 h-4" />}
                domainLabel="Visual Plates"
                title="Diagrams & Anatomical Plates"
                subtitle="Interactive hotspot model & labelled illustrations"
                isExpanded={expandedSections['sec-diagrams'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-diagrams': !p['sec-diagrams'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-diagrams')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-diagrams', 'Diagrams & Plates')
                }
              >
                {diagram && <MedicalDiagramViewer diagram={diagram} />}

                {topic.figures && topic.figures.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {topic.figures.map(fig => (
                      <div
                        key={fig.id}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] p-4 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                            <span>{fig.figureNumber}</span>
                            <span>{fig.subtitle || 'Textbook Plate'}</span>
                          </div>
                          <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            {fig.title}
                          </h4>
                          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                            {fig.caption}
                          </p>
                          {fig.highYieldCallouts.length > 0 && (
                            <ul className="space-y-1 pt-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                              {fig.highYieldCallouts.map((co, ci) => (
                                <li key={ci}>• {co}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (fig.diagramType) {
                              const matched = MEDICAL_DIAGRAMS.find(d => d.type === fig.diagramType);
                              if (matched) setSelectedDiagramId(matched.id);
                            }
                            setActiveTab('visuals');
                            if (!anatomyVisualsData && !anatomyVisualsLoading) {
                              void fetchAnatomyVisuals();
                            }
                          }}
                          className="min-h-[40px] w-full rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#1D4ED8] text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Inspect Full Plate in Visuals Atlas</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </ExpandableNoteSection>
            )}

            {/* Differential / Summary Comparison Table */}
            {topic.comparisonTable && (
              <ExpandableNoteSection
                id="sec-table"
                icon={<TableIcon className="w-4 h-4" />}
                domainLabel="Summary Matrix"
                title={topic.comparisonTable.title}
                isExpanded={expandedSections['sec-table'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-table': !p['sec-table'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-table')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-table', topic.comparisonTable!.title)
                }
              >
                <div className="w-full max-w-full overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#1E293B]">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead className="bg-[#0F172A] text-white text-[11px] font-bold uppercase tracking-wider">
                      <tr>
                        {topic.comparisonTable.headers.map((h, i) => (
                          <th key={i} className="py-3 px-4">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                      {topic.comparisonTable.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx % 2 === 0
                              ? 'bg-white dark:bg-[#0F172A]'
                              : 'bg-[#F8FAFC] dark:bg-[#0B1120]'
                          }
                        >
                          <td className="py-3 px-4 font-bold text-[#0F172A] dark:text-[#F8FAFC] align-top">
                            {row.entity}
                          </td>
                          {row.columns.map((col, cIdx) => (
                            <td
                              key={cIdx}
                              className="py-3 px-4 text-[#334155] dark:text-[#CBD5E1] leading-relaxed align-top"
                            >
                              {col}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ExpandableNoteSection>
            )}

            {/* Clinical Correlations */}
            {topic.clinicalCorrelations && topic.clinicalCorrelations.length > 0 && (
              <ExpandableNoteSection
                id="sec-clinical"
                icon={<Stethoscope className="w-4 h-4" />}
                domainLabel="Clinical Relevance"
                title={pedagogy.clinicalHeading}
                accent="clinical"
                isExpanded={expandedSections['sec-clinical'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-clinical': !p['sec-clinical'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-clinical')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-clinical', pedagogy.clinicalHeading)
                }
              >
                <div className="space-y-2.5 max-w-[68ch]">
                  {topic.clinicalCorrelations.map((corr, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-[15px] leading-[1.68] text-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      {corr}
                    </div>
                  ))}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Clinical Vignette Active Recall Card */}
            {topic.clinicalVignette && (
              <ExpandableNoteSection
                id="sec-vignette"
                icon={<Stethoscope className="w-4 h-4" />}
                domainLabel="Case Study"
                title={topic.clinicalVignette.chiefComplaint}
                subtitle={topic.clinicalVignette.patientAgeGender}
                isExpanded={expandedSections['sec-vignette'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-vignette': !p['sec-vignette'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-vignette')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-vignette', 'Clinical Case Study')
                }
              >
                <div className="space-y-4 max-w-[68ch]">
                  <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Presentation &amp; Exam · {topic.clinicalVignette.patientAgeGender}
                    </div>
                    <p className="text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1]">
                      {topic.clinicalVignette.historyAndExam}
                    </p>
                    <p className="text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] pt-1">
                      Findings: {topic.clinicalVignette.findings}
                    </p>
                  </div>

                  {!revealedVignette ? (
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedVignette(true);
                        void triggerConfetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
                      }}
                      className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Reveal Diagnosis &amp; Board Takeaway</span>
                    </button>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] border border-[#1D4ED8]/30 space-y-2">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                        <span>BOARD TAKEAWAY</span>
                        <button
                          type="button"
                          onClick={() => setRevealedVignette(false)}
                          className="underline cursor-pointer"
                        >
                          Hide
                        </button>
                      </div>
                      <p className="text-[15px] leading-[1.68] text-[#0F172A] dark:text-[#F8FAFC]">
                        {topic.clinicalVignette.boardTakeaway}
                      </p>
                    </div>
                  )}

                  {onOpenAi && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAi(
                          `Guide me step-by-step through working up this clinical vignette using Socratic questions (do NOT spoil the final diagnosis immediately): "${topic.clinicalVignette!.patientAgeGender} presenting with ${topic.clinicalVignette!.chiefComplaint}. History & Exam: ${topic.clinicalVignette!.historyAndExam} Findings: ${topic.clinicalVignette!.findings}"`,
                          topic.title
                        )
                      }
                      className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] hover:border-[#1D4ED8] text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Brain className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>Discuss Case with Socratic AI Tutor →</span>
                    </button>
                  )}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Board Examiner Traps */}
            {topic.examinerTraps && topic.examinerTraps.length > 0 && (
              <ExpandableNoteSection
                id="sec-traps"
                icon={<AlertTriangle className="w-4 h-4" />}
                domainLabel="Exam Strategy"
                title="Examiner Traps & Classic Pitfalls"
                accent="rose"
                isExpanded={expandedSections['sec-traps'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-traps': !p['sec-traps'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-traps')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-traps', 'Examiner Traps')
                }
              >
                <div className="space-y-2.5 max-w-[68ch]">
                  {topic.examinerTraps.map((trap, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-[15px] leading-[1.68] text-[#0F172A] dark:text-[#F8FAFC] flex items-start gap-3"
                    >
                      <span className="w-6 h-6 rounded-lg bg-rose-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        !
                      </span>
                      <span>{trap}</span>
                    </div>
                  ))}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Mnemonics & Memory Hooks */}
            {topic.mnemonics && topic.mnemonics.length > 0 && (
              <ExpandableNoteSection
                id="sec-mnemonics"
                icon={<Brain className="w-4 h-4" />}
                domainLabel="Memory Aids"
                title="High-Yield Mnemonics"
                accent="amber"
                isExpanded={expandedSections['sec-mnemonics'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-mnemonics': !p['sec-mnemonics'] }))
                }
                isBookmarked={isSectionBookmarked(topic.id, 'sec-mnemonics')}
                onToggleBookmark={() =>
                  toggleSectionBookmark(topic.id, 'sec-mnemonics', 'High-Yield Mnemonics')
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {topic.mnemonics.map((mn, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] space-y-1.5"
                    >
                      <div className="font-mono text-xs font-black text-amber-700 dark:text-amber-400">
                        “{mn.code}”
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {mn.expansion}
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                        {mn.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </ExpandableNoteSection>
            )}

            {/* Uploaded Clinical Images Gallery (if any) */}
            {topic.images && topic.images.length > 0 && (
              <ExpandableNoteSection
                id="sec-images"
                icon={<ImageIcon className="w-4 h-4" />}
                domainLabel="Student Atlas"
                title={`Uploaded Clinical Figures (${topic.images.length})`}
                isExpanded={expandedSections['sec-images'] !== false}
                onToggleExpand={() =>
                  setExpandedSections(p => ({ ...p, 'sec-images': !p['sec-images'] }))
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {topic.images.map((img: TopicImage) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() =>
                        setViewingImage({
                          url: img.url,
                          title: img.title,
                          caption: img.caption,
                          category: img.type
                        })
                      }
                      className="text-left rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] cursor-pointer hover:border-[#1D4ED8]"
                    >
                      <img src={img.url} alt={img.title} className="w-full h-36 object-cover" />
                      <div className="p-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {img.title}
                      </div>
                    </button>
                  ))}
                </div>
              </ExpandableNoteSection>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: SUMMARY & MNEMONICS                                     */}
      {/* ============================================================== */}
      {activeTab === 'recall' && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                  60-Second Rapid Review
                </span>
                <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Memory Anchors &amp; Exam Triggers
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleToggleSpeech(fastGrabBullets.join('. '))}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Stop Audio' : 'Listen Summary'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {fastGrabBullets.map((b, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[14.5px] leading-[1.65] text-[#334155] dark:text-[#CBD5E1]"
                >
                  <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA] mr-2">
                    #{i + 1}
                  </span>
                  {b}
                </div>
              ))}
            </div>
          </div>

          {mnemonicsLoading ? (
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-10 text-center border border-[#E2E8F0] dark:border-[#1E293B]">
              <div className="w-8 h-8 border-3 border-[#1D4ED8] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#64748B]">Loading memory aids...</p>
            </div>
          ) : (
            mnemonicsData && (
              <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
                <div className="p-4 rounded-xl bg-[#0F172A] text-white space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#93C5FD]">
                    Core Memory Device
                  </span>
                  <div className="font-mono text-base sm:text-lg font-black">
                    {mnemonicsData.catchyMnemonic}
                  </div>
                </div>

                {mnemonicsData.breakdown?.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mnemonicsData.breakdown.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] flex items-start gap-3"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white font-mono text-xs font-black flex items-center justify-center shrink-0">
                          {item.mnemonicLetter}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {item.term}
                          </div>
                          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                            {item.explanation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {mnemonicsData.clinicalPearl && (
                  <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                    <strong className="block text-xs uppercase text-amber-800 dark:text-amber-300 mb-1">
                      Exam Takeaway
                    </strong>
                    {mnemonicsData.clinicalPearl}
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: VISUALS & 3D ATLAS                                      */}
      {/* ============================================================== */}
      {activeTab === 'visuals' && (() => {
        const currentDiagram =
          MEDICAL_DIAGRAMS.find(d => d.id === selectedDiagramId) ||
          data.diagram ||
          MEDICAL_DIAGRAMS[0];
        const filteredDiagrams = MEDICAL_DIAGRAMS.filter(d => {
          if (atlasCategoryFilter === 'all') return true;
          return d.category.toLowerCase().includes(atlasCategoryFilter);
        }).filter(d => {
          if (!atlasSearchTerm.trim()) return true;
          const q = atlasSearchTerm.toLowerCase();
          return d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
        });

        const tLower = topic.title.toLowerCase();
        const default3DSystem =
          tLower.includes('plexus') || tLower.includes('nerve') || tLower.includes('neuro')
            ? 'nervous'
            : tLower.includes('clavicle') ||
              tLower.includes('bone') ||
              tLower.includes('femur') ||
              tLower.includes('osteolog')
            ? 'skeletal'
            : 'muscular';

        return (
          <div className="space-y-6 animate-fadeIn">
            <Suspense
              fallback={
                <div className="min-h-[320px] rounded-2xl bg-[#0F172A] flex items-center justify-center text-white text-xs font-semibold">
                  Loading 3D Anatomy Atlas...
                </div>
              }
            >
              <ThreeDAnatomyAtlas initialSystem={default3DSystem} onOpenAi={onOpenAi} compact />
            </Suspense>

            {anatomyVisualsData && (
              <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-5">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                    Osteology &amp; OINA Dossier
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {anatomyVisualsData.structureName}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1] max-w-[68ch]">
                    {anatomyVisualsData.anatomicalOverview}
                  </p>
                </div>

                {anatomyVisualsData.svgDiagram && (
                  <div
                    className="w-full rounded-xl overflow-hidden bg-[#0B1120] p-2"
                    dangerouslySetInnerHTML={{ __html: anatomyVisualsData.svgDiagram }}
                  />
                )}

                {anatomyVisualsData.oina && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <strong className="text-xs uppercase text-[#1D4ED8] dark:text-[#60A5FA] block mb-1">
                        Origin
                      </strong>
                      <span className="text-[#334155] dark:text-[#CBD5E1]">
                        {anatomyVisualsData.oina.origin}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <strong className="text-xs uppercase text-emerald-700 dark:text-emerald-400 block mb-1">
                        Insertion
                      </strong>
                      <span className="text-[#334155] dark:text-[#CBD5E1]">
                        {anatomyVisualsData.oina.insertion}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <strong className="text-xs uppercase text-amber-700 dark:text-amber-400 block mb-1">
                        Innervation
                      </strong>
                      <span className="text-[#334155] dark:text-[#CBD5E1]">
                        {anatomyVisualsData.oina.nerve}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
                      <strong className="text-xs uppercase text-rose-700 dark:text-rose-400 block mb-1">
                        Action
                      </strong>
                      <span className="text-[#334155] dark:text-[#CBD5E1]">
                        {anatomyVisualsData.oina.action}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Plate Catalog Switcher */}
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
                  Interactive Plate Catalog ({filteredDiagrams.length})
                </h3>
                <input
                  type="text"
                  value={atlasSearchTerm}
                  onChange={e => setAtlasSearchTerm(e.target.value)}
                  placeholder="Search plates..."
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs text-[#0F172A] dark:text-[#F8FAFC] w-full sm:w-56"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['all', 'anatomy', 'physiology', 'biochemistry', 'pharmacology', 'microbiology'].map(
                  cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAtlasCategoryFilter(cat)}
                      className={`min-h-[36px] px-3 rounded-xl text-xs font-bold capitalize shrink-0 cursor-pointer ${
                        atlasCategoryFilter === cat
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1E293B]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-44 overflow-y-auto">
                {filteredDiagrams.map(diag => (
                  <button
                    key={diag.id}
                    type="button"
                    onClick={() => setSelectedDiagramId(diag.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition-colors ${
                      diag.id === currentDiagram.id
                        ? 'bg-[#EFF6FF] dark:bg-[#1E293B] border-[#1D4ED8] text-[#1D4ED8] dark:text-[#93C5FD]'
                        : 'bg-[#F8FAFC] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <div className="line-clamp-2">{diag.title}</div>
                  </button>
                ))}
              </div>

              <MedicalDiagramViewer diagram={currentDiagram} />
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* TAB 4: DEEP MONOGRAPH                                          */}
      {/* ============================================================== */}
      {activeTab === 'deep-dive' && (
        <div className="space-y-5 animate-fadeIn">
          {deepDiveLoading ? (
            <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-10 text-center border border-[#E2E8F0] dark:border-[#1E293B]">
              <div className="w-8 h-8 border-3 border-[#1D4ED8] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#64748B]">Compiling professor monograph...</p>
            </div>
          ) : (
            deepDiveData && (
              <div className="space-y-5">
                <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-7 border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                    Professor Monograph
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F8FAFC]">
                    {deepDiveData.title}
                  </h2>
                  <p className="text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1] max-w-[68ch]">
                    {deepDiveData.comprehensiveOverview}
                  </p>
                </div>

                {deepDiveData.subsections?.map((sec: any, idx: number) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#1E293B] space-y-3"
                  >
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      {idx + 1}. {sec.subtitle}
                    </h3>
                    <p className="text-[15px] leading-[1.7] text-[#334155] dark:text-[#CBD5E1] whitespace-pre-line max-w-[68ch]">
                      {sec.content}
                    </p>
                    {sec.clinicalCorrelation && (
                      <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                        <strong className="font-bold block mb-0.5">Clinical Correlation:</strong>
                        {sec.clinicalCorrelation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* CHAPTER FOOTER: TEST KNOWLEDGE + ADJACENT & RELATED TOPICS     */}
      {/* ============================================================== */}
      <section className="bg-[#0F172A] text-white rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
              Check Your Understanding
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight">
              Test your mastery of {topic.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Launch board-style MCQs, short-answer drills, or mark this chapter complete to earn XP.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onTakeQuiz(subject.id, topic.id)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Test Your Knowledge ({questionsCount} Qs) →</span>
            </button>
            {!isCompleted && (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('completed')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Mark as Completed (+20 XP)</span>
              </button>
            )}
          </div>
        </div>

        {/* Previous / Next Chapter + Related Topics */}
        {(navContext.previousTopic || navContext.nextTopic || navContext.relatedTopics.length > 0) && (
          <div className="pt-5 border-t border-slate-800 space-y-4">
            {(navContext.previousTopic || navContext.nextTopic) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {navContext.previousTopic ? (
                  <button
                    type="button"
                    onClick={() => navigateChapter(navContext.previousTopic!.id)}
                    className="p-3.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-left flex items-center gap-3 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#93C5FD] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Previous Chapter
                      </div>
                      <div className="text-xs font-bold text-white truncate">
                        {navContext.previousTopic.title}
                      </div>
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {navContext.nextTopic && (
                  <button
                    type="button"
                    onClick={() => navigateChapter(navContext.nextTopic!.id)}
                    className="p-3.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-right flex items-center justify-end gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Next Chapter
                      </div>
                      <div className="text-xs font-bold text-white truncate">
                        {navContext.nextTopic.title}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#93C5FD] shrink-0" />
                  </button>
                )}
              </div>
            )}

            {navContext.relatedTopics.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Related Topics &amp; Connected Systems
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {navContext.relatedTopics.map(rel => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => navigateChapter(rel.id)}
                      className="p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/70 text-left space-y-1 cursor-pointer transition-colors"
                    >
                      <div className="text-[10px] font-bold text-[#93C5FD]">{rel.relationReason}</div>
                      <div className="text-xs font-bold text-white line-clamp-2">{rel.title}</div>
                      <div className="text-[10px] text-slate-400">{rel.subjectName}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Modals */}
      <Suspense fallback={null}>
        {isAddImageOpen && (
          <AddImageModal
            isOpen={isAddImageOpen}
            onClose={() => setIsAddImageOpen(false)}
            topicId={topic.id}
            topicTitle={topic.title}
            onImageAdded={newImg => {
              setData(prev => {
                if (!prev) return prev;
                return {
                  ...prev,
                  topic: {
                    ...prev.topic,
                    images: [...(prev.topic.images || []), newImg]
                  }
                };
              });
            }}
          />
        )}

        {viewingImage && (
          <MedicalImageViewerModal
            isOpen={!!viewingImage}
            onClose={() => setViewingImage(null)}
            imageUrl={viewingImage.url}
            title={viewingImage.title}
            caption={viewingImage.caption}
            category={viewingImage.category}
          />
        )}

        {isPdfModalOpen && (
          <PdfStudyCenterModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            onOpenGeneratedTopic={newTopicId => {
              setIsPdfModalOpen(false);
              if (newTopicId && onSelectTopic) {
                onSelectTopic(newTopicId);
              }
            }}
            onLaunchQuizOnPdf={(sId, tId) => {
              onTakeQuiz(sId, tId);
            }}
          />
        )}
      </Suspense>

      {/* Offline Study Library Modal */}
      {showOfflineLibraryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setShowOfflineLibraryModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] shadow-2xl p-5 sm:p-6 max-h-[85vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Offline Study Library
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {cachedTopicsList.length} chapter{cachedTopicsList.length === 1 ? '' : 's'} cached locally
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOfflineLibraryModal(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-2.5">
              {cachedTopicsList.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No offline chapters saved yet. Open Study Tools → Save Chapter Offline.
                </div>
              ) : (
                cachedTopicsList.map(item => (
                  <div
                    key={item.topicId}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {item.topicTitle}
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {item.subjectName || 'Preclinical'}
                      </div>
                    </div>
                    {item.topicId !== topicId && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowOfflineLibraryModal(false);
                          navigateChapter(item.topicId);
                        }}
                        className="min-h-[36px] px-3 rounded-lg bg-[#1D4ED8] text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        Open
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
